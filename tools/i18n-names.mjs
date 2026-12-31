// Picks one name per place, animal and plant for each interface language, from tools/names-wikidata.json (made by names-fetch.mjs).
// Rules: the name must be published there; a scientific name is never shown as if it were an everyday name (the English name stays);
// islands that are countries use the game's own country name. PICK holds the choices made by hand: each must be one of the published names
// (capital letters and brackets aside), or be listed in OWN, where the published form was wrong, cut off or misspelt.
// Used by i18n-build.mjs. Run on its own to see the choices: node tools/i18n-names.mjs es
import fs from 'node:fs';
const ALL = JSON.parse(fs.readFileSync(new URL('names-wikidata.json', import.meta.url), 'utf8'));
const BIO = new Set(['life', 'animal', 'plant', 'insect']);
const a = 'animal-', p = 'plant-', i = 'insect-', s = 'sl-';
const PICK = {
  es: {
    caucasus: 'Cordillera del Cáucaso', carrera: 'Lago Buenos Aires/General Carrera', lostcity: 'Ciudad Perdida', nicaragua: 'Lago de Nicaragua', managua: 'Lago de Managua', taal: 'Taal', bali: 'Bali', ireland: 'Irlanda', whakaari: 'Isla Whakaari/White', paektu: 'Monte Paektu', kamaehuakanaloa: 'Kamaʻehuakanaloa', eyjafjallajokull: 'Eyjafjallajökull', fuego: 'Isla Grande de Tierra del Fuego',
    [s + 'narwhal']: 'Narval', [s + 'beluga']: 'Beluga', [s + 'bowhead']: 'Ballena de Groenlandia', [s + 'walrus']: 'Morsa', [s + 'puffin']: 'Frailecillo atlántico', [s + 'rightwhale']: 'Ballena franca glacial', [s + 'gannet']: 'Alcatraz común', [s + 'horseshoe']: 'Cangrejo herradura', [s + 'greatauk']: 'Alca gigante', [s + 'manatee']: 'Manatí del Caribe',
    [s + 'heaviside']: 'Delfín del Cabo', [s + 'franciscana']: 'Delfín franciscana', [s + 'africanpenguin']: 'Pingüino de El Cabo', [s + 'tristan']: 'Albatros de Tristán', [s + 'medseal']: 'Foca monje del Mediterráneo', [s + 'coelacanth']: 'Celecanto', [s + 'abbotts']: 'Piquero de Abbott', [s + 'seaotter']: 'Nutria marina', [s + 'octopus']: 'Pulpo gigante del Pacífico Norte', [s + 'hawaiiseal']: 'Foca monje de Hawái', [s + 'spidercrab']: 'Cangrejo gigante japonés',
    [s + 'seacow']: 'Vaca marina de Steller', [s + 'hectors']: 'Delfín de Héctor', [s + 'humboldt']: 'Pingüino de Humboldt', [s + 'seadragon']: 'Dragón de mar foliado', [s + 'emperor']: 'Pingüino emperador', [s + 'krill']: 'Krill antártico', [s + 'snowyalbatross']: 'Albatros viajero',
    [a + 'ring-tailed-lemur']: 'Lémur de cola anillada', [a + 'aye-aye']: 'Aye-aye', [a + 'ethiopian-wolf']: 'Lobo etíope', [a + 'gelada']: 'Gelada', [a + 'okapi']: 'Okapi', [a + 'bonobo']: 'Bonobo', [a + 'pink-pigeon']: 'Paloma de Mauricio', [a + 'seychelles-black-parrot']: 'Loro de Seychelles', [a + 'kipunji']: 'Kipunji', [a + 'livingstone-s-fruit-bat']: 'Zorro volador de Livingston', [a + 'algerian-nuthatch']: 'Trepador argelino', [a + 'raso-lark']: 'Alondra de Razo', [a + 'djibouti-spurfowl']: 'Francolín de Yibuti',
    [a + 'sclater-s-guenon']: 'Cercopiteco de Sclater', [a + 'bannerman-s-turaco']: 'Turaco de Bannerman', [a + 'tana-river-red-colobus']: 'Colobo rojo del río Tana', [a + 'zanzibar-red-colobus']: 'Colobo rojo de Zanzíbar', [a + 'giant-sunbird']: 'Suimanga gigante', [a + 'giant-panda']: 'Panda gigante', [a + 'komodo-dragon']: 'Dragón de Komodo', [a + 'sumatran-orangutan']: 'Orangután de Sumatra', [a + 'philippine-eagle']: 'Águila monera filipina', [a + 'japanese-macaque']: 'Macaco japonés', [a + 'asiatic-lion']: 'León asiático', [a + 'lion-tailed-macaque']: 'Macaco de cola de león',
    [a + 'taiwan-blue-magpie']: 'Urraca de Formosa', [a + 'asiatic-cheetah']: 'Guepardo asiático', [a + 'tamaraw']: 'Búfalo de Mindoro', [a + 'bali-starling']: 'Estornino de Bali', [a + 'javan-rhinoceros']: 'Rinoceronte de Java', [a + 'chinese-alligator']: 'Aligátor de China', [a + 'golden-snub-nosed-monkey']: 'Langur ñato dorado', [a + 'sri-lankan-junglefowl']: 'Gallo de Ceilán', [a + 'spiny-babbler']: 'Turdoide nepalés', [a + 'japanese-giant-salamander']: 'Salamandra gigante de Japón', [a + 'socotra-starling']: 'Estornino de Socotora',
    [a + 'baikal-seal']: 'Foca de Baikal', [a + 'scottish-crossbill']: 'Piquituerto escocés', [a + 'corsican-nuthatch']: 'Trepador corso', [a + 'tenerife-blue-chaffinch']: 'Pinzón azul de Tenerife', [a + 'mallorcan-midwife-toad']: 'Ferreret', [a + 'azores-bullfinch']: 'Camachuelo de las Azores', [a + 'axolotl']: 'Ajolote', [a + 'vaquita']: 'Vaquita marina', [a + 'marine-iguana']: 'Iguana marina', [a + 'bee-hummingbird']: 'Zunzuncito', [a + 'red-billed-streamertail']: 'Colibrí portacintas piquirrojo', [a + 'golden-lion-tamarin']: 'Tamarino león dorado',
    [a + 'blue-throated-macaw']: 'Guacamayo barbiazul', [a + 'cotton-top-tamarin']: 'Tití cabeza blanca', [a + 'darwin-s-fox']: 'Zorro de Darwin', [a + 'galapagos-penguin']: 'Pingüino de Galápagos', [a + 'cuban-crocodile']: 'Cocodrilo de Cuba', [a + 'imperial-amazon']: 'Amazona imperial', [a + 'saint-lucia-amazon']: 'Amazona de Santa Lucía', [a + 'grenada-dove']: 'Paloma montaraz de Granada', [a + 'trinidad-piping-guan']: 'Pava de Trinidad', [a + 'honduran-emerald']: 'Amazilia hondureña', [a + 'pygmy-three-toed-sloth']: 'Perezoso pigmeo',
    [a + 'lear-s-macaw']: 'Guacamayo de Lear', [a + 'hooded-grebe']: 'Macá tobiano', [a + 'marvelous-spatuletail']: 'Colibrí admirable', [a + 'coqui']: 'Coquí común', [a + 'platypus']: 'Ornitorrinco', [a + 'koala']: 'Koala', [a + 'kiwi']: 'Kiwi', [a + 'kakapo']: 'Kakapo', [a + 'tuatara']: 'Tuátara', [a + 'kagu']: 'Kagú', [a + 'fiji-crested-iguana']: 'Iguana crestada de Fiji', [a + 'tooth-billed-pigeon']: 'Paloma manumea', [a + 'tongan-megapode']: 'Talégalo de las Tonga', [a + 'tasmanian-devil']: 'Demonio de Tasmania', [a + 'kea']: 'Kea', [a + 'nene']: 'Barnacla nené',
    [a + 'palau-fruit-dove']: 'Tilopo de las Palau', [a + 'vanuatu-megapode']: 'Talégalo de Nuevas Hébridas', [a + 'nauru-reed-warbler']: 'Carricero de Nauru', [a + 'pohnpei-lorikeet']: 'Lori de Ponapé', [a + 'saint-vincent-amazon']: 'Amazona de San Vicente', [a + 'trocaz-pigeon']: 'Paloma de Madeira',
    [p + 'bird-of-paradise-flower']: 'Ave del paraíso', [p + 'algerian-fir']: 'Abeto de Argelia', [p + 'titan-arum']: 'Aro gigante', [p + 'dawn-redwood']: 'Metasecuoya', [p + 'canary-island-pine']: 'Pino canario', [p + 'greek-fir']: 'Abeto de Cefalonia', [p + 'giant-sequoia']: 'Secuoya gigante', [p + 'venus-flytrap']: 'Venus atrapamoscas', [p + 'boojum-tree']: 'Árbol cirio', [p + 'copihue']: 'Copihue', [p + 'cork-palm']: 'Palma corcho', [p + 'wollemi-pine']: 'Pino Wollemi', [p + 'kauri']: 'Kauri', [p + 'pohutukawa']: 'Pohutukawa', [p + 'crown-of-thorns']: 'Corona de Cristo',
    [p + 'coast-redwood']: 'Secoya de California', [p + 'old-man-cactus']: 'Cabeza de viejo', [p + 'chilean-puya']: 'Chagual', [p + 'nikau']: 'Nikau', [i + 'madagascan-sunset-moth']: 'Polilla crepuscular de Madagascar',
  },
  fr: {
    caucasus: 'Caucase', ethiopian: "Plateaux d'Éthiopie", taranaki: 'Mont Taranaki', fuego: 'Grande île de la Terre de Feu', soufrierehills: 'La Soufrière', whakaari: 'Whakaari/White Island', lakemurray: null, [p + 'cyprus-cedar']: null,
    [s + 'narwhal']: 'Narval', [s + 'beluga']: 'Béluga', [s + 'manatee']: 'Lamantin des Caraïbes', [s + 'coelacanth']: 'Coelacanthe', [s + 'seaotter']: 'Loutre de mer', [s + 'hawaiiseal']: "Phoque moine d'Hawaï", [s + 'spidercrab']: 'Crabe-araignée géant du Japon', [s + 'yeticrab']: 'Crabe yéti', [s + 'seadragon']: 'Dragon de mer feuillu', [s + 'flatback']: 'Tortue marine à dos plat', [s + 'pygmyseahorse']: 'Hippocampe pygmée des gorgones', [s + 'scalyfoot']: 'Gastéropode écailleux', [s + 'conch']: 'Lambi',
    [a + 'ethiopian-wolf']: "Loup d'Abyssinie", [a + 'riverine-rabbit']: 'Lapin des Bochimans', [a + 'giant-sable-antelope']: 'Hippotrague noir géant', [a + 'livingstone-s-fruit-bat']: 'Roussette de Livingstone', [a + 'djibouti-spurfowl']: 'Francolin somali', [a + 'sclater-s-guenon']: 'Cercopithèque de Sclater', [a + 'tana-river-red-colobus']: 'Colobe roux de la Tana', [a + 'zanzibar-red-colobus']: 'Colobe roux de Zanzibar', [a + 'japanese-giant-salamander']: 'Salamandre géante du Japon', [a + 'socotra-starling']: 'Rufipenne de Socotra', [a + 'saimaa-ringed-seal']: 'Phoque marbré du lac Saimaa',
    [a + 'vaquita']: 'Vaquita', [a + 'kiwi']: 'Kiwi', [a + 'kakapo']: 'Kakapo', [a + 'queen-alexandra-s-birdwing']: 'Ornithoptère de la reine Alexandra', [a + 'fiji-crested-iguana']: 'Iguane à crête de Fidji',
    [p + 'grandidier-s-baobab']: 'Baobab de Grandidier', [p + 'coco-de-mer']: 'Cocotier de mer', [p + 'algerian-fir']: "Sapin d'Algérie", [p + 'dawn-redwood']: 'Métaséquoia', [p + 'handkerchief-tree']: 'Arbre aux mouchoirs', [p + 'canary-island-pine']: 'Pin des Canaries', [p + 'wollemi-pine']: 'Pin de Wollemi', [p + 'kentia-palm']: 'Kentia', [p + 'kauri']: 'Kauri', [p + 'crown-of-thorns']: "Couronne d'épines", [p + 'bigleaf-hydrangea']: 'Hortensia', [p + 'canary-island-date-palm']: 'Dattier des Canaries', [p + 'sicilian-zelkova']: 'Zelkova de Sicile', [p + 'coast-redwood']: "Séquoia à feuilles d'if", [p + 'old-man-cactus']: 'Tête de vieillard', [p + 'nikau']: 'Palmier nikau', [p + 'venus-flytrap']: 'Dionée attrape-mouche', [p + 'brazilwood']: 'Pernambouc', [p + 'bottle-palm']: 'Palmiste gargoulette',
    [i + 'madagascar-hissing-cockroach']: 'Blatte de Madagascar', [i + 'giraffe-weevil']: 'Charançon girafe',
  },
  pt: {
    colorado: 'Rio Colorado', himalayas: 'Himalaia', pyrenees: 'Pireneus', caribbean: 'Mar do Caribe', kyushu: 'Kyushu', zanzibar: 'Unguja', paektu: 'Montanha Baekdu', ireland: 'Irlanda', kamaehuakanaloa: null, whakaari: null, taranaki: null, [p + 'neelakurinji']: null,
    [s + 'beluga']: 'Baleia-branca', [s + 'spidercrab']: 'Caranguejo-aranha-gigante', [s + 'icefish']: 'Peixe-do-gelo', [s + 'africanpenguin']: 'Pinguim-africano', [s + 'giantclam']: 'Ostra-gigante',
    [a + 'okapi']: 'Ocapi', [a + 'kiwi']: 'Kiwi', [a + 'axolotl']: 'Axolote', [a + 'blue-throated-macaw']: 'Arara-de-garganta-azul', [a + 'philippine-eagle']: 'Águia-das-filipinas', [a + 'taiwan-blue-magpie']: 'Pega-azul-da-formosa', [a + 'seychelles-black-parrot']: 'Papagaio-preto-das-seicheles', [a + 'spiny-babbler']: 'Zaragateiro-nepalês', [a + 'bee-hummingbird']: 'Beija-flor-abelha', [a + 'honduran-emerald']: 'Beija-flor-das-honduras', [a + 'tooth-billed-pigeon']: 'Pombo-de-bico-dentado', [a + 'palau-fruit-dove']: 'Pombo-da-fruta-de-palau', [a + 'vanuatu-megapode']: 'Frango-do-mato-de-vanuatu', [a + 'nauru-reed-warbler']: 'Felosa-de-nauru', [a + 'pohnpei-lorikeet']: 'Lóri-de-ponapé', [a + 'kea']: 'Papagaio-da-nova-zelândia', [a + 'saint-vincent-amazon']: 'Papagaio-de-são-vicente', [a + 'asiatic-cheetah']: 'Guepardo asiático', [a + 'giant-sunbird']: 'Beija-flor-gigante',
    [p + 'bird-of-paradise-flower']: 'Estrelícia', [p + 'coco-de-mer']: 'Coco-do-mar', [p + 'brazilwood']: 'Pau Brasil', [p + 'kauri']: 'Kauri', [p + 'bigleaf-hydrangea']: 'Hortênsia', [p + 'dawn-redwood']: null, [p + 'handkerchief-tree']: null, [p + 'copihue']: null, [i + 'madagascan-sunset-moth']: null, [i + 'madagascar-hissing-cockroach']: 'Barata de Madagascar',
  },
  sw: { mitumba: 'Milima Mitumba', hokkaido: 'Hokkaido', plata: null, managua: null, murray: null, greatdividing: null, rockies: null, vesuvius: 'Vesuvio' },
  ha: {},
  hi: { air: 'आयर पर्वतमाला', seine: 'सेन नदी', greatslave: 'ग्रेट स्लाव झील', greatvictoria: 'ग्रेट विक्टोरिया मरुस्थल', greatsandy: 'ग्रेट सैंडी मरुस्थल', simpson: 'सिम्पसन मरुस्थल', sonoran: 'सोनोरन मरुस्थल', pinatubo: 'माउण्ट पिनाटुबो', rainier: 'माउण्ट रेनियर', maunaloa: 'मौना लोआ', ojos: 'ओजोस डेल सालाडो', clutha: 'क्लूथा नदी', rubalkhali: 'रुब अल-ख़ाली', [p + 'madagascar-periwinkle']: 'सदाबहार' },
  zh: {
    newguinea: '新几内亚高地', borneo: '婆罗洲', tasmania: '塔斯马尼亚', bali: '巴厘岛', karthala: '卡尔塔拉火山', plateau: '澳洲板块', plateps: '菲律宾海板块', whakaari: '怀特岛', carrera: '布宜诺斯艾利斯湖/卡雷拉将军湖', sumatra: '苏门答腊岛', mindanao: '棉兰老岛', sthelens: '圣海伦火山', kilauea: '基拉韦厄火山', cotopaxi: '科托帕希火山', stromboli: '斯特龙博利岛', ireland: '爱尔兰岛', gobi: '戈壁', sundatrench: '爪哇海沟',
    [s + 'humboldt']: '汉波德企鹅', [a + 'okapi']: '霍加狓', [a + 'koala']: '考拉', [a + 'sclater-s-guenon']: null, [a + 'cape-sugarbird']: null, [a + 'sri-lankan-junglefowl']: '蓝喉原鸡', [p + 'greek-fir']: '希腊冷杉', [p + 'african-violet']: '非洲紫罗兰', [p + 'pohutukawa']: '高大铁心木', [p + 'vietnamese-slipper-orchid']: '越南兜兰', [p + 'madeira-cranesbill']: '马德拉老鹳草', [p + 'brazilwood']: '巴西红木', [p + 'christmas-orchid']: '哥国卡特兰', [p + 'coast-redwood']: '红杉',
  },
  ja: { tasmania: 'タスマニア島', bali: 'バリ島', sicily: 'シチリア島', sardinia: 'サルデーニャ島', hawaiianemperor: 'ハワイ–天皇海山列', plata: 'ラプラタ川', eyre: 'エア湖', ireland: 'アイルランド島', vesuvius: 'ヴェスヴィオ', [s + 'coelacanth']: 'シーラカンス', [s + 'bowhead']: null /* "Arctic whale": it would answer the question */, [s + 'manatee']: 'アメリカマナティー', [p + 'copihue']: 'ツバキカズラ', [p + 'wollemi-pine']: 'ウォレマイ・パイン' },
  ar: {
    sargasso: 'بحر سارجاسو', carrera: 'بحيرة الجنرال كاريرا', po: 'نهر بو', thames: 'نهر التايمز', dnieper: 'نهر دنيبر', himalayas: 'جبال الهيمالايا', platein: 'الصفيحة الهندية', ganges: 'نهر الغانج', guinea: 'خليج غينيا', bering: 'بحر بيرنغ', ireland: 'أيرلندا', britain: 'بريطانيا العظمى', greatmeteor: null, fuego: 'الجزيرة الكبرى لأرض النار', whakaari: 'الجزيرة البيضاء', plata: 'ريو دي لا بلاتا',
    [s + 'giantclam']: null, [s + 'krill']: null, [s + 'elkhorn']: null, [a + 'golden-lion-tamarin']: 'قرد الأسد الذهبي', [a + 'kea']: 'كيا',
  },
};
// Hand-written because the published form was plainly wrong, cut off, joined up or misspelt (or lacked its word for "desert" or "river")
const OWN = new Set(['es bali', 'fr sl-scalyfoot', 'es animal-chinese-alligator', 'es animal-livingstone-s-fruit-bat', 'es animal-tuatara', 'sw mitumba', 'hi greatvictoria', 'hi greatsandy', 'hi simpson', 'hi sonoran', 'hi pinatubo', 'hi rainier', 'hi maunaloa', 'hi ojos', 'hi clutha', 'zh tasmania', 'zh bali', 'zh borneo', 'ja tasmania', 'ja bali', 'ja sardinia', 'ja sicily', 'ja hawaiianemperor', 'ar sargasso', 'ar carrera', 'ar po', 'ar thames', 'ar dnieper', 'ar himalayas', 'ar platein']);
// Hindi: titles that only spell out the scientific name
const HI_SCI = new Set(['animal-ethiopian-wolf', 'animal-hungarian-meadow-viper', 'animal-red-wolf', 'animal-antiguan-racer', ...['mulanje-cedar', 'socotra-dragon-tree', 'titan-arum', 'rajah-pitcher-plant', 'korean-fir', 'tower-of-jewels', 'greek-fir', 'maltese-centaury', 'venus-flytrap', 'boojum-tree', 'blue-agave', 'galapagos-prickly-pear', 'christmas-orchid', 'pohutukawa', 'chilean-puya', 'klinki-pine'].map((x) => p + x), ...['gifu-butterfly', 'ceylon-rose', 'chinese-luehdorfia', 'kamehameha-butterfly', 'eastern-hercules-beetle', 'giant-burrowing-cockroach', 'canary-islands-large-white'].map((x) => i + x)]);
const LATIN = new Set(['es', 'fr', 'pt', 'sw', 'ha']);
// what the word for a river, lake... looks like, so that "Lago Victoria" is chosen over "Victoria"
const WORD = {
  river: { es: /^Río /, pt: /^Rio /, sw: /^Mto /, ha: /^Kogin /, hi: /नदी/, zh: /[河江]$/, ja: /[川江]$/, ar: /^نهر /, fr: /^(?!Fleuve |Rivière )/ }, lake: { es: /^(Lago|Gran|Mar) /, pt: /^(Lago|Grande|Mar) /, fr: /^(Lac|Grand|Mer) /, sw: /^(Ziwa|Bahari) /, ha: /^(Tafkin|Tabkin|Tekun) /, hi: /झील|सागर/, zh: /[湖海]$/, ja: /[湖海]$/, ar: /^(بحيرة|بحر|البحر|البحيرة)/ },
  strait: { ar: /^(مضيق|قناة|ممر|بحر)/, hi: /जलसन्धि|जलसंधि/, es: /^(Estrecho|Canal|Paso|Pasaje)/, sw: /^Mlango/ }, volcano: { ar: /^(جبل|بركان)/, sw: /^Mlima/, hi: /पर्वत|ज्वालामुखी|माउण्ट/ }, plate: { hi: /प्लेट/ }, trench: { hi: /गर्त/ }, range: { hi: /पर्वत|पहाड़/, sw: /^Milima/ }, desert: { es: /^(Desierto|Gran)/, pt: /^(Deserto|Grande)/, fr: /^(Désert|Grand)/, sw: /^Jangwa/ },
  island: { zh: /岛$/, ja: /島$/ },
};
const HA_OK = /^(Kogin|Tafkin|Tabkin|Tekun|Bahar|Hamadar|Tsibirin|Duwatsun|Dutsen) /; // many Hausa pages are machine-translated: only names with a Hausa word for what it is
const IN_BRACKETS = { sw: { ziwa: 'Ziwa ', mto: 'Mto ', milima: 'Milima ya ', mlima: 'Mlima ' }, ha: { kogi: 'Kogin ' }, ar: { 'مضيق': 'مضيق ', 'نهر': 'نهر ', 'جزيرة': 'جزيرة ' } };
const plain = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function clean(t, lang, bio) {
  t = t.replace(/_/g, ' ').replace(/[\u200b-\u200f\u2060\ufeff]/g, '').normalize('NFC').trim(); if (/desambiguación|homonymie|desambiguação/.test(t)) return null;
  const m = /^(.*\S)\s*[(（]([^)）]+)[)）]$/.exec(t); if (m) { const w = (IN_BRACKETS[lang] || {})[m[2]]; t = (w && !m[1].startsWith(w) ? w : '') + m[1]; }
  if (bio && (lang === 'zh' || lang === 'ja')) t = t.replace(/[属科]$/, '');
  return LATIN.has(lang) ? cap(t) : t;
}
export function names(lang, countries) { // countries: English name -> name in this language
  const geo = {}, alt = {}, odd = [];
  for (const x of ALL) {
    const bio = BIO.has(x.kind), v = x.v?.[lang] || [], sci = [x.sci, bio ? x.enwiki : null].filter(Boolean).map(plain);
    const latinName = (t) => bio && (sci.includes(plain(t)) && (lang !== 'fr' || !/[^\x00-\x7f]/.test(t)) || (/^[A-Z][a-z]+ [a-z]+( [a-z]+)*$/.test(t) && x.sci && plain(t.split(' ')[1]) === plain(x.sci.split(' ')[1] || '')) || (x.sci && plain(t) === plain(x.sci.split(' ')[0]) && t !== x.en));
    const ok = (t) => t && !latinName(t) && (LATIN.has(lang) || !/[A-Za-z]{3}/.test(t)) && (lang !== 'ha' || (!bio && HA_OK.test(t) && !/ (ruwan|Lake|River)\b/.test(t)));
    const order = lang === 'pt' ? [v[0], v[1]] : lang === 'zh' ? (bio ? [v[1], v[2], v[0]] : [v[2], v[0], v[1]]) : [v[1], v[0]];
    let c = [...new Set([...order, ...(bio ? (x.common?.[lang] || []).map((t) => t.replace(/^!/, '')) : [])].filter(Boolean).map((t) => clean(t, lang, bio)))].filter(ok);
    if (bio && lang === 'es') c = []; // Spanish titles are nearly all scientific names: every everyday name is picked by hand above
    const w = WORD[x.kind]?.[lang]; if (w) c = [...c.filter((t) => w.test(t)), ...c.filter((t) => !w.test(t))];
    if (lang === 'hi' && HI_SCI.has(x.id)) c = [];
    let n = c[0]; const own = PICK[lang][x.id];
    if (own !== undefined) {
      n = own; const known = [...v, ...(x.also?.[lang] || []), ...(x.common?.[lang] || [])].filter(Boolean).flatMap((t) => [plain(t), plain(clean(t, lang, bio) || '')]);
      if (own && !known.includes(plain(own)) && !OWN.has(lang + ' ' + x.id)) odd.push(`${x.id}: "${own}" is not among the published names`);
    } else if (x.kind === 'island' && countries[x.en]) n = countries[x.en];
    if (!n) continue;
    geo[x.id] = n;
    if (!bio) { // other ways to type it: the other published forms, and the name without its word for river, lake...
      const bare = (t) => t.replace({ es: /^(Río|Lago( de)?|Monte|Volcán|Isla( de)?) /, pt: /^(Rio|Lago|Monte|Vulcão|Ilha( de)?) /, fr: /^(Lac( de)?|Mont|Île( de)?|Fleuve) /, sw: /^(Mto|Ziwa|Mlima) /, ha: /^(Kogin|Tafkin|Tabkin|Dutsen) /, hi: / (नदी|झील|पर्वत)$/, zh: /[河江湖岛]$/, ja: /[川湖島]$/, ar: /^(نهر|بحيرة|جبل|بركان|جزيرة) / }[lang], '');
      const more = [...new Set([...c, bare(n), ...c.map(bare), ...(x.id === 'persian' && lang === 'ar' ? ['الخليج الفارسي'] : []), ...(x.id === 'koreastrait' && lang === 'ja' ? ['朝鮮海峡'] : [])])].filter((t) => t && t !== n && plain(t).length > 1);
      if (more.length) alt[x.id] = more;
    }
  }
  const kindOf = Object.fromEntries(ALL.map((x) => [x.id, x.kind])), seen = {}; // two things of one kind must not share a name
  for (const id in geo) { const k = kindOf[id] + ' ' + plain(geo[id]); if (seen[k]) odd.push(`${id} and ${seen[k]} are both "${geo[id]}"`); seen[k] = id; }
  for (const id in alt) { alt[id] = alt[id].filter((t) => !seen[kindOf[id] + ' ' + plain(t)] || seen[kindOf[id] + ' ' + plain(t)] === id); if (!alt[id].length) delete alt[id]; }
  return { geo, alt, odd };
}
if (process.argv[1] && process.argv[1].endsWith('i18n-names.mjs')) {
  for (const l of process.argv.slice(2)) { const r = names(l, {}); console.log(l, Object.keys(r.geo).length, 'names\n' + r.odd.join('\n')); if (process.env.LIST) for (const x of ALL) console.log(' ', x.id, '|', x.en, '|', r.geo[x.id] || '-', r.alt[x.id] ? '| ' + r.alt[x.id].join(' ; ') : ''); }
}
