// Build data/wonders.json and data/wonders/*.jpg from the fetched Wikipedia/Commons data (wonders-fetch.mjs).
// usage: node wonders-build.mjs <wonders.json from wonders-fetch> [--images]
// Dates and display names are set by hand here, each checked against the Wikipedia article.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { THEN } from './wonders-eras.mjs';
import { KINDS, SKIP, LOOKALIKE } from './whatis-kinds.mjs';
const KIND_OF = {}; for (const [k, ids] of Object.entries(KINDS)) for (const i of ids) KIND_OF[i] = k; // "What is this?" quiz
const NEAR_OF = {}; LOOKALIKE.forEach((g, n) => g.forEach((i) => { NEAR_OF[i] = n + 1; }));
const WI_CATS = ['arch', 'nature', 'instrument', 'textile', 'boat', 'sport', 'falls'];
const src = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const withImages = process.argv.includes('--images');
const root = new URL('../data/', import.meta.url);

// Waterfalls, canyons and caves: sizes from each article's infobox (2026-12-21), feet and miles turned into metres and kilometres.
// Left out where the infobox gives none, or gives something unclear (Jim Jim Falls: '140 -').
const DIMS = {
  'Angel Falls': [['Height', '979 m']],
  // the six highest points that are also in Famous nature (heights from Wikipedia's List of elevation extremes by country)
  'Mount Kilimanjaro': [['Height', '5,895 m']], 'Mount Cameroon': [['Height', '4,040 m']], 'Pico do Fogo': [['Height', '2,829 m']], 'Mount Everest': [['Height', '8,849 m']], 'Mount Fuji': [['Height', '3,776 m']], 'Teide': [['Height', '3,715 m']], 'Tugela Falls': [['Height', '983 m']], 'Yosemite Falls': [['Height', '739 m']], 'Gocta Cataracts': [['Height', '771 m']], 'Sutherland Falls': [['Height', '581 m']],
  'Gavarnie Falls': [['Height', '422 m']], 'Wallaman Falls': [['Height', '305 m']], 'Jog Falls': [['Height', '253 m']], 'Kaieteur Falls': [['Height', '226 m']], 'Vøringsfossen': [['Height', '182 m']],
  'Tequendama Falls': [['Height', '132 m']], 'Ouzoud Falls': [['Height', '110 m']], 'Victoria Falls': [['Height', '108 m']], 'Kegon Falls': [['Height', '97 m']], 'Montmorency Falls': [['Height', '83 m']],
  'Wli waterfalls': [['Height', '80 m']], 'Niagara Falls': [['Height', '51 m']], 'Gullfoss': [['Height', '32 m']], 'Rhine Falls': [['Height', '23 m'], ['Width', '150 m']],
  'Grand Canyon': [['Length', '446 km']], 'Charyn Canyon': [['Length', '154 km']], 'Tara River Canyon': [['Length', '82 km'], ['Depth', '1,333 m']], 'Colca Canyon': [['Length', '70 km'], ['Depth', '3,270 m']],
  'Sulak Canyon': [['Length', '53 km']], 'Todgha Gorge': [['Length', 'about 24 km']], 'Antelope Canyon': [['Depth', 'about 37 m']],
  'Eisriesenwelt': [['Length', '42 km']], 'Sof Omar Caves': [['Length', '15.1 km']], 'Hang Sơn Đoòng': [['Length', 'about 9 km']], 'Jeita Grotto': [['Length', '9 km']], 'Reed Flute Cave': [['Length', '240 m']],
  'Cave of the Crystals': [['Length', '109 m']], 'Blue Grotto (Capri)': [['Length', '54 m']], 'Great Blue Hole': [['Depth', '124 m']],
};
const NAME = {
  'Twyfelfontein': 'Twyfelfontein rock engravings', 'Nkisi': 'Nkisi power figures', 'Ajanta Caves': 'Ajanta Caves paintings',
  'Copán': 'Copán stone carvings', 'Ubirr': 'Ubirr rock art', 'Malagan': 'Malagan carvings', 'Dong Son drum': 'Đông Sơn drums',
  'Ayn Ghazal statues': 'ʿAin Ghazal statues', 'Rock-Hewn Churches, Lalibela': 'Rock-hewn churches of Lalibela',
  'University of al-Qarawiyyin': 'Al-Qarawiyyin mosque and university', 'Rani ki vav': 'Rani ki Vav', 'Taputapuatea marae': 'Taputapuātea marae',
  "Ha'amonga 'a Maui": 'Haʻamonga ʻa Maui', 'Aqua (Chicago)': 'Aqua tower', 'Christ the Redeemer (statue)': 'Christ the Redeemer',
  'Dallol (hydrothermal system)': 'Dallol', 'Pitons (Saint Lucia)': 'The Pitons', 'Cenote': 'Cenotes of the Yucatán',
  'Tsingy de Bemaraha National Park': 'Tsingy de Bemaraha', 'Plitvice Lakes National Park': 'Plitvice Lakes', 'Torres del Paine National Park': 'Torres del Paine',
  'Judith Slaying Holofernes (Artemisia Gentileschi, Florence)': 'Judith Slaying Holofernes', 'Self-portrait by Judith Leyster': 'Self-portrait',
  'The Cradle (painting)': 'The Cradle', 'Three Girls (painting)': 'Three Girls', 'Twelve Prophets of Aleijadinho': 'The Twelve Prophets',
  'Kilwa Kisiwani': 'Kilwa Kisiwani', 'Mortuary Temple of Hatshepsut': 'Temple of Hatshepsut', 'Lake Retba': 'Lake Retba (the Pink Lake)',
};
const DATE = { // only where the date is well established
  'Mask of Tutankhamun': 'about 1323 BCE', 'Nefertiti Bust': 'about 1345 BCE', 'Benin Bronzes': 'from the 1200s onwards',
  'Lydenburg Heads': 'about 500 CE', "Tassili n'Ajjer": 'this painting about 6000–4000 BCE', 'Garima Gospels': '300s–600s CE',
  'Djenné-Djenno': '1200s–1400s', 'Virgil Mosaic': '200s CE', 'The Great Wave off Kanagawa': 'about 1831',
  'Along the River During the Qingming Festival': 'early 1100s', 'Terracotta Army': 'about 210 BCE', 'Shin Saimdang': '1500s',
  'Three Girls (painting)': '1935', 'Ajanta Caves': '100s BCE to about 480 CE', 'Shahnameh of Shah Tahmasp': 'about 1522–1525',
  'Standard of Ur': 'about 2600 BCE', 'Ayn Ghazal statues': '7200–6250 BCE', 'Dong Son drum': 'about 600 BCE to 200s CE', 'Afrasiab murals': '600s CE',
  'Mona Lisa': '1503–1519', 'Judith Slaying Holofernes (Artemisia Gentileschi, Florence)': 'about 1620', 'The Starry Night': '1889',
  'The Cradle (painting)': '1872', 'The Scream': '1893', 'Hilma af Klint': '1907', 'Girl with a Pearl Earring': 'about 1665',
  'Self-portrait by Judith Leyster': 'about 1633', 'Las Meninas': '1656', 'Käthe Kollwitz': '1893–1897', 'Lascaux': 'about 17,000 years ago',
  'Aztec sun stone': 'about 1502–1521', 'Nazca Lines': '500 BCE to 500 CE', 'Twelve Prophets of Aleijadinho': '1800–1805', 'American Gothic': '1930',
  "The Child's Bath": '1893', 'Harriet Powers': '1886', 'Emily Carr': '1929', 'Moai': '1250–1500',
  'Great Pyramid of Giza': 'about 2560 BCE', 'Mortuary Temple of Hatshepsut': '1400s BCE', 'Great Mosque of Djenné': 'today\'s building 1907',
  'Rock-Hewn Churches, Lalibela': 'late 1100s and early 1200s', 'Great Zimbabwe': '1000s–1400s', 'University of al-Qarawiyyin': 'founded 857–859',
  'Royal Palaces of Abomey': '1600s–1800s', 'Great Mosque of Kairouan': 'founded 670, rebuilt in the 800s', 'Taj Mahal': 'begun 1631',
  "Humayun's tomb": 'begun 1558', 'Rani ki vav': '1000s', 'Summer Palace': 'rebuilt 1888', 'Angkor Wat': '1113–1150', 'Great Wall of China': '600s BCE to 1600s CE',
  'Borobudur': '800s', 'Burj Khalifa': '2004–2010', 'Guangzhou Opera House': 'opened 2010', 'Himeji Castle': 'main keep finished 1609', 'Hagia Sophia': '532–537',
  'Bait Ur Rouf Mosque': '2012', 'Colosseum': '70–80 CE', 'Parthenon': '447–432 BCE', 'Sagrada Família': 'begun 1882, still being built',
  'Eiffel Tower': '1887–1889', 'Stonehenge': 'about 3000–2000 BCE', 'Alhambra': 'mostly 1200s–1300s', 'Château de Chenonceau': '1514–1522, added to later',
  'Schönbrunn Palace': 'rebuilt 1740s–1750s', 'Winter Palace': '1754–1762', 'London Aquatics Centre': '2011', 'E-1027': '1926–1929',
  'Machu Picchu': '1400s', 'Chichen Itza': 'about 600–1200 CE', 'Christ the Redeemer (statue)': '1922–1931', 'São Paulo Museum of Art': '1968',
  'Fallingwater': '1936–1939', 'Hearst Castle': '1919–1947', 'Aqua (Chicago)': '2009', 'Las Lajas Sanctuary': '1916–1949', 'Habitat 67': '1967',
  'Santa Catalina Monastery': 'founded 1579', 'Sydney Opera House': 'finished 1973', "Ha'amonga 'a Maui": '1200s',
};
const BY = { // fuller credits, from the Wikipedia articles
  'Burj Khalifa': [['Adrian Smith, of Skidmore, Owings & Merrill', 'm']],
  'Christ the Redeemer (statue)': [['Paul Landowski (sculptor)', 'm'], ['Heitor da Silva Costa (engineer)', 'm']],
  'E-1027': [['Eileen Gray', 'f'], ['Jean Badovici', 'm']],
  "Humayun's tomb": [['Mirak Mirza Ghiyas', 'm'], ['Sayyid Muhammad', 'm']],
};
// Animals: the IUCN Red List status from each article's infobox (animal-status.mjs). Not shown for subspecies and
// local populations, whose infobox can give the whole species' status instead.
const STATUS = fs.existsSync(new URL('animal-status.json', import.meta.url)) ? JSON.parse(fs.readFileSync(new URL('animal-status.json', import.meta.url), 'utf8')) : {};
const SUBSP = new Set(['Cedrus brevifolia', 'Giant sable antelope', 'Asiatic lion', 'Asiatic cheetah', 'Gobi bear', 'Kri-kri', 'Cyprus mouflon', 'Marsican brown bear', 'Svalbard reindeer', 'Kiwi (bird)', 'Kafue lechwe', 'Hungarian meadow viper', 'Macrovipera lebetinus schweizeri', 'El Hierro giant lizard', 'Salt Creek tiger beetle']);
const IUCN = { LC: 'Least concern', NT: 'Near threatened', VU: 'Vulnerable', EN: 'Endangered', CR: 'Critically endangered', EW: 'Extinct in the wild' };
const NOTE = {
  'Asiatic lion': 'Lions once lived across south-west Asia. In Asia they now survive only in and around the Gir Forest in India.',
  'Asiatic cheetah': 'It once lived from Arabia to India, but now survives only in Iran; fewer than 50 were thought to be left in 2017.',
  'Red wolf': 'It once lived across the south-eastern United States. The only wild red wolves today are in eastern North Carolina.',
  'Axolotl': 'Almost gone from the wild, but kept as a pet and in laboratories around the world.',
  'Kiwi (bird)': 'There are five species of kiwi, and all of them live only in New Zealand.',
  'Gobi bear': 'A rare kind of brown bear that lives in the desert.',
  'Parthenon': 'Many of its sculptures were removed in the early 1800s and are in the British Museum, London; Greece has asked for them back.',
  'Royal Palaces of Abomey': 'French troops took the palace treasures in 1892; France returned 26 of them to Benin in 2021.',
};
function clean(t) {
  let s = t.replace(/\s+/g, ' ').replace(/^Wadi Rum \(Arabic:[^,]*,[^,]*, known also as /, 'Wadi Rum, known also as ');
  for (let i = 0; i < 3; i++) s = s.replace(/\s*\(([^()]*)\)/g, (m, inner) => (/[:;]|^[\s,;–-]*$|^\s+[A-Zə\s-]+$|pronunciation|[^\u0000-\u024F\u1E00-\u1EFF\s.,'’ʻʿ–-]/.test(inner) ? '' : m));
  const sents = s.split(/(?<=[.!?])\s+(?=[A-Z"'‘“(ʻʿ])/).map((x) => x + ' ');
  let out = '';
  for (const x of sents) { if (out && (out + x).length > 430) break; out += x; if (out.length > 220) break; }
  return out.trim().replace(/\s+,/g, ',');
}
const SENT = { 'Kiwi (bird)': 'the kiwi',
  // sports: how each is named mid-sentence ("hurling comes from Ireland")
  'Hurling': 'hurling', 'Schwingen': 'Schwingen', 'Hornussen': 'Hornussen', 'Glíma': 'glíma', 'Basque pelota': 'Basque pelota', 'Calcio storico fiorentino': 'calcio storico', 'Caber toss': 'the caber toss', 'Shinty': 'shinty', 'Fierljeppen': 'fierljeppen', 'Kubb': 'kubb', 'Pesäpallo': 'pesäpallo', 'Lapta (game)': 'lapta',
  'Buzkashi': 'buzkashi', 'Sepak takraw': 'sepak takraw', 'Kabaddi': 'kabaddi', 'Kho kho': 'kho kho', 'Sumo': 'sumo', 'Yabusame': 'yabusame', 'Ssireum': 'ssireum', 'Mongolian wrestling': 'Mongolian wrestling', 'Oil wrestling': 'oil wrestling', 'Pahlevani and zoorkhaneh rituals': 'pahlevani', 'Chinlone': 'chinlone', 'Jianzi': 'jianzi', 'Sipa': 'sipa',
  'Dambe': 'dambe', 'Senegalese wrestling': 'Senegalese wrestling', 'Nuba wrestling': 'Nuba wrestling', 'Tahtib': 'tahtib', 'Moraingy': 'moraingy', 'Fantasia (performance)': 'the fantasia', 'Oware': 'oware', 'Bao (game)': 'bao', 'Engolo': 'engolo',
  'Lacrosse': 'lacrosse', 'Pato': 'pato', 'Charrería': 'charrería', 'Ulama (game)': 'ulama', 'Capoeira': 'capoeira', 'Peteca': 'peteca', 'Tejo (sport)': 'tejo', 'Coleo': 'coleo', 'Kī-o-rahi': 'kī-o-rahi', 'Kilikiti': 'kilikiti', 'Land diving': 'land diving', 'Australian rules football': 'Australian rules football',
  // plants: how each is named mid-sentence ("the king protea grows wild only in ...")
  'Protea cynaroides': 'the king protea', 'Strelitzia reginae': 'the bird of paradise flower', 'Aloe polyphylla': 'the spiral aloe', 'Adansonia grandidieri': "Grandidier's baobab",
  'Catharanthus roseus': 'the Madagascar periwinkle', 'Lodoicea': 'the coco de mer', 'Hyophorbe lagenicaulis': 'the bottle palm', 'Lobelia rhynchopetalum': 'the giant lobelia',
  'Widdringtonia whytei': 'the Mulanje cedar', 'Abies numidica': 'the Algerian fir', 'Dracaena cinnabari': 'the Socotra dragon tree', 'Amorphophallus titanum': 'the titan arum',
  'Metasequoia glyptostroboides': 'the dawn redwood', 'Davidia involucrata': 'the handkerchief tree', 'Sciadopitys': 'the Japanese umbrella pine', 'Strobilanthes kunthiana': 'neelakurinji',
  'Strongylodon macrobotrys': 'the jade vine', 'Vanda sanderiana': 'the waling-waling orchid', 'Nepenthes rajah': 'the rajah pitcher plant', 'Abies koreana': 'the Korean fir',
  'Echium wildpretii': 'the tower of jewels', 'Pinus canariensis': 'the Canary Island pine', 'Echium candicans': 'the Pride of Madeira', 'Zelkova abelicea': 'the Cretan zelkova',
  'Abies cephalonica': 'the Greek fir', 'Abies nebrodensis': 'the Sicilian fir', 'Sorbus arranensis': 'the Arran whitebeam', 'Cheirolophus crassifolius': 'the Maltese centaury',
  'Degenia': 'Degenia', 'Cedrus brevifolia': 'the Cyprus cedar', 'Sequoiadendron giganteum': 'the giant sequoia', 'Venus flytrap': 'the Venus flytrap',
  'Argyroxiphium sandwicense': 'the Hawaiʻi silversword', 'Fouquieria columnaris': 'the boojum tree', 'Agave tequilana': 'blue agave', 'Jubaea': 'the Chilean wine palm',
  'Lapageria': 'the copihue', 'Paubrasilia': 'brazilwood', 'Microcycas': 'the cork palm', 'Opuntia echios': 'the Galápagos prickly pear', 'Cattleya trianae': 'the Christmas orchid',
  'Wollemia': 'the Wollemi pine', 'Adansonia gregorii': 'the boab', 'Telopea speciosissima': 'the waratah', 'Anigozanthos manglesii': 'the red-and-green kangaroo paw',
  'Howea forsteriana': 'the Kentia palm', 'Agathis australis': 'the kauri', 'Metrosideros excelsa': 'the pōhutukawa', 'Cyathea dealbata': 'the silver fern', 'Medinilla waterhousei': 'tagimoucia',
  'Leucadendron argenteum': 'the silver tree', 'Disa uniflora': 'the red disa', 'Saintpaulia ionantha': 'the African violet', 'Didierea madagascariensis': 'the octopus tree',
  'Euphorbia milii': 'the crown-of-thorns', 'Ruizia boutoniana': "the boucle d'oreille", 'Medusagyne': 'the jellyfish tree', 'Dracaena caboverdeana': 'the Cape Verde dragon tree',
  'Dendrosicyos': 'the cucumber tree', 'Tulipa sprengeri': "Sprenger's tulip", 'Nepenthes distillatoria': 'the Ceylon pitcher plant', 'Hydrangea macrophylla': 'the bigleaf hydrangea',
  'Lilium japonicum': 'the bamboo lily', 'Pseudolarix': 'the golden larch', 'Paphiopedilum vietnamense': 'the Vietnamese slipper orchid', 'Rafflesia schadenbergiana': 'Rafflesia schadenbergiana',
  'Rafflesia patma': 'Rafflesia patma', 'Phoenix canariensis': 'the Canary Island date palm', 'Juniperus brevifolia': 'the Azores juniper', 'Geranium maderense': 'the Madeira cranesbill',
  'Cyclamen creticum': 'the Cretan sowbread', 'Zelkova sicula': 'the Sicilian zelkova', 'Lundy cabbage': 'the Lundy cabbage', 'Cyclamen cyprium': 'the Cyprus cyclamen',
  'Daphne arbuscula': 'Daphne arbuscula', 'Primula deorum': 'the Rila primrose', 'Dianthus callizonus': "beauty's girdle", 'Sequoia sempervirens': 'the coast redwood',
  'Hibiscus brackenridgei': 'the yellow hibiscus', 'Cephalocereus senilis': 'the old man cactus', 'Washingtonia robusta': 'the Mexican fan palm', 'Coccothrinax crinita': 'the old man palm',
  'Leuenbergeria quisqueyana': 'the Bayahibe rose', 'Puya chilensis': 'the Chilean puya', 'Scalesia': 'Scalesia', 'Masdevallia veitchiana': "Veitch's masdevallia",
  'Carpoxylon': 'the carpoxylon palm', 'Araucaria hunsteinii': 'the klinki pine', 'Heliconia laufao': 'Heliconia laufao', 'Horsfieldia palauensis': 'Horsfieldia palauensis',
  'Swainsona formosa': "Sturt's desert pea", 'Eucalyptus regnans': 'the mountain ash', 'Lagarostrobos': 'the Huon pine', 'Cordyline australis': 'the cabbage tree',
  'Ranunculus lyallii': 'the Mount Cook lily', 'Rhopalostylis sapida': 'the nīkau', "Queen Alexandra's birdwing": "Queen Alexandra's birdwing",
  // instruments and textiles: how each is named mid-sentence ("the kora comes from ...")
  'Kora (instrument)': 'the kora', 'Mbira': 'the mbira', 'Krar': 'the krar', 'Valiha': 'the valiha', 'Sintir': 'the sintir', 'Mvet': 'the mvet',
  'Sitar': 'the sitar', 'Erhu': 'the erhu', 'Koto (instrument)': 'the koto', 'Gamelan': 'gamelan', 'Morin khuur': 'the morin khuur', 'Duduk': 'the duduk',
  'Balalaika': 'the balalaika', 'Bouzouki': 'the bouzouki', 'Hardanger fiddle': 'the Hardanger fiddle', 'Uilleann pipes': 'the uilleann pipes', 'Kantele': 'the kantele', 'Bandura': 'the bandura',
  'Charango': 'the charango', 'Steelpan': 'the steelpan', 'Berimbau': 'the berimbau', 'Cuatro (Venezuela)': 'the Venezuelan cuatro', 'Tres (instrument)': 'the tres cubano', 'Cajón': 'the cajón',
  'Didgeridoo': 'the didgeridoo', 'Kundu drum': 'the kundu', 'Lali (drum)': 'the lali', 'Taonga pūoro': 'taonga pūoro',
  'Bògòlanfini': 'bògòlanfini', 'Adire (textile art)': 'adire', 'Kuba textiles': 'Kuba raffia cloth', 'Shweshwe': 'shweshwe',
  'Batik': 'batik', 'Persian carpet': 'Persian carpets', 'Shibori': 'shibori', 'Banarasi sari': 'the Banarasi sari', 'Piña': 'piña cloth', 'Suzani (textile)': 'suzani embroidery',
  'Harris Tweed': 'Harris Tweed', 'Brussels lace': 'Brussels lace', 'Aubusson tapestry': 'Aubusson tapestry', 'Vyshyvanka': 'the vyshyvanka',
  'Mola (art form)': 'the mola', 'Navajo weaving': 'Navajo weaving', 'Huipil': 'the huipil', 'Ñandutí': 'ñandutí lace', 'Arpillera': 'the arpillera', 'Cowichan sweater': 'the Cowichan sweater',
  'Tivaevae': 'tīvaevae quilting', 'ʻIe tōga': 'the ʻie tōga', 'Māori traditional textiles': 'the korowai',
  // boats
  'Felucca': 'the felucca', 'Mokoro': 'the mokoro', 'Ngalawa': 'the ngalawa', 'Tankwa': 'the tankwa', 'Lakana': 'the lakana', 'Mtepe': 'the mtepe',
  'Junk (ship)': 'the junk', 'Tarai-bune': 'the tarai-bune', 'Mashoof': 'the mashoof', 'Chundan vallam': 'the chundan vallam', 'Jukung': 'the jukung', 'Paraw': 'the paraw',
  'Gondola': 'the gondola', 'Currach': 'the currach', 'Luzzu': 'the luzzu', 'Rabelo boat': 'the rabelo boat', 'Oselvar': 'the oselvar', 'Skûtsje': 'the skûtsje',
  'Trajinera': 'the trajinera', 'Jangada': 'the jangada', 'Caballito de totora': 'the caballito de totora', 'Dalca': 'the dalca', 'Cape Islander': 'the Cape Islander', 'Skipjack (boat)': 'the skipjack',
  'Waka (canoe)': 'the waka', 'Drua': 'the drua', 'Lakatoi': 'the lakatoi', 'Walap': 'the walap', 'Baurua': 'the baurua', 'Tepukei': 'the tepukei',
  // literature and storytelling
  'Things Fall Apart': 'Things Fall Apart', 'So Long a Letter': 'So Long a Letter', 'When Rain Clouds Gather': 'When Rain Clouds Gather', 'Palace Walk': 'Palace Walk',
  'Kebra Nagast': 'the Kebra Nagast', 'Woman at Point Zero': 'Woman at Point Zero', 'The Tale of Genji': 'The Tale of Genji', 'Dream of the Red Chamber': 'Dream of the Red Chamber',
  'Epic of Gilgamesh': 'the Epic of Gilgamesh', 'Shahnameh': 'the Shahnameh', 'The God of Small Things': 'The God of Small Things', 'The Vegetarian': 'The Vegetarian',
  'Don Quixote': 'Don Quixote', 'Pride and Prejudice': 'Pride and Prejudice', 'War and Peace': 'War and Peace', 'The Wonderful Adventures of Nils': 'The Wonderful Adventures of Nils',
  'Njáls saga': 'Njáls saga', 'Divine Comedy': 'the Divine Comedy', 'One Hundred Years of Solitude': 'One Hundred Years of Solitude', 'Popol Vuh': 'the Popol Vuh',
  'Beloved (novel)': 'Beloved', 'Anne of Green Gables': 'Anne of Green Gables', 'Primero sueño': 'First Dream', 'Dom Casmurro': 'Dom Casmurro',
  'The Bone People': 'The Bone People', 'My Brilliant Career': 'My Brilliant Career',
  'Season of Migration to the North': 'Season of Migration to the North', 'Nervous Conditions': 'Nervous Conditions', 'Weep Not, Child': 'Weep Not, Child', 'Dreams of Trespass': 'Dreams of Trespass',
  'Our Sister Killjoy': 'Our Sister Killjoy', 'Sleepwalking Land': 'Sleepwalking Land', 'Noli Me Tángere (novel)': 'Noli Me Tángere', 'The Tale of Kieu': 'The Tale of Kiều',
  'Cracking India': 'Cracking India', "Sultana's Dream": "Sultana's Dream", 'The Secret History of the Mongols': 'The Secret History of the Mongols', 'The Story of Zahra': 'The Story of Zahra',
  "Goethe's Faust": "Goethe's Faust", 'Les Misérables': 'Les Misérables', 'Kristin Lavransdatter': 'Kristin Lavransdatter', 'Castle Rackrent': 'Castle Rackrent',
  'Finn Family Moomintroll': 'Finn Family Moomintroll', 'The Good Soldier Švejk': 'The Good Soldier Švejk', 'Martín Fierro': 'Martín Fierro', 'The House of the Spirits': 'The House of the Spirits',
  'Deep Rivers': 'Deep Rivers', 'Annie John': 'Annie John', 'Sab (novel)': 'Sab', 'Doña Bárbara': 'Doña Bárbara', 'Cloudstreet': 'Cloudstreet', 'Seven Little Australians': 'Seven Little Australians',
  'Mwindo epic': 'the Mwindo epic', 'Azmari': 'azmari singing', 'Hainteny': 'hainteny', 'Oríkì': 'oríkì', 'Wayang': 'wayang', 'Dastangoi': 'dastangoi', 'Rakugo': 'rakugo', 'Pingshu': 'pingshu',
  'Bylina': 'byliny', 'Duma (epic)': 'dumy', 'Opera dei Pupi': 'the Opera dei Pupi', 'Karagiozis': 'Karagiozis shadow theatre', 'Rímur': 'rímur', 'Rabinal Achí': 'the Rabinal Achí',
  'Lira popular': 'the lira popular', 'Punto guajiro': 'punto guajiro', 'Nanabozho': 'Nanabozho stories', 'Fāgogo': 'fāgogo', 'Lakalaka': 'the lakalaka',
  'Epic of Sundiata': 'the Epic of Sundiata', 'Anansi': 'Anansi stories', 'Taghribat Bani Hilal': 'the Hilali epic', 'Jemaa el-Fnaa': 'the storytellers of Jemaa el-Fnaa',
  'Izibongo': 'izibongo praise poetry', 'Pansori': 'pansori', 'Epic of Manas': 'the Epic of Manas', 'Naqqāli': 'naqqali', 'Hudhud ni Aliguyon': 'hudhud chants',
  'Palestinian hikaye': 'hikaye', 'Meddah': 'meddah storytelling', 'Runic song': 'runo song', 'Seanchaí': 'the seanchaí', 'Bertsolaritza': 'bertsolaritza',
  'Cordel literature': 'literatura de cordel', 'Payada': 'the payada', 'Corrido': 'the corrido', "Br'er Rabbit": "Br'er Rabbit stories", 'Sand drawing': 'sand drawing', 'Songline': 'songlines' };
const PLURAL = new Set(['Uilleann pipes', 'Taonga pūoro', 'Persian carpet', 'Anansi', 'Jemaa el-Fnaa', 'Hudhud ni Aliguyon', "Br'er Rabbit", 'Songline', 'Bylina', 'Duma (epic)', 'Rímur', 'Nanabozho']);
function inSentence(w) {
  if (SENT[w.wiki]) return SENT[w.wiki];
  const m = w.extract.match(/^(The )?(.+?)(?= \(| is | are |,)/);
  if (!m) return w.name || w.title;
  return (m[1] ? 'the ' : '') + m[2].split(' or ')[0];
}
const slug = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const out = [], tmp = process.env.TMPDIR_ORBIS || path.join(import.meta.dirname, '.cache', 'wimg-raw'); // a private folder beside the tools, not the shared temp folder
if (withImages) fs.mkdirSync(tmp, { recursive: true });
const UA = 'OrbisGeographyQuiz/1.0 (educational globe game)';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
for (const w of src) {
  const id = w.cat + '-' + slug(w.work || w.name || w.wiki);
  const f = w.nopic ? null : w.file;
  if (!f && !w.nopic) throw new Error('no free image for ' + w.wiki + ': set nopic or a file');
  if (f && withImages && !fs.existsSync(`${tmp}/${id}.img`)) {
    for (let t = 0; t < 8; t++) {
      const r = await fetch(f.thumb, { headers: { 'User-Agent': UA } });
      if (r.ok) { fs.writeFileSync(`${tmp}/${id}.img`, Buffer.from(await r.arrayBuffer())); break; }
      const ra = +r.headers.get('retry-after') || 15 * (t + 1); process.stderr.write(` [${r.status} ${ra}s] `); await sleep(ra * 1000);
    }
    process.stderr.write('.'); await sleep(1200);
  }
  const kind = WI_CATS.includes(w.cat) ? KIND_OF[id.slice(w.cat.length + 1)] : undefined;
  if (WI_CATS.includes(w.cat) && !kind) throw new Error('no kind for ' + id + ': add it to tools/whatis-kinds.mjs');
  out.push({
    id, cat: w.cat, kind, wi: kind && f && !SKIP.includes(id.slice(w.cat.length + 1)) ? 1 : undefined, near: NEAR_OF[id.slice(w.cat.length + 1)], name: w.work || w.name || NAME[w.wiki] || w.title, wiki: w.title, c: w.c, at: w.at, place: w.place,
    by: BY[w.wiki] || w.by, pat: w.pat, kept: w.kept, note: w.note || NOTE[w.wiki], ask: w.ask, status: ['animal', 'plant', 'insect'].includes(w.cat) && !SUBSP.has(w.wiki) && STATUS[w.wiki] && STATUS[w.wiki].system === 'IUCN3.1' ? IUCN[STATUS[w.wiki].status] : undefined, date: w.date || DATE[w.wiki], about: w.about || clean(w.extract),
    then: THEN[w.title], dims: w.dims || DIMS[w.title], sent: w.say || (['animal', 'plant', 'instrument', 'textile', 'boat', 'sport', 'lit', 'story'].includes(w.cat) ? inSentence(w) : undefined), pl: w.pl || PLURAL.has(w.wiki) || undefined, img: f ? `data/wonders/${id}.jpg` : null, add: w.add,
    credit: f && { artist: (w.photoBy || f.artist || '').replace(/\s+/g, ' ').replace(/(Unknown author)\1/g, '$1').slice(0, 120) || 'unknown', license: f.license, licenseUrl: f.licenseUrl, page: f.page },
  });
}
fs.writeFileSync(new URL('wonders.json', root), JSON.stringify(out));
if (withImages) {
  // System.Drawing reads by content, so the .img extension is fine
  const res = execFileSync('powershell', ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-File', new URL('resize.ps1', import.meta.url).pathname.replace(/^\//, ''), tmp, new URL('wonders/', root).pathname.replace(/^\//, ''), '760', '560', '72'], { encoding: 'utf8' });
  console.log(res.split('\n').length - 1, 'images resized');
}
// balance report
const tally = {};
for (const w of out) {
  const reg = w.c.map((id) => id);
  const t = (tally[w.cat] ||= { n: 0, f: 0, m: 0, anon: 0 }); t.n++;
  const ppl = [...(w.by || []), ...(w.pat ? [w.pat] : [])];
  if (!ppl.length) t.anon++; else if (ppl.some((p) => p[1] === 'f')) t.f++; else t.m++;
}
console.log(JSON.stringify(tally));
