// "What is this?" quiz: what kind of place each famous building and natural place is.
// The four names offered for a photo are of the same kind where there are enough (wrong answers may include the left-out places below), so the words in a name ("Falls", "Mosque")
// don't give the answer away. Tagged by hand from each place's Wikipedia introduction (2026-12-18).
// wonders-build.mjs adds the kind to data/wonders.json and stops if an arch or nature item has none.
// SKIP: places left out of this quiz because their photo gives the name away or shows too little to tell
// (checked on contact sheets of all 209 photos).
export const KINDS = {
  // ---- buildings
  mosque: ['great-mosque-of-djenne', 'university-of-al-qarawiyyin', 'larabanga-mosque', 'great-mosque-of-kairouan', 'agadez-mosque', 'chinguetti-mosque', 'hagia-sophia', 'bait-ur-rouf-mosque', 'musalla-of-herat', 'great-mosque-of-samarra', 'male-friday-mosque', 'fakhr-al-din-mosque', 'old-friday-mosque-of-moroni'],
  church: ['rock-hewn-churches-lalibela', 'sagrada-familia', 'rila-monastery', 'urnes-stave-church', 'saint-sophia-cathedral-kyiv', 'las-lajas-sanctuary', 'santa-catalina-monastery', 'la-santisima-trinidad-de-parana', 'churches-of-chiloe', 'st-george-s-cathedral-georgetown', 'old-st-paul-s-wellington', 'vardzia', 'saint-peter-and-paul-cathedral', 'st-peter-s-basilica'],
  temple: ['mortuary-temple-of-hatshepsut', 'angkor-wat', 'borobudur', 'shwedagon-pagoda', 'wat-arun', 'parthenon', 'paro-taktsang', 'ggantija', 'taputapuatea-marae', 'uma-lulik'],
  palace: ['royal-palaces-of-abomey', 'fort-jesus', 'rova-of-antananarivo', 'fasil-ghebbi', 'summer-palace', 'himeji-castle', 'arg-e-bam', 'alhambra', 'chateau-de-chenonceau', 'schonbrunn-palace', 'winter-palace', 'drottningholm-palace', 'trakai-island-castle', 'neuschwanstein-castle', 'hearst-castle', 'citadelle-laferriere', 'alcazar-de-colon', 'imperial-city-of-hue', 'great-wall-of-china', 'kuwait-red-fort', 'al-zubara-fort', 'vaduz-castle', 'soroca-fort', 'brimstone-hill-fortress', 'krak-des-chevaliers', 'al-jahili-fort', 'gutenberg-castle', 'prince-s-palace-of-monaco', 'palazzo-pubblico'],
  ruins: ['great-zimbabwe', 'kilwa-kisiwani', 'leptis-magna', 'ruins-of-loropeni', 'timgad', 'sukur', 'petra', 'colosseum', 'machu-picchu', 'chichen-itza', 'tikal', 'tiwanaku', 'joya-de-ceren', 'xunantunich', 'panama-viejo', 'nan-madol', 'qal-at-al-bahrain', 'masada', 'hegra', 'ngwenya-mine', 'at-turaif', 'old-orhei'],
  town: ['island-of-mozambique', 'goree-island', 'shibam', 'registan', 'stari-most', 'koutammakou', 'kampong-ayer'],
  monument: ['great-pyramid-of-giza', 'pyramids-of-meroe', 'kasubi-tombs', 'taj-mahal', 'humayun-s-tomb', 'christ-the-redeemer-statue', 'ha-amonga-a-maui', 'stonehenge', 'newgrange', 'cheomseongdae', 'rani-ki-vav', 'dilmun-burial-mounds', 'norias-of-hama', 'tomb-of-ahmad-sanjar'],
  tower: ['burj-khalifa', 'petronas-towers', 'eiffel-tower', 'belem-tower', 'aqua-chicago', 'desert-view-watchtower', 'three-towers-of-san-marino', 'supertree-grove'],
  modern: ['hungarian-parliament-building', 'el-capitolio', 'guangzhou-opera-house', 'sydney-opera-house', 'tampere-central-fire-station', 'sao-paulo-museum-of-art', 'habitat-67', 'national-theatre-of-costa-rica', 'teatro-colon', 'solis-theatre', 'the-capitol-theatre-melbourne', 'london-aquatics-centre', 'e-1027', 'villa-tugendhat', 'rietveld-schroder-house', 'fallingwater', 'oceanographic-museum'],
  // ---- nature
  waterfall: ['tugela-falls', 'blue-nile-falls', 'murchison-falls', 'kalambo-falls', 'kongou-falls', 'wli-falls', 'ouzoud-falls', 'ban-gioc-detian-falls', 'jog-falls', 'kegon-falls', 'erawan-falls', 'gullfoss', 'rhine-falls', 'v-ringsfossen', 'gavarnie-falls', 'yosemite-falls', 'gocta-falls', 'montmorency-falls', 'tequendama-falls', 'laja-falls', 'sutherland-falls', 'huka-falls', 'wallaman-falls', 'jim-jim-falls', 'victoria-falls', 'kuang-si-falls', 'krimml-waterfalls', 'niagara-falls', 'iguazu-falls', 'angel-falls', 'kaieteur-falls', 'boali-falls', 'schiessentumpel', 'annandale-falls'],
  volcano: ['mount-kilimanjaro', 'mount-nyiragongo', 'mount-cameroon', 'pico-do-fogo', 'mount-fuji', 'teide', 'sete-cidades', 'masaya-volcano', 'arenal-volcano', 'cotopaxi', 'mount-yasur', 'kilauea', 'tavurvur', 'pitons-saint-lucia', 'tongariro-national-park'],
  mountain: ['table-mountain', 'rwenzori-mountains', 'hoggar-mountains', 'mount-everest', 'adam-s-peak', 'matterhorn', 'dolomites', 'high-tatras', 'torres-del-paine-national-park', 'maloti-drakensberg-park', 'ennedi-plateau', 'madriu-perafita-claror-valley'],
  rock: ['tsingy-de-bemaraha-national-park', 'zhangjiajie-national-forest-park', 'chocolate-hills', 'meteora', 'avolja-varos', 'uluru', 'vinales-valley', 'pamukkale', 'dallol-hydrothermal-system', 'giant-s-causeway', 'sibebe'],
  lake: ['lake-retba', 'lake-malawi', 'lake-baikal', 'issyk-kul', 'inle-lake', 'lake-khovsgol', 'lake-saiful-muluk', 'plitvice-lakes-national-park', 'jokulsarlon', 'lake-ohrid', 'moraine-lake', 'lake-atitlan', 'lake-titicaca', 'pitch-lake', 'boiling-lake', 'band-e-amir-national-park', 'lake-assal', 'buada-lagoon'],
  desert: ['sossusvlei', 'erg-chebbi', 'chott-el-djerid', 'white-desert-national-park', 'lut-desert', 'sharqiya-sands', 'salar-de-uyuni', 'atacama-desert', 'sigatoka-sand-dunes', 'lencois-maranhenses-national-park', 'wadi-rum'],
  coast: ['ha-long-bay', 'phang-nga-bay', 'socotra', 'jeju-island', 'geirangerfjord', 'cliffs-of-moher', 'bay-of-kotor', 'curonian-spit', 'galapagos-islands', 'milford-sound', 'bora-bora', 'rock-islands', 'marovo-lagoon', 'great-barrier-reef', 'banc-d-arguin-national-park', 'wadden-sea', 'funafuti-conservation-area', 'khor-al-adaid', 'tobago-cays', 'phoenix-islands'],
  canyon: ['fish-river-canyon', 'todgha-gorge', 'tiger-leaping-gorge', 'wadi-mujib', 'kali-gandaki-gorge', 'tara-river-canyon', 'vikos-gorge', 'sulak-canyon', 'colca-canyon', 'copper-canyon', 'antelope-canyon', 'talampaya-canyon', 'kings-canyon', 'katherine-gorge', 'charyn-canyon', 'verdon-gorge', 'grand-canyon', 'makhtesh-ramon'],
  wild: ['maasai-mara', 'okavango-delta', 'loango-national-park', 'vallee-de-mai', 'komodo-national-park', 'sundarbans', 'mesopotamian-marshes', 'bia-owieza-forest', 'danube-delta', 'sarek-national-park', 'perito-moreno-glacier', 'cano-cristales', 'dzanga-sangha-special-reserve', 'nouabale-ndoki-national-park', 'the-sudd', 'tiwai-island', 'central-suriname-nature-reserve'],
  cave: ['gunung-mulu-national-park', 'cenote', 'skocjan-caves', 'cango-caves', 'sof-omar-caves', 'caves-of-hercules', 'son-doong-cave', 'reed-flute-cave', 'jeita-grotto', 'puerto-princesa-underground-river', 'batu-caves', 'eisriesenwelt', 'fingal-s-cave', 'blue-grotto', 'baradla-cave', 'caves-of-drach', 'mammoth-cave', 'cave-of-the-crystals', 'great-blue-hole', 'waitomo-glowworm-caves', 'jenolan-caves', 'dean-s-blue-hole'], // added 2026-12-21 with the waterfalls, canyons and caves quiz
  // ---- instruments (added 2026-12-18, agreed with the user), grouped by how they are built
  lute: ['akonting', 'balalaika', 'bouzouki', 'charango', 'dombra', 'guitarron-mexicano', 'mejoranera', 'portuguese-guitar', 'puerto-rican-cuatro', 'venezuelan-cuatro', 'tres-cubano', 'ukulele', 'sitar', 'sintir', 'bandura'],
  harp: ['kora', 'krar', 'nyatiti', 'paraguayan-harp'],
  zither: ['koto', 'gayageum', 'kantele', 'kokle', 'valiha', 'mvet', 'an-bau', 'cimbalom', 'santur', 'inanga', 'berimbau'],
  bowed: ['erhu', 'morin-khuur', 'hardanger-fiddle', 'nyckelharpa'],
  wind: ['duduk', 'fujara', 'launeddas', 'uilleann-pipes', 'khaen', 'didgeridoo', 'taonga-puoro'],
  drum: ['bombo-leguero', 'cajon', 'kundu', 'pahu', 'lali', 'garamut', 'udu', 'karyenda'],
  tuned: ['balafon', 'gyil', 'gamelan', 'kulintang', 'steelpan', 'mbira', 'guira'],
  // ---- textiles (added 2026-12-18, agreed with the user)
  clothing: ['habesha-kemis', 'gomesi', 'lamba', 'kikoi', 'vyshyvanka', 'huipil', 'chamanto', 'ruana', 'aran-jumper', 'lopapeysa', 'cowichan-sweater', 'ta-ovala', 'panama-hat', 'korowai'],
  dyed: ['adire', 'bogolanfini', 'batik', 'shibori', 'shweshwe', 'korhogo-cloth'],
  woven: ['harris-tweed', 'jamdani', 'thai-silk', 'tais', 'ie-toga', 'kuba-raffia-cloth', 'banarasi-sari', 'pina', 'al-sadu'],
  rug: ['persian-carpet', 'turkmen-rug', 'chiprovtsi-kilim', 'navajo-weaving', 'aubusson-tapestry'],
  needlework: ['khayamiya', 'mola', 'arpillera', 'tenango-embroidery', 'suzani', 'jogakbo', 'tivaevae', 'hawaiian-quilt', 'nanduti', 'suzhou-embroidery', 'tatreez'],
  lace: ['brussels-lace', 'halas-lace', 'idrija-lace', 'pag-lace', 'mundillo'],
  // ---- traditional boats (added 2026-12-19, agreed with the user)
  outrigger: ['ngalawa', 'lakana', 'jukung', 'paraw', 'drua', 'lakatoi', 'walap', 'baurua', 'tepukei', 'tongiaki'],
  sail: ['felucca', 'mtepe', 'junk', 'skutsje', 'skipjack', 'jangada', 'rabelo-boat', 'norfolk-wherry', 'koch', 'turtle-ship', 'maldivian-dhoni'],
  rowed: ['gondola', 'trajinera', 'oselvar', 'chundan-vallam', 'waka', 'mokoro', 'mashoof', 'dalca', 'khufu-ship', 'royal-barge-suphannahong', 'tomol', 'york-boat', 'fautasi', 'ipanitika'],
  reed: ['tankwa', 'caballito-de-totora', 'currach', 'tarai-bune'],
  workboat: ['luzzu', 'cape-islander'],
  // ---- traditional sports and games (added 2026-12-20, agreed with the user)
  fighting: ['schwingen', 'glima', 'sumo', 'ssireum', 'mongolian-wrestling', 'oil-wrestling', 'pahlevani', 'dambe', 'senegalese-wrestling', 'nuba-wrestling', 'moraingy', 'tahtib', 'engolo', 'capoeira', 'istunka'],
  teamball: ['hurling', 'shinty', 'lacrosse', 'calcio-storico', 'ki-o-rahi', 'australian-rules-football', 'kabaddi', 'kho-kho', 'ulama', 'basque-pelota'],
  batball: ['pesapallo', 'lapta', 'kilikiti', 'hornussen', 'vigoro'],
  keepup: ['sepak-takraw', 'chinlone', 'jianzi', 'sipa', 'peteca'],
  horse: ['buzkashi', 'yabusame', 'fantasia', 'pato', 'charreria', 'coleo', 'sinjska-alka', 'jineteada-gaucha', 'campdrafting'],
  other: ['caber-toss', 'kubb', 'tejo', 'fierljeppen', 'land-diving', 'oware', 'bao', 'omweso', 'savika', 'ampe', 'bhutanese-archery', 'goat-racing', 'bolas-criollas', 'snow-snake'],
};
export const SKIP = [
  'ngwenya-mine', 'old-orhei', 'tiwai-island', 'buada-lagoon', 'central-suriname-nature-reserve', // a pit, a valley, a river, a pond and a forest that could be anywhere
  'sukur', 'solis-theatre', 'the-capitol-theatre-melbourne', // the name is on a sign, the front or a screen
  'goree-island', 'ruins-of-loropeni', 'joya-de-ceren', // a speck on the sea, a close-up of a wall, a dark shelter
  'chocolate-hills', 'maasai-mara', 'banc-d-arguin-national-park', 'gunung-mulu-national-park', 'lake-khovsgol', // clouds, a plain sunset, a plain beach, mist, bare hills
  'lake-titicaca', 'boiling-lake', 'high-tatras', 'sarek-national-park', 'tongariro-national-park', // far away, fog or haze
  'tres-cubano', // instrument: every photo looks like an ordinary guitar
  'suzhou-embroidery', 'pina', 'kikoi', // textiles: folding screens, a white-on-white close-up, two people far away
  'brussels-lace', 'halas-lace', 'idrija-lace', 'pag-lace', 'mundillo', // white laces: four together is a guess, one among other kinds is given away by its name
  'baurua', // boat: a close-up of a man leaning on a hull
  'ki-o-rahi', 'kilikiti', // sports: the photo shows only the ball, or a pile of bats
];

// Instruments, textiles and boats that look almost the same in a photo: no two from one group are offered together.
export const LOOKALIKE = [
  ['venezuelan-cuatro', 'puerto-rican-cuatro', 'tres-cubano', 'ukulele', 'mejoranera'],
  ['kantele', 'kokle'], ['koto', 'gayageum'], ['balafon', 'gyil'], ['lali', 'garamut'], ['cimbalom', 'santur'],
  ['adire', 'shibori'], ['chamanto', 'ruana'], ['jamdani', 'thai-silk'], ['ie-toga', 'ta-ovala'], // textiles
  ['ngalawa', 'jukung', 'paraw'], ['felucca', 'jangada'], ['chundan-vallam', 'waka'], ['mokoro', 'mashoof'], ['walap', 'tepukei'], // boats
  ['sumo', 'ssireum'], ['oware', 'bao', 'omweso'], ['hurling', 'shinty'], ['dambe', 'moraingy'], // sports
];
