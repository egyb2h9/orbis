// Time periods for Orbis.
// "cshapes" eras come from CShapes 2.0 (ETH Zurich), a research dataset of states and colonies 1886-2019.
// "approx" eras come from the historical-basemaps project: rough borders, labelled as approximate in the game.
// Reviewed December 2026.

import addIslands from './history-islands.mjs';
export const eras = [
  { key: '1990', src: 'cshapes', date: 19900701, label: '1990', when: '1 July 1990', blurb: 'The Cold War is ending. Germany is still divided until 3 October, the Soviet Union and Yugoslavia still exist, and North and South Yemen united in May.' },
  { key: '1975', src: 'cshapes', date: 19750701, label: '1975', when: '1 July 1975', blurb: 'The Vietnam War ended in April. Portugal\'s African colonies are becoming independent: Mozambique on 25 June, Cape Verde on 5 July, Angola in November.' },
  { key: '1960', src: 'cshapes', date: 19600701, label: '1960', when: '1 July 1960', blurb: 'The "Year of Africa": 17 African countries became independent in 1960, most of them later in the year.' },
  { key: '1946', src: 'cshapes', date: 19460701, label: '1946', when: '1 July 1946', blurb: 'One year after the Second World War. Germany and Korea are divided into occupation zones, and the new United Nations has just been founded.' },
  { key: '1938', src: 'cshapes', date: 19380101, label: '1938', when: '1 January 1938', blurb: 'The eve of the Second World War. Germany will annex Austria in March and the Sudetenland in October; Italy has occupied Ethiopia since 1936.' },
  { key: '1920', src: 'cshapes', date: 19200701, label: '1920', when: '1 July 1920', blurb: 'After the First World War. The German, Austro-Hungarian, Russian and Ottoman empires have broken up, and new states have appeared across Europe.' },
  { key: '1914', src: 'cshapes', date: 19140701, label: '1914', when: '1 July 1914', blurb: 'The eve of the First World War, which began on 28 July. European empires rule most of Africa and much of Asia.' },
  { key: '1900', src: 'cshapes', date: 19000701, label: '1900', when: '1 July 1900', blurb: 'The height of European empire. Britain is fighting the Boer War in southern Africa, and Australia\'s colonies will federate on 1 January 1901.' },
  { key: '1880', src: 'approx', states: 'hb', file: 'hb_1880', label: '1880', when: 'about 1880', blurb: 'Just before the "Scramble for Africa": most of Africa is still under African rule.' },
  { key: '1815', src: 'approx', states: 'hb', file: 'hb_1815', label: '1815', when: 'about 1815', blurb: 'Napoleon has been defeated at Waterloo, and the Congress of Vienna is redrawing the map of Europe.' },
  { key: '1715', src: 'approx', file: 'hb_1715', label: '1715', when: 'about 1715', blurb: 'Louis XIV of France dies in 1715, soon after the War of the Spanish Succession ended.' },
  { key: '1600', src: 'approx', file: 'hb_1600', label: '1600', when: 'about 1600', blurb: 'The Ottoman, Safavid, Mughal and Ming empires dominate Asia. The English East India Company is chartered on 31 December 1600.' },
  { key: '1492', src: 'approx', file: 'hb_1492', label: '1492', when: 'about 1492', blurb: 'Columbus crosses the Atlantic. Earlier that year Granada, the last Muslim state in Spain, surrendered to Castile and Aragon.' },
  { key: '1279', src: 'approx', file: 'hb_1279', label: '1279', when: 'about 1279', blurb: 'The Mongol Empire, the largest connected land empire in history, has completed its conquest of Song China.' },
  { key: '1000', src: 'approx', file: 'hb_1000', label: '1000', when: 'about 1000 CE', blurb: 'The Song dynasty rules China and the Fatimid Caliphate rules Egypt. Norse sailors have recently reached North America.' },
  { key: '500', src: 'approx', file: 'hb_500', label: '500', when: 'about 500 CE', blurb: 'The Western Roman Empire fell in 476; the Eastern Roman (Byzantine) Empire rules from Constantinople.' },
  { key: 'bc1', src: 'approx', file: 'hb_bc1', label: '1 BCE', when: 'about 1 BCE', blurb: 'Augustus rules the Roman Empire and the Han dynasty rules China.' },
  { key: 'bc323', src: 'approx', file: 'hb_bc323', label: '323 BCE', when: 'about 323 BCE', blurb: 'Alexander the Great dies in Babylon; his empire stretches from Greece and Egypt to the Indus.' },
];

// CShapes names -> name in that year and who ruled it.
// Format: 'CShapes name | from-to | name shown | status'. Years are the era years above. Status empty = independent state.
// For dependent territories the status says who ruled them. A status starting with '!' is a note on an independent state
// (and makes the unit count as independent). When two lines match, the later one wins.
export const names = `
Alaska|1900-1900|District of Alaska|District of the United States
Alaska|1914-1946|Territory of Alaska|Territory of the United States
Hawaii|1900-1946|Territory of Hawaii|Territory of the United States
Puerto Rico|1900-1946|Puerto Rico|Territory of the United States
Puerto Rico|1960-1990|Puerto Rico|Commonwealth associated with the United States
Newfoundland|1900-1900|Newfoundland|British colony
Newfoundland|1914-1920|Dominion of Newfoundland|Dominion of the British Empire
Newfoundland|1938-1946|Dominion of Newfoundland|British dominion, run by a commission from London since 1934
Bahamas|1900-1960|Bahamas|British colony
Cuba|1900-1900|Cuba|Under US military occupation (1898-1902)
Jamaica|1900-1946|Jamaica|British colony
Jamaica|1960-1960|Jamaica|British colony in the West Indies Federation
Trinidad and Tobago|1900-1946|Trinidad and Tobago|British colony
Trinidad and Tobago|1960-1960|Trinidad and Tobago|British colony in the West Indies Federation
Barbados|1900-1946|Barbados|British colony
Barbados|1960-1960|Barbados|British colony in the West Indies Federation
Guadeloupe|1900-1938|Guadeloupe|French colony
Guadeloupe|1946-1990|Guadeloupe|Overseas department of France
Martinique|1900-1938|Martinique|French colony
Martinique|1946-1990|Martinique|Overseas department of France
Belize|1900-1960|British Honduras|British colony
Belize|1975-1975|Belize|Self-governing British colony
Guyana|1900-1960|British Guiana|British colony
Surinam|1900-1946|Suriname (Dutch Guiana)|Dutch colony
Surinam|1960-1975|Suriname|Self-governing part of the Kingdom of the Netherlands
French Guyana|1900-1938|French Guiana|French colony
French Guyana|1946-1990|French Guiana|Overseas department of France
Inini|1938-1938|Inini|French territory in inland French Guiana
Malta|1900-1960|Malta|British colony
Iceland|1900-1914|Iceland|Part of the Kingdom of Denmark
Iceland|1920-1938|Kingdom of Iceland|In union with Denmark, which handled its foreign affairs
Cape Verde|1900-1960|Cape Verde|Portuguese colony
Cape Verde|1975-1975|Cape Verde|Portuguese colony (independent on 5 July 1975)
Guinea-Bissau|1900-1960|Portuguese Guinea|Portuguese colony
Equatorial Guinea|1900-1960|Spanish Guinea|Spanish colony
Gambia|1900-1960|The Gambia|British colony and protectorate
French West Africa|1900-1900|French West Africa|Federation of French colonies
Senegal|1900-1946|Senegal|French colony
Benin|1900-1960|Dahomey|French colony
Cote D'Ivoire|1900-1960|Ivory Coast|French colony
Guinea|1900-1946|French Guinea|French colony
Sierra Leone|1900-1960|Sierra Leone|British colony and protectorate
Ghana|1900-1946|Gold Coast|British colony
German Togoland|1900-1914|Togoland|German protectorate
German Togoland|1920-1920|Togoland|Occupied by Britain and France (former German colony)
Kamerun|1900-1914|Kamerun|German colony
Gabon|1900-1960|Gabon|French colony
Congo|1900-1960|French Congo (Middle Congo)|French colony
Congo, Democratic Republic of (Zaire)|1900-1900|Congo Free State|Personal possession of King Leopold II of Belgium
Congo, Democratic Republic of (Zaire)|1914-1946|Belgian Congo|Belgian colony
Uganda|1900-1960|Uganda Protectorate|British protectorate
Kenya|1900-1914|East Africa Protectorate|British protectorate
Kenya|1920-1960|Kenya|British colony and protectorate
Tanzania (Tanganyika)|1900-1914|German East Africa|German colony
Tanzania (Tanganyika)|1920-1920|Tanganyika Territory|Occupied by Britain (former German colony)
Tanzania (Tanganyika)|1938-1946|Tanganyika|League of Nations mandate run by Britain
Tanzania (Tanganyika)|1960-1960|Tanganyika|UN trust territory run by Britain
Zanzibar|1900-1960|Sultanate of Zanzibar|British protectorate
British Somaliland (Somaliland Republic)|1900-1946|British Somaliland|British protectorate
Djibouti|1900-1960|French Somaliland|French colony
Djibouti|1975-1975|French Territory of the Afars and the Issas|French overseas territory
Eritrea|1900-1938|Eritrea|Italian colony
Eritrea|1946-1946|Eritrea|Under British military rule (former Italian colony)
Angola|1900-1960|Angola|Portuguese colony
Angola|1975-1975|Angola|Portuguese colony (independent in November 1975)
Mozambique|1900-1960|Mozambique|Portuguese colony
Zimbabwe (Rhodesia)|1900-1920|Southern Rhodesia|Run by the British South Africa Company
Zimbabwe (Rhodesia)|1938-1946|Southern Rhodesia|Self-governing British colony
Zimbabwe (Rhodesia)|1975-1975|Rhodesia|!Declared independence from Britain in 1965, but recognised by no country
Malawi|1900-1900|British Central Africa Protectorate|British protectorate
Malawi|1914-1946|Nyasaland|British protectorate
Zambia|1914-1920|Northern Rhodesia|Run by the British South Africa Company
Zambia|1938-1946|Northern Rhodesia|British protectorate
Northeastern Rhodesia|1900-1900|North-Eastern Rhodesia|Run by the British South Africa Company
Northwestern Rhodesia|1900-1900|North-Western Rhodesia|Run by the British South Africa Company
Federation of Rhodesia and Nyasaland|1960-1960|Federation of Rhodesia and Nyasaland|British federation (1953-1963)
Cape Colony|1900-1900|Cape Colony|British colony
Natal|1900-1900|Natal|British colony
Namibia|1900-1914|German South West Africa|German colony
Namibia|1920-1920|South West Africa|Occupied by South Africa (former German colony)
Namibia|1938-1946|South West Africa|League of Nations mandate run by South Africa
Namibia|1960-1960|South West Africa|Run by South Africa (former League of Nations mandate)
Namibia|1975-1975|South West Africa (Namibia)|Occupied by South Africa; the UN ended its mandate in 1966
Lesotho|1900-1960|Basutoland|British-ruled territory
Botswana|1900-1960|Bechuanaland Protectorate|British protectorate
Swaziland (Eswatini)|1900-1900|Swaziland|Protected by the South African Republic until the Boer War; British protectorate from 1903
Swaziland (Eswatini)|1914-1960|Swaziland|British protectorate
Madagascar (Malagasy)|1900-1946|Madagascar|French colony
Reunion|1900-1938|Réunion|French colony
Reunion|1946-1990|Réunion|Overseas department of France
Mauritius|1900-1960|Mauritius|British colony
Spanish West Africa|1900-1946|Spanish West Africa (Río de Oro)|Spanish colony
Spanish Sahara|1960-1975|Spanish Sahara|Spanish colony
Algeria|1900-1960|Algeria|Ruled by France as part of France
Tunisia|1900-1946|Tunisia|French protectorate
Morocco|1914-1946|Morocco|French protectorate
Spanish Morocco|1914-1946|Spanish Morocco|Spanish protectorate
Sudan|1900-1946|Anglo-Egyptian Sudan|Ruled jointly by Britain and Egypt
Egypt|1900-1914|Egypt (Khedivate)|Formally Ottoman; under British occupation since 1882
Egypt|1920-1920|Sultanate of Egypt|British protectorate (declared 1914)
United Arab Emirates|1900-1960|Trucial States|Sheikhdoms under British protection
Afghanistan|1900-1914|Emirate of Afghanistan|Foreign affairs controlled by Britain
Taiwan|1900-1938|Taiwan (Formosa)|Japanese colony
India|1900-1946|British India|British Indian Empire, including the princely states
Bhutan|1900-1900|Bhutan|Kingdom under British influence
Bhutan|1914-1946|Bhutan|Kingdom whose foreign relations were guided by Britain (1910 treaty)
Sri Lanka (Ceylon)|1900-1946|Ceylon|British colony
Maldives|1900-1960|Maldive Islands|British protectorate
Cambodia (Kampuchea)|1900-1946|Cambodia|French protectorate (French Indochina)
Laos|1900-1946|Laos|French protectorate (French Indochina)
Vietnam (Annam/Cochin China/Tonkin)|1900-1938|Annam, Tonkin and Cochinchina|French protectorates and colony (French Indochina)
Vietnam (Annam/Cochin China/Tonkin)|1946-1946|Vietnam|French Indochina, contested: the Democratic Republic of Vietnam declared independence in September 1945
Federated Malay States|1900-1938|Federated Malay States|British protectorate
Unfederated Malay States|1900-1938|Unfederated Malay States|British protectorates
Straits Settlements|1900-1938|Straits Settlements|British colony
Malaysia|1946-1946|Malayan Union|British colony
Sabah (North Borneo)|1900-1946|British North Borneo|Run by the British North Borneo Company under British protection
Sabah (North Borneo)|1960-1960|North Borneo|British colony
Sarawak|1900-1938|Raj of Sarawak|Ruled by the Brooke family under British protection
Sarawak|1946-1960|Sarawak|British colony (from 1 July 1946)
Singapore|1946-1946|Singapore|British colony
Singapore|1960-1960|Singapore|Self-governing British colony
Brunei|1900-1975|Brunei|British protectorate
Philippines|1900-1900|Philippines|Under US rule, during the Philippine-American War
Philippines|1914-1920|Philippine Islands|US territory
Philippines|1938-1938|Commonwealth of the Philippines|US commonwealth
Philippines|1946-1946|Commonwealth of the Philippines|US commonwealth (independent on 4 July 1946)
Indonesia|1900-1938|Dutch East Indies|Dutch colony
East Timor|1900-1975|Portuguese Timor|Portuguese colony
New South Wales|1900-1900|New South Wales|British colony (part of Australia from 1 January 1901)
Western Australia|1900-1900|Western Australia|British colony (part of Australia from 1 January 1901)
South Australia|1900-1900|South Australia|British colony (part of Australia from 1 January 1901)
Victoria|1900-1900|Victoria|British colony (part of Australia from 1 January 1901)
Queensland|1900-1900|Queensland|British colony (part of Australia from 1 January 1901)
Tasmania|1900-1900|Tasmania|British colony (part of Australia from 1 January 1901)
Papua|1900-1900|British New Guinea|British colony
Papua|1914-1946|Territory of Papua|Australian territory
New Guinea (German New Guinea) (Kaiser Wilhelmsland)|1900-1914|German New Guinea|German colony
New Guinea (German New Guinea) (Kaiser Wilhelmsland)|1920-1920|New Guinea|Occupied by Australia (former German colony)
New Guinea (German New Guinea) (Kaiser Wilhelmsland)|1938-1946|Territory of New Guinea|League of Nations mandate run by Australia
Papua New Guinea|1960-1975|Territory of Papua and New Guinea|Run by Australia
New Caledonia and Dependencies|1900-1938|New Caledonia|French colony
New Caledonia and Dependencies|1946-1990|New Caledonia|French overseas territory
Solomon Islands|1900-1975|British Solomon Islands|British protectorate
Fiji|1900-1960|Fiji|British colony
New Zealand|1900-1900|New Zealand|British colony
Bosnia|1900-1900|Bosnia|Run by Austria-Hungary; formally Ottoman
Herzegovina|1900-1900|Herzegovina|Run by Austria-Hungary; formally Ottoman
Lagos|1900-1900|Lagos Colony|British colony
Southern Nigeria|1900-1900|Southern Nigeria Protectorate|British protectorate
Northern Nigeria|1900-1900|Northern Nigeria Protectorate|British protectorate
Nigeria|1914-1960|Nigeria|British colony and protectorate
Italian Somaliland|1900-1938|Italian Somaliland|Italian colony
Italian Somaliland|1946-1946|Italian Somaliland|Under British military rule (former Italian colony)
Bokhara|1900-1914|Emirate of Bukhara|Russian protectorate
Bokhara|1920-1920|Emirate of Bukhara|Former Russian protectorate (overthrown in September 1920)
Khiva|1900-1914|Khanate of Khiva|Russian protectorate
Mali|1914-1914|Upper Senegal and Niger|French colony
Mali|1920-1946|French Sudan|French colony
Mali|1960-1960|Mali Federation (French Sudan)|!Independent from 20 June 1960 as the Mali Federation with Senegal
Mauritania|1914-1960|Mauritania|French colony
Niger|1914-1914|Military Territory of Niger|French territory
Niger|1920-1960|Niger|French colony
Nigeria|1975-1990|Nigeria|
Central African Republic|1914-1960|Ubangi-Shari|French colony
Chad|1914-1960|Chad|French colony
Burkina Faso (Upper Volta)|1920-1960|Upper Volta|French colony
Libya|1914-1938|Libya|Italian colony
Libya|1946-1946|Libya|Under British and French military rule (former Italian colony)
Korea|1900-1900|Korean Empire|
Korea|1914-1938|Korea (Chōsen)|Japanese colony
Korea, People's Republic of|1946-1946|North Korea|Soviet occupation zone
Korea, Republic of|1946-1946|South Korea|US occupation zone
French Polynesia|1914-1938|French Oceania|French colony
French Polynesia|1946-1946|French Oceania|French overseas territory
French Polynesia|1960-1990|French Polynesia|French overseas territory
Southern Sakhalin Island|1914-1938|Karafuto (South Sakhalin)|Japanese territory
Haiti|1920-1920|Haiti|Under US occupation (1915-1934)
Danzig|1920-1920|Danzig|Under Allied control (a Free City from November 1920)
Danzig|1938-1938|Free City of Danzig|Under League of Nations protection
Cyprus|1920-1960|Cyprus|British colony
Cameroon|1920-1920|French Cameroons|Occupied by France (former German colony)
Cameroon|1938-1946|French Cameroons|League of Nations mandate run by France
British Cameroons|1920-1920|British Cameroons|Occupied by Britain (former German colony)
British Cameroons|1938-1946|British Cameroons|League of Nations mandate run by Britain
British Cameroons|1960-1960|British Cameroons|UN trust territory run by Britain
Rwanda-Urundi|1920-1920|Ruanda-Urundi|Occupied by Belgium (former German colony)
Rwanda-Urundi|1938-1946|Ruanda-Urundi|League of Nations mandate run by Belgium
Rwanda-Urundi|1960-1960|Ruanda-Urundi|UN trust territory run by Belgium
Togo|1938-1946|French Togoland|League of Nations mandate run by France
British Togoland|1938-1946|British Togoland|League of Nations mandate run by Britain
Iraq|1920-1920|Mesopotamia|Under British occupation (British mandate)
Syria|1920-1920|Arab Kingdom of Syria|Proclaimed in March 1920; overrun by France later in July 1920
Syria|1938-1938|Syria|League of Nations mandate run by France
Lebanon|1920-1920|Lebanon|Under French occupation
Lebanon|1938-1938|Lebanon|League of Nations mandate run by France
Jordan|1920-1920|Transjordan|Under British control (British mandate area)
Jordan|1938-1938|Emirate of Transjordan|League of Nations mandate run by Britain
Palestine|1920-1946|Mandatory Palestine|Run by Britain (League of Nations mandate)
Qatar|1920-1960|Qatar|British protectorate
Aden|1938-1960|Aden Colony|British colony
East Aden Protectorate|1938-1960|East Aden Protectorate|British protectorate
Myanmar (Burma)|1938-1946|Burma|British colony
German Federal Republic|1946-1946|Western Germany|Occupied by the United States, Britain and France
German Democratic Republic|1946-1946|Eastern Germany|Soviet occupation zone
West Irian (Dutch New Guinea)|1960-1960|Netherlands New Guinea|Dutch colony
Gaza|1960-1960|Gaza Strip|Run by Egypt
West Bank|1960-1960|West Bank|Annexed by Jordan in 1950 (not widely recognised)
Comoros|1960-1975|Comoro Islands|French overseas territory
Germany (Prussia)|1900-1914|German Empire|
Germany (Prussia)|1920-1938|Germany|
Italy/Sardinia|1900-1990|Italy|
Rumania|1900-1990|Romania|
Russia (Soviet Union)|1900-1914|Russian Empire|
Russia (Soviet Union)|1920-1920|Soviet Russia|!Fighting a civil war; the Soviet Union was formed in December 1922
Russia (Soviet Union)|1938-1990|Soviet Union|
Turkey (Ottoman Empire)|1900-1914|Ottoman Empire|
Turkey (Ottoman Empire)|1920-1920|Ottoman Empire|!Partly occupied by the Allies after the First World War
Turkey (Ottoman Empire)|1938-1990|Turkey|
Iran (Persia)|1900-1920|Persia|
Iran (Persia)|1938-1990|Iran|
Thailand|1900-1946|Siam|
Thailand|1960-1990|Thailand|
China|1900-1900|China (Qing Empire)|
China|1914-1946|China (Republic of China)|
China|1960-1990|China (People's Republic of China)|
Tibet|1914-1946|Tibet|!Self-ruling and independent in practice; claimed by China
Ethiopia|1938-1938|Ethiopia|!Occupied by Italy since 1936 (until 1941), though still counted as a state in this dataset
Yemen (Arab Republic of Yemen)|1920-1960|Yemen (Mutawakkilite Kingdom)|
Yemen (Arab Republic of Yemen)|1975-1975|North Yemen (Yemen Arab Republic)|
Yemen (Arab Republic of Yemen)|1990-1990|Yemen|!North and South Yemen united on 22 May 1990
Yemen, People's Republic of|1975-1975|South Yemen|
Korea, People's Republic of|1960-1990|North Korea|
Korea, Republic of|1960-1990|South Korea|
Vietnam, Democratic Republic of|1960-1960|North Vietnam|
Vietnam, Democratic Republic of|1975-1975|Vietnam|!North Vietnam took Saigon in April 1975; formal reunification followed in July 1976
Vietnam, Democratic Republic of|1990-1990|Vietnam|
Vietnam, Republic of|1960-1960|South Vietnam|
German Federal Republic|1960-1990|West Germany|
German Democratic Republic|1960-1990|East Germany|
Cambodia (Kampuchea)|1960-1960|Cambodia|
Cambodia (Kampuchea)|1975-1975|Cambodia (Democratic Kampuchea)|!The Khmer Rouge took power in April 1975
Cambodia (Kampuchea)|1990-1990|Cambodia|
Congo, Democratic Republic of (Zaire)|1960-1960|Congo (Léopoldville)|
Congo, Democratic Republic of (Zaire)|1975-1990|Zaire|
Congo|1975-1990|Republic of the Congo|
Myanmar (Burma)|1960-1975|Burma|
Myanmar (Burma)|1990-1990|Myanmar|
Sri Lanka (Ceylon)|1960-1960|Ceylon|
Sri Lanka (Ceylon)|1975-1990|Sri Lanka|
Burkina Faso (Upper Volta)|1975-1975|Upper Volta|
Burkina Faso (Upper Volta)|1990-1990|Burkina Faso|
Benin|1975-1975|Dahomey|
Benin|1990-1990|Benin|
Madagascar (Malagasy)|1960-1975|Malagasy Republic|
Madagascar (Malagasy)|1990-1990|Madagascar|
Swaziland (Eswatini)|1975-1990|Swaziland|
Cote D'Ivoire|1975-1990|Ivory Coast (Côte d'Ivoire)|
Surinam|1990-1990|Suriname|
Gambia|1975-1990|The Gambia|
Transvaal|1900-1900|South African Republic (Transvaal)|!At war with Britain; British troops took Pretoria on 5 June 1900
Orange Free State|1900-1900|Orange Free State|!Annexed by Britain in May 1900, though the Boer War went on until 1902
Malaysia|1960-1960|Federation of Malaya|
Taiwan|1960-1990|Taiwan (Republic of China)|
Tanzania (Tanganyika)|1975-1990|Tanzania|
Zimbabwe (Rhodesia)|1990-1990|Zimbabwe|
Pakistan|1960-1960|Pakistan|!Included East Pakistan, which became Bangladesh in 1971
Indonesia|1946-1946|Indonesia|!Declared independence in August 1945 and fought the Netherlands until 1949
United States of America|1900-1990|United States|
Newfoundland|1900-1900|Newfoundland|Self-governing British colony
Iceland|1900-1914|Iceland|Dependency of Denmark (home rule from 1904)
Kenya|1920-1920|East Africa Protectorate|British protectorate (it became the Colony of Kenya on 23 July 1920)
Mali|1960-1960|Mali Federation (French Sudan)|!Joined with Senegal in the Mali Federation, independent from France since 20 June 1960
Senegal|1960-1960|Senegal|!Joined with French Sudan in the Mali Federation, independent from France since 20 June 1960
Zimbabwe (Rhodesia)|1975-1975|Rhodesia|Declared independence from Britain in 1965 but was recognised by no country; Britain still counted it as a colony
Benin|1960-1960|Dahomey|Self-governing republic in the French Community (independent on 1 August 1960)
Niger|1960-1960|Niger|Self-governing republic in the French Community (independent on 3 August 1960)
Burkina Faso (Upper Volta)|1960-1960|Upper Volta|Self-governing republic in the French Community (independent on 5 August 1960)
Cote D'Ivoire|1960-1960|Ivory Coast|Self-governing republic in the French Community (independent on 7 August 1960)
Chad|1960-1960|Chad|Self-governing republic in the French Community (independent on 11 August 1960)
Central African Republic|1960-1960|Central African Republic|Self-governing republic in the French Community (independent on 13 August 1960)
Congo|1960-1960|Republic of the Congo|Self-governing republic in the French Community (independent on 15 August 1960)
Gabon|1960-1960|Gabon|Self-governing republic in the French Community (independent on 17 August 1960)
Mauritania|1960-1960|Mauritania|Self-governing republic in the French Community (independent on 28 November 1960)
Nigeria|1960-1960|Nigeria|British colony and protectorate (independent on 1 October 1960)
Cyprus|1960-1960|Cyprus|British colony (independent on 16 August 1960)
Algeria|1960-1960|Algeria|Ruled by France as part of France, during the war of independence (1954-1962)
Comoros|1975-1975|Comoro Islands|French overseas territory (declared independence on 6 July 1975)
Surinam|1975-1975|Suriname|Self-governing part of the Kingdom of the Netherlands (independent on 25 November 1975)
Papua New Guinea|1975-1975|Papua New Guinea|Self-governing territory run by Australia (independent on 16 September 1975)
Austria|1946-1946|Austria|!Occupied by the United States, the Soviet Union, Britain and France (1945-1955)
Japan|1946-1946|Japan|!Under Allied occupation, led by the United States (1945-1952)
Canada|1900-1938|Canada|!A self-governing dominion of the British Empire
Australia|1914-1938|Australia|!A self-governing dominion of the British Empire
New Zealand|1914-1938|New Zealand|!A self-governing dominion of the British Empire
South Africa|1914-1938|Union of South Africa|!A self-governing dominion of the British Empire
South Africa|1946-1960|Union of South Africa|
Sweden|1900-1900|Sweden-Norway|!Sweden and Norway shared a king until 1905
Bulgaria|1900-1900|Principality of Bulgaria|!Self-governing, but formally under Ottoman rule until it declared full independence in 1908
Oman|1900-1960|Muscat and Oman|
Ireland|1938-1990|Ireland|
Morocco|1990-1990|Morocco|!Includes Western Sahara, which Morocco has controlled since 1975-79; the UN counts Western Sahara as a territory still to be decolonised
Zimbabwe (Rhodesia)|1975-1975|Rhodesia|?Declared independence from Britain in 1965 under a white-minority government, but no country recognised it; Britain still counted it as a colony
Cyprus|1975-1990|Cyprus|!Divided since 1974: the north is run by Turkish Cypriots, recognised only by Turkey
Tanzania (Tanganyika)|1946-1946|Tanganyika|Run by Britain under a former League of Nations mandate (a UN trust territory from December 1946)
British Cameroons|1946-1946|British Cameroons|Run by Britain under a former League of Nations mandate (a UN trust territory from December 1946)
Cameroon|1946-1946|French Cameroons|Run by France under a former League of Nations mandate (a UN trust territory from December 1946)
Togo|1946-1946|French Togoland|Run by France under a former League of Nations mandate (a UN trust territory from December 1946)
British Togoland|1946-1946|British Togoland|Run by Britain under a former League of Nations mandate (a UN trust territory from December 1946)
Rwanda-Urundi|1946-1946|Ruanda-Urundi|Run by Belgium under a former League of Nations mandate (a UN trust territory from December 1946)
New Guinea (German New Guinea) (Kaiser Wilhelmsland)|1946-1946|Territory of New Guinea|Run by Australia under a former League of Nations mandate (a UN trust territory from December 1946)
Namibia|1946-1946|South West Africa|Run by South Africa under a former League of Nations mandate; South Africa refused to place it under UN trusteeship
Indonesia|1990-1990|Indonesia|!Includes East Timor, occupied since December 1975; the UN never recognised the annexation, and East Timor became independent in 2002
`;

// Capitals that CShapes gives with the wrong date or spelling.
export const capitalFix = {
  'Nigeria|1975': 'Lagos', 'Nigeria|1990': 'Lagos',
  'Tanzania (Tanganyika)|1975': 'Dar es Salaam (Dodoma designated in 1973)', 'Tanzania (Tanganyika)|1990': 'Dar es Salaam (Dodoma designated in 1973)',
};
export const capitalSpell = { Bukarest: 'Bucharest', Tirane: 'Tirana', Masqat: 'Muscat', 'Ulan Bator': 'Ulaanbaatar', 'San Jose': 'San José', Bogota: 'Bogotá', Asuncion: 'Asunción', Yaounde: 'Yaoundé', Lome: 'Lomé', Male: 'Malé', Durres: 'Durrës', Brasilia: 'Brasília' };

// Extra accepted answers for historical names. Only other names for the same entity:
// a colony's modern country name is not accepted, the game says "right place" and asks for the name then.
export const histAliases = {
  'Soviet Union': ['ussr', 'soviet russia', 'russia', 'cccp'],
  'Soviet Russia': ['russia', 'rsfsr', 'soviet union', 'ussr'],
  'Russian Empire': ['russia', 'imperial russia'],
  'Ottoman Empire': ['ottomans', 'turkey', 'turkish empire'],
  'German Empire': ['germany', 'imperial germany', 'second reich'],
  'Austria-Hungary': ['austro hungarian empire', 'austria hungary', 'dual monarchy'],
  Persia: ['iran'], Siam: ['thailand'],
  'British India': ['india', 'raj', 'british raj', 'indian empire'],
  'Dutch East Indies': ['netherlands indies', 'netherlands east indies'],
  'West Germany': ['federal republic of germany', 'frg', 'brd'],
  'East Germany': ['german democratic republic', 'gdr', 'ddr'],
  'Western Germany': ['west germany', 'germany', 'allied occupied germany'], 'Eastern Germany': ['east germany', 'soviet zone', 'germany'],
  Zaire: ['dr congo', 'drc', 'congo kinshasa', 'congo'],
  'Congo (Léopoldville)': ['congo', 'congo leopoldville', 'dr congo', 'drc'],
  'Republic of the Congo': ['congo brazzaville', 'congo'],
  'French Congo (Middle Congo)': ['french congo', 'middle congo', 'congo'],
  Burma: ['myanmar'], Myanmar: ['burma'], Ceylon: ['sri lanka'], 'Sri Lanka': ['ceylon'],
  'Malagasy Republic': ['madagascar'],
  Dahomey: ['benin'], 'Upper Volta': ['burkina faso'], 'Ubangi-Shari': ['oubangui chari'],
  'Bechuanaland Protectorate': ['bechuanaland'], 'Spanish West Africa (Río de Oro)': ['rio de oro', 'spanish west africa'],
  'Mandatory Palestine': ['palestine', 'british mandate of palestine', 'mandate palestine'],
  'Ruanda-Urundi': ['rwanda urundi'],
  'Korea (Chōsen)': ['korea', 'chosen', 'joseon'], 'Korean Empire': ['korea'],
  'Taiwan (Formosa)': ['taiwan', 'formosa'],
  'Federation of Malaya': ['malaya'], 'Malayan Union': ['malaya'],
  'Transjordan': ['jordan', 'trans jordan'], 'Emirate of Transjordan': ['transjordan', 'jordan'],
  'Arab Kingdom of Syria': ['syria', 'kingdom of syria'],
  'Annam, Tonkin and Cochinchina': ['french indochina', 'indochina', 'annam', 'tonkin', 'cochinchina'],
  'Netherlands New Guinea': ['dutch new guinea', 'west irian'],
  'Mali Federation (French Sudan)': ['mali', 'french sudan', 'mali federation'],
  'Ivory Coast': ['cote divoire'], 'Ivory Coast (Côte d\'Ivoire)': ['ivory coast', 'cote divoire'],
  'French Guinea': ['guinea'],
  'China (Qing Empire)': ['china', 'qing', 'qing china', 'qing dynasty', 'qing empire'],
  'China (Republic of China)': ['china', 'republic of china', 'roc'],
  'China (People\'s Republic of China)': ['china', 'prc', 'peoples republic of china'],
  'Taiwan (Republic of China)': ['taiwan', 'republic of china', 'roc'],
  'North Yemen (Yemen Arab Republic)': ['north yemen', 'yemen arab republic', 'yemen'],
  'South Yemen': ['peoples democratic republic of yemen', 'yemen'],
  'Yemen (Mutawakkilite Kingdom)': ['yemen'],
  'South African Republic (Transvaal)': ['transvaal', 'south african republic'],
  'Union of South Africa': ['south africa'],
  'East Africa Protectorate': ['british east africa'],
  'Uganda Protectorate': ['uganda'], 'Sultanate of Zanzibar': ['zanzibar'],
  'Dominion of Newfoundland': ['newfoundland'],
  'Emirate of Afghanistan': ['afghanistan'], 'Egypt (Khedivate)': ['egypt', 'khedivate of egypt'], 'Sultanate of Egypt': ['egypt'],
  'Kingdom of Iceland': ['iceland'], 'Free City of Danzig': ['danzig', 'gdansk'], Danzig: ['gdansk'],
  'Karafuto (South Sakhalin)': ['karafuto', 'south sakhalin', 'sakhalin'],
  'Cambodia (Democratic Kampuchea)': ['cambodia', 'kampuchea', 'democratic kampuchea'],
  'Suriname (Dutch Guiana)': ['suriname', 'surinam', 'dutch guiana'],
  'South West Africa (Namibia)': ['south west africa', 'namibia'], 'German South West Africa': ['south west africa'],
  'Territory of Papua and New Guinea': ['papua new guinea', 'papua and new guinea'],
  'British Solomon Islands': ['solomon islands'],
  'Philippine Islands': ['philippines'], 'Commonwealth of the Philippines': ['philippines'],
  'Maldive Islands': ['maldives'], 'Comoro Islands': ['comoros'],
  'Sweden-Norway': ['sweden', 'sweden and norway', 'united kingdoms of sweden and norway'],
  'Principality of Bulgaria': ['bulgaria'], 'Muscat and Oman': ['oman', 'muscat'],
  'Territory of Alaska': ['alaska'], 'District of Alaska': ['alaska'], 'Territory of Hawaii': ['hawaii'],
  'Emirate of Bukhara': ['bukhara', 'bokhara'], 'Khanate of Khiva': ['khiva'],
  'Raj of Sarawak': ['sarawak'], 'British North Borneo': ['north borneo'],
  'Annam': [], 'Territory of Papua': ['papua'], 'Territory of New Guinea': ['new guinea'],
  'United States': ['usa', 'us', 'united states of america', 'america'],
  'Soviet Union ': [],
};

// Capitals at the time, where CShapes gives today's capital or none. 'CShapes name|from-to|capital' (later lines win; empty = no single capital).
export const capitals = `
Alaska|1900-1900|Sitka
Alaska|1914-1946|Juneau
Spanish Guinea|1900-1960|Santa Isabel (today Malabo)
Equatorial Guinea|1900-1960|Santa Isabel (today Malabo)
Gambia|1900-1960|Bathurst (today Banjul)
Guinea-Bissau|1900-1938|Bolama
Guinea-Bissau|1946-1960|Bissau
French West Africa|1900-1900|Saint-Louis
Senegal|1900-1946|Saint-Louis
Mauritania|1914-1946|Saint-Louis (in Senegal)
Kamerun|1900-1914|
Cameroon|1920-1920|
Congo, Democratic Republic of (Zaire)|1900-1920|Boma
Congo, Democratic Republic of (Zaire)|1938-1946|Léopoldville (today Kinshasa)
Uganda|1900-1960|Entebbe
Kenya|1900-1900|Mombasa
Kenya|1914-1960|Nairobi
Tanzania (Tanganyika)|1900-1960|Dar es Salaam
British Somaliland (Somaliland Republic)|1900-1938|Berbera
British Somaliland (Somaliland Republic)|1946-1946|Hargeisa
Mozambique|1900-1960|Lourenço Marques (today Maputo)
Mozambique|1975-1975|Lourenço Marques (renamed Maputo in 1976)
Zimbabwe (Rhodesia)|1900-1975|Salisbury (today Harare)
Federation of Rhodesia and Nyasaland|1960-1960|Salisbury (today Harare)
Malawi|1900-1946|Zomba
Zambia|1914-1920|Livingstone
Zambia|1938-1946|Lusaka
Northeastern Rhodesia|1900-1900|Fort Jameson (today Chipata)
Northwestern Rhodesia|1900-1900|Kalomo
Cape Colony|1900-1900|Cape Town
Natal|1900-1900|Pietermaritzburg
Botswana|1900-1960|Mafeking (outside the territory, in South Africa)
Swaziland (Eswatini)|1900-1900|
Madagascar (Malagasy)|1900-1946|Antananarivo (Tananarive)
Niger|1914-1920|Zinder
Niger|1938-1960|Niamey
Chad|1914-1960|Fort-Lamy (today N'Djamena)
Chad|1975-1975|N'Djamena
Nigeria|1914-1960|Lagos
Southern Nigeria|1900-1900|Old Calabar
Northern Nigeria|1900-1900|
Lagos|1900-1900|Lagos
United Arab Emirates|1900-1960|
Unfederated Malay States|1900-1938|
India|1900-1900|Calcutta (today Kolkata)
India|1914-1920|Delhi
India|1938-1946|New Delhi
Bhutan|1900-1946|Punakha
Vietnam (Annam/Cochin China/Tonkin)|1900-1900|Saigon (French Indochina); Huế (royal court)
Vietnam (Annam/Cochin China/Tonkin)|1914-1938|Hanoi (French Indochina); Huế (royal court)
Vietnam (Annam/Cochin China/Tonkin)|1946-1946|Hanoi
Indonesia|1900-1938|Batavia (today Jakarta)
Indonesia|1946-1946|Yogyakarta (the Republic's capital during the war of independence)
Brunei|1900-1960|Brunei Town (today Bandar Seri Begawan)
Sabah (North Borneo)|1960-1960|Jesselton (today Kota Kinabalu)
New Guinea (German New Guinea) (Kaiser Wilhelmsland)|1900-1900|Herbertshöhe (today Kokopo)
Bosnia|1900-1900|Sarajevo
Herzegovina|1900-1900|Mostar
Myanmar (Burma)|1938-1990|Rangoon (today Yangon)
Rwanda-Urundi|1920-1960|Usumbura (today Bujumbura)
British Togoland|1938-1946|
Cameroon|1938-1946|Yaoundé
Iraq|1920-1920|Baghdad
Syria|1920-1938|Damascus
Lebanon|1920-1938|Beirut
East Aden Protectorate|1938-1960|Mukalla
Inini|1938-1938|
German Federal Republic|1946-1946|
German Democratic Republic|1946-1946|
West Irian (Dutch New Guinea)|1960-1960|Hollandia (today Jayapura)
West Bank|1960-1960|
Comoros|1960-1960|Dzaoudzi
Comoros|1975-1975|Moroni
Spanish Sahara|1960-1975|El Aaiún (Laayoune)
Morocco|1900-1900|Fez
Bolivia|1900-1990|Sucre (official) and La Paz (seat of government)
China|1938-1938|Chongqing (wartime capital; Nanjing fell to Japan in December 1937)
China|1946-1946|Nanjing
Lithuania|1920-1920|Kaunas (temporary capital)
Libya|1960-1960|Tripoli and Benghazi (joint capitals)
Israel|1960-1990|Jerusalem (proclaimed capital; most countries kept their embassies in Tel Aviv)
Korea|1914-1938|Seoul (Keijō)
Taiwan|1900-1938|Taipei (Taihoku)
Belize|1960-1960|Belize City
Palestine|1920-1946|Jerusalem
Myanmar (Burma)|1990-1990|Yangon (Rangoon)
Sri Lanka (Ceylon)|1990-1990|Sri Jayawardenepura Kotte (official); Colombo
`;

// Older eras: the maps also show hundreds of peoples and nations, so the quiz uses these major states.
export const quizLists = {
  // 1815 and 1880 use historical-basemaps names; the older eras use Cliopatria names (plus a few hbStates)
  1880: 'Russian Empire; Manchu Empire; Canada; United States of America; British Raj; Ottoman Empire; Egypt; Argentina; Mexico; Persia; Netherlands Indies; Colombia; Bolivia; Venezuela; Sokoto Caliphate; Peru; Rattanakosin Kingdom; Sweden–Norway; Afghanistan; Spain; Austria Hungary; Chile; Cape Colony; France; Germany; Ecuador; Algeria (FR); Morocco; Imperial Japan; Madagascar; Mozambique; United Kingdom of Great Britain and Ireland; Kanem-Bornu; Transvaal; Italy; Sultanate of Zanzibar; Ethiopia; Paraguay; Wadai Empire; Korea; French Indochina; Romania; Bulgaria; Uruguay; Nepal; Orange Free State; Greece; Oman; Guatemala; Portugal; Angola (Portugal); Natal; Serbia; Asante; Liberia; Wassoulou Empire; Switzerland; Denmark; Dahomey; Netherlands; Belgium; Zululand; Montenegro; Kingdom of Hawaii; Haiti; Ceylon; Basutoland; Buganda; Bunyoro; Benin',
  1815: 'Russian Empire; Manchu Empire; Viceroyalty of Brazil; United States; Viceroyalty of New Spain; Viceroyalty of Peru; Viceroyalty of New Granada; Maratha Confederacy; Ottoman Empire; Persia; United Provinces of the Río de la Plata; British East India Company; Fulani Empire; Rattanakosin Kingdom; Sweden–Norway; Egypt; Afghanistan; Spain; Austrian Empire; France; Burma; Morocco; Algiers; Paraguay; Japan; Annam; United Kingdom of Great Britain and Ireland; Prussia; Korea; Ethiopia; Asante; Nepal; Dutch East Indies; Kanem-Bornu; Buganda; Tunis; Portugal; Kingdom of the Two Sicilies; Oman; Cape Colony; Bavaria; Kingdom of Sardinia; Oyo; Ceylon; Papal States; Switzerland; Hanover; Haiti; Tuscany; Saxony; Württemberg; Kingdom of Hawaii; Tripolitania; Bhutan',
  1715: 'Tsardom of Russia; Qing Dynasty; Spanish Empire; Mughal Empire; Ottoman Empire; Kazakh Khanate; Dzungar Khanate; Safavid Dynasty; Tibet; Portuguese Empire; Swedish Empire; Polish-Lithuanian Commonwealth; Habsburg Monarchy; Toungoo Dynasty; Funj Sultanate; Ethiopian Empire; Denmark-Norway; Kingdom of France; Kingdom of Spain; Ayutthaya Kingdom; Sharifian Empire; Khanate of Bukhara; Kingdom of Great Britain; Bornu Empire; Tokugawa Shogunate; Joseon; Regency of Algiers; Kingdom of Prussia; Khanate of Khiva; Kingdom of Portugal; Dutch Republic; Republic of Venice; Papal States; Swiss Confederation; Oyo Empire; Ashanti Empire; Crimean Khanate; Sultanate of Darfur; Wadai Empire; New France; Kingdom of Mysore; Beylik of Tunis; Rupert\'s Land; Louisiana; Kingdom of Bhutan; Cambodia; Rozvi Empire; Mosquito Kingdom',
  1600: 'Spanish Empire; Tsardom of Russia; Ottoman Empire; Ming Dynasty; Mughal Empire; Safavid Dynasty; Polish-Lithuanian Commonwealth; Kingdom of Sweden; Denmark-Norway; Saadi Sultanate; Ethiopian Empire; Kingdom of France; Ayutthaya Kingdom; Toungoo Dynasty; Lan Xang; Habsburg Monarchy; Bornu Empire; Khanate of Bukhara; Kazakh Khanate; Joseon; Kingdom of England; Kingdom of Kongo; Kingdom of Scotland; Sultanate of Aceh; Crimean Khanate; Republic of Venice; Papal States; Swiss Confederation; Dutch Republic; Funj Sultanate; Tibet; Sultanate of Johor; Khanate of Khiva; Golconda Sultanate; Bijapur Sultanate; Mataram Sultanate; Mutapa Empire; Kingdom of Benin; Oyo Empire; Hausa kingdoms; Iberian Union; Songhai Empire',
  1492: 'Ming Dynasty; Grand Principality of Moscow; Timurid Empire; Aq Qoyunlu; Mamluk Sultanate; Ottoman Empire; Kalmar Union; Songhai Empire; Golden Horde; Inca Empire; Vijayanagara Empire; Ayutthaya Kingdom; Ethiopian Empire; Crown of Castile; Kingdom of France; Mali Empire; Kingdom of Hungary; Sultanate of Bengal; Joseon; Hafsid Dynasty; Lê Dynasty; Kingdom of England; Aztec Triple Alliance; Crown of Aragon; Crimean Khanate; Kingdom of Kongo; Kingdom of Portugal; Kingdom of Scotland; Majapahit; Republic of Venice; Papal States; Teutonic Order; Swiss Confederation; Khanate of Kazan; Lodi Dynasty; Bornu Empire; Sultanate of Malacca; Kazakh Khanate; Khanate of Sibir; Tibet; Cambodia; Lan Xang; Adal Sultanate; Kingdom of Naples; Mutapa Empire; Kingdom of Benin; Wattasid Dynasty; House of Jagiellon',
  1279: 'Mongol Empire; Mamluk Sultanate; Delhi Sultanate (Mamluk dynasty); Mali Empire; Khmer Empire; Srivijaya; Pagan Kingdom; Old Kingdom of Norway; Marinid Sultanate; Crown of Castile; Kingdom of Hungary; Kamakura Shogunate; Sukhothai Kingdom; Byzantine Empire; Hafsid Dynasty; Kingdom of England; Ethiopian Empire; Kingdom of France; Kingdom of Sweden; Đại Việt; Chámpa; Teutonic Order; Kingdom of Denmark; Second Bulgarian Empire; Crown of Aragon; Kingdom of Portugal; Grand Duchy of Lithuania; Kingdom of Alba; Kingdom of Bohemia; Kingdom of Serbia; Emirate of Granada; Republic of Venice; Papal States; Empire of Trebizond; Kingdom of Navarre; Kingdom of Sicily; Pandya Empire; Empire of Kanem; Great Zimbabwe; Kingdom of Jerusalem; Kingdom of Cyprus; Rasulid Dynasty',
  1000: 'Northern Song; Ghaznavid Empire; Fatimid Caliphate; Liao Dynasty; Kievan Rus\'; Buyid Dynasty; Kara-Khanids; Byzantine Empire; Western Chalukya Empire; Holy Roman Empire; Caliphate of Córdoba; Srivijaya; Khmer Empire; Kingdom of Dali; Old Kingdom of Norway; First Bulgarian Empire; Kingdom of Hungary; Pala Empire; Kingdom of Poland; Heian Japan; Chola Empire; Makuria; Ghana Empire; Goryeo; Đại Việt; Kingdom of León; Kingdom of England; Chámpa; Western Xia; Icelandic Commonwealth; Kingdom of Sweden; Kingdom of Croatia; Kingdom of Denmark; Kingdom of France; Kingdom of Alba; Pagan Kingdom; Volga Bulgaria; Kanem Empire; Tiwanaku; Republic of Venice; Papal States; Duchy of Bohemia; Zagwe Dynasty',
  500: 'Rouran Khaganate; Hephthalites; Southern Qi; Sasanian Empire; Eastern Roman Empire; Northern Wei; Gupta Empire; Visigothic Kingdom; Ostrogothic Kingdom; Vandal Kingdom; Goguryeo; Baekje; Silla; Himyarite Kingdom; Kingdom of Axum; Funan; Vakataka Kingdom; Kingdom of the Franks; Burgundian Kingdom; Teotihuacan; Yamato; Kingdom of the Suebi; Lakhmid Kingdom; Tuyuhun; Chámpa; Anurādhapura',
  bc1: 'Han Dynasty; Roman Empire; Parthian Empire; Xiongnu; Indo-Scythians; Satavahana Dynasty; Yuezhi; Kingdom of Kush; Himyarite Kingdom; Kingdom of Armenia; Mauretania; Goguryeo; Nabataeans; Judea; Kingdom of Pontus; Anurādhapura; Dacia; Teotihuacan; Thracian Kingdom; Wusun; Indo-Greeks',
  bc323: 'Macedonian Empire; Nanda Empire; Chu; Qin; Qi; Zhao; Wei; Yan; Han; Carthage; Kingdom of Kush; Scythia; Kingdom of Armenia; Roman Republic; Etruscans; Sabaeans; Greek City-States; Yuezhi; Cimmerian Bosporus; Hadhramaut',
};

// Corrections for the older eras (all checked against standard references, December 2026).
//   drop / rename / notes / aliases: Cliopatria polities
//   hbStates: states Cliopatria lacks, taken from historical-basemaps  { hbName: { name, note, ruler } }
//   hbDrop: historical-basemaps outlines left out (duplicates of Cliopatria states, wrong date, or too vague)
//   hbRename / peopleNotes: historical-basemaps peoples
const AINU = 'Ancestors of the Ainu';
const AINU_NOTE = 'The ancestors of the Ainu people. Ainu culture as it is known today took shape around the 1200s.';
const SWAHILI = { name: 'Swahili city-states', note: 'Trading towns along the East African coast, such as Kilwa and Mombasa, each with its own ruler.' };
export const oldFix = {
  1880: {
    hbPeople: ['Shona', 'Mapuche', 'Mayas', 'Nguni', 'Polynesians', 'Māori', 'Papua New Guinea', 'Taiwan', 'Arabia', 'Ovimbundu'],
    hbDrop: ['Philippines'],
    hbRename: { Taiwan: 'Taiwanese Indigenous peoples', Arabia: 'Arab tribes', 'Papua New Guinea': 'Papuan peoples', Mayas: 'Maya peoples' },
  },
  1815: {
    hbPeople: ['Papuans', 'Somalia', 'Maori', 'Mapuche', 'Xhosa', 'Sotho', 'Mayas', 'Polynesians', 'Turan'],
    hbDrop: ['Philippines', 'Guanches', 'Kuril Islands'],
    hbRename: { Maori: 'Māori', Papuans: 'Papuan peoples', Turan: 'Turkmen tribes', Mayas: 'Maya peoples' },
  },
  1715: {
    rename: { 'English Colonial Empire': 'British colonies' },
    aliases: { 'Qing Dynasty': ['Qing', 'Qing China', 'Manchu Empire'], 'Swedish Empire': ['Sweden'], 'Sharifian Empire': ['Morocco', 'Sultanate of Morocco'], 'Kingdom of Great Britain': ['Great Britain', 'Britain'], 'Toungoo Dynasty': ['Taungoo'], 'Tokugawa Shogunate': ['Tokugawa Japan', 'Edo Japan'], 'Tsardom of Russia': ['Muscovy', 'Tsardom of Muscovy'], 'Safavid Dynasty': ['Safavid Empire', 'Safavids', 'Persia'], 'Polish-Lithuanian Commonwealth': ['Poland-Lithuania', 'Polish–Lithuanian Commonwealth'], 'Ashanti Empire': ['Asante', 'Asante Empire'], 'Habsburg Monarchy': ['Habsburg Empire'], 'Dutch Republic': ['United Provinces'], 'Ethiopian Empire': ['Ethiopia', 'Abyssinia'], 'Regency of Algiers': ['Algiers'], 'Beylik of Tunis': ['Tunis'], 'Dzungar Khanate': ['Dzungars', 'Zunghar Khanate'] },
    hbStates: { 'Hausa States': { name: 'Hausa kingdoms', note: 'A group of independent city-kingdoms such as Kano, Katsina and Zazzau.' }, 'Merina Kingdom': {}, 'Mossi States': { name: 'Mossi kingdoms' }, Luba: { name: 'Luba Kingdom' }, Rozwi: { name: 'Rozvi Empire' }, Arma: { name: 'Pashalik of Timbuktu', note: 'Ruled by the Arma, descendants of the Moroccan soldiers who conquered Songhai in 1591.' }, Air: { name: 'Sultanate of Aïr' }, 'Mosquito Coast': { name: 'Mosquito Kingdom', note: 'A Miskito kingdom on the Caribbean coast, allied with and protected by Britain.' }, 'South Carolina': { name: 'Province of South Carolina', ruler: 'Great Britain' }, "Rupert's Land": { name: "Rupert's Land", ruler: "the Hudson's Bay Company (Great Britain)" }, Louisiana: { name: 'Louisiana', ruler: 'France' }, 'Guyana (Netherlands)': { name: 'Dutch Guiana colonies', ruler: 'the Netherlands' }, Montserrat: { ruler: 'Great Britain' }, 'Saint Kitts and Nevis (UK)': { name: 'Saint Kitts and Nevis', ruler: 'Great Britain and France' }, 'Tuʻi Tonga Empire': {} },
    hbDrop: ['Madagascar', 'Dutch East Indies', 'Cyrenaica', 'Cape Colony', 'Delagoa Bay', 'Senegal', 'Portuguese Guinea', 'Songhai', 'Lunda', 'Portuguese East Africa', 'Zanzibar', 'Oyo', 'Segu', 'Asante', 'Kali', 'Mali', 'Tekrur', 'Dominica', 'Saint Vincent and the Grenadines', 'Saint Barthelemy', 'Turks and Caicos Islands', 'Netherlands', 'Erie'],
    hbRename: { 'Papua New Guinea': 'Papuan peoples', Winebago: 'Ho-Chunk (Winnebago)', Navaho: 'Navajo', Serano: 'Serrano', Kawahsu: 'Kawaiisu', Suspiaq: 'Sugpiaq', Maori: 'Māori', Menomini: 'Menominee', Chtimacha: 'Chitimacha', Papago: "Tohono O'odham (Papago)", Luiseno: 'Luiseño', 'Montagnais Innu': 'Innu (Montagnais)', 'Naskapi Innu': 'Innu (Naskapi)' },
  },
  1600: {
    aliases: { 'Ming Dynasty': ['Ming', 'Ming China', 'Ming Empire'], 'Tsardom of Russia': ['Muscovy', 'Tsardom of Muscovy'], 'Safavid Dynasty': ['Safavid Empire', 'Safavids', 'Persia'], 'Polish-Lithuanian Commonwealth': ['Poland-Lithuania', 'Polish–Lithuanian Commonwealth'], 'Saadi Sultanate': ['Saadians', 'Saadian Morocco'], 'Toungoo Dynasty': ['Taungoo'], 'Habsburg Monarchy': ['Habsburg Empire'], 'Dutch Republic': ['United Provinces'], 'Ethiopian Empire': ['Ethiopia', 'Abyssinia'], 'Iberian Union': ['Spain and Portugal'], 'Tokugawa Shogunate': ['Tokugawa Japan'] },
    notes: { 'Iberian Union': 'From 1580 to 1640 the kings of Spain were also kings of Portugal.', 'Warring States Japan': 'The Battle of Sekigahara in October 1600 made Tokugawa Ieyasu master of Japan; he became shogun in 1603.' },
    hbStates: { 'Hausa States': { name: 'Hausa kingdoms', note: 'A group of independent city-kingdoms such as Kano, Katsina and Zazzau.' }, 'Merina Kingdom': {}, 'Mossi States': { name: 'Mossi kingdoms' }, Luba: { name: 'Luba Kingdom' }, Benin: { name: 'Kingdom of Benin', wiki: 'Kingdom_of_Benin' }, Oyo: { name: 'Oyo Empire' }, Mwenemutapa: { name: 'Mutapa Empire' }, Bagirmi: { name: 'Sultanate of Bagirmi' }, Mahra: { name: 'Mahra Sultanate' }, 'Islamic city-states': SWAHILI, 'Tuʻi Tonga Empire': {} },
    hbDrop: ['Madagascar', 'Malaysian Islamic states', 'Wadai', 'Darfur', 'Lunda', 'Oman', 'Hadramaut', 'Gharra', 'Senegal', 'Songhai', 'Kanem-Bornu', 'Adal', 'Orissa'],
    hbRename: { Maoris: 'Māori', Akan: 'Akan peoples' },
  },
  1492: {
    rename: { 'Livonian Conference': 'Livonian Confederation' },
    aliases: { 'Ming Dynasty': ['Ming', 'Ming China', 'Ming Empire'], 'Grand Principality of Moscow': ['Muscovy', 'Grand Duchy of Moscow', 'Moscow'], 'Timurid Empire': ['Timurids'], 'Aq Qoyunlu': ['White Sheep Turkomans', 'Ak Koyunlu'], 'Aztec Triple Alliance': ['Aztec Empire', 'Aztecs', 'Triple Alliance', 'Mexica'], 'Lê Dynasty': ['Đại Việt', 'Dai Viet'], 'Lodi Dynasty': ['Delhi Sultanate'], 'Crown of Castile': ['Castile', 'Castille'], 'Crown of Aragon': ['Aragon'], 'Sultanate of Malacca': ['Malacca', 'Melaka'], 'Golden Horde': ['Great Horde'], 'Inca Empire': ['Incas', 'Tawantinsuyu'], 'House of Jagiellon': ['Poland-Lithuania', 'Jagiellonian Poland-Lithuania'], 'Ethiopian Empire': ['Ethiopia', 'Abyssinia'], 'Mamluk Sultanate': ['Mamluks', 'Mameluke Sultanate'] },
    notes: { 'Golden Horde': 'By 1492 the old Golden Horde had broken up; this remnant is often called the Great Horde.', 'House of Jagiellon': 'Poland and Lithuania, ruled by kings and grand dukes of the Jagiellonian family.' },
    hbStates: { 'Mossi States': { name: 'Mossi kingdoms' }, 'Islamic city-states': SWAHILI, Mwenemutapa: { name: 'Mutapa Empire' }, Benin: { name: 'Kingdom of Benin', wiki: 'Kingdom_of_Benin' }, Oyo: { name: 'Oyo Empire' }, 'Hausa States': { name: 'Hausa kingdoms', note: 'A group of independent city-kingdoms such as Kano, Katsina and Zazzau.' }, Gujarat: { name: 'Gujarat Sultanate' }, Orissa: { name: 'Gajapati Kingdom', wiki: 'Eastern_Ganga_dynasty' }, Rajastan: { name: 'Rajput kingdoms', note: 'Mewar, Marwar and other kingdoms ruled by Rajput clans.' }, 'Tuʻi Tonga Empire': {} },
    hbDrop: ['Philippines', 'Madagascar', 'Merina Kingdom', 'Aceh', 'Malaysian Islamic states', 'Funj', 'Ndongo', 'Hadramaut', 'Muscat', 'Arakan', 'Gondwana', 'Nepal', 'Punjab', 'Berar', 'Ungazigmit (Chaplino) Yupik', 'Nyvukagmit (Naukan)', 'Siginygmit (Sireniki) Yupik', 'Samish', 'Otoe-Missouria (Oklahoma)', 'Wyandot (Anderdon)', 'Peoria (Oklahoma)', 'Cuicuilco', 'Seminole Tribe of Florida (Tampa Reservation)', 'Seminole Tribe of Florida (Hollywood Reservation)', 'Seminole Tribe of Florida (Immokalee Reservation)'],
    hbRename: { 'Papua New Guinea': 'Papuan peoples', Maori: 'Māori', Akan: 'Akan peoples', Arabs: 'Arab tribes', Ainus: 'Ainu', Taiwan: 'Taiwanese Indigenous peoples' },
  },
  1279: {
    rename: { 'Mamluk Dynasty': 'Delhi Sultanate (Mamluk dynasty)' },
    notes: { 'Mongol Empire': 'By 1279 the empire had split into four khanates: the Yuan dynasty in China, the Golden Horde, the Ilkhanate and the Chagatai Khanate. All still recognised Kublai Khan as Great Khan, at least in name.' },
    aliases: { 'Mongol Empire': ['Mongols', 'Yuan dynasty', 'Great Khanate'], 'Kingdom of Alba': ['Scotland', 'Kingdom of Scotland'], 'Old Kingdom of Norway': ['Norway', 'Kingdom of Norway'], 'Crown of Castile': ['Castile', 'Castille'], 'Crown of Aragon': ['Aragon'], 'Kamakura Shogunate': ['Kamakura Japan'], 'Marinid Sultanate': ['Marinids', 'Merinids'], 'Ethiopian Empire': ['Ethiopia', 'Abyssinia'], 'Empire of Kanem': ['Kanem Empire'], 'Mamluk Sultanate': ['Mamluks', 'Mameluke Sultanate'], 'Byzantine Empire': ['Byzantium', 'Eastern Roman Empire'] },
    hbStates: { Shoa: { name: 'Sultanate of Showa' }, Benin: { name: 'Kingdom of Benin', wiki: 'Kingdom_of_Benin' }, 'Aymara kingdoms': { note: 'Several kingdoms of Aymara-speaking peoples around Lake Titicaca, later conquered by the Inca.' }, 'Great Zimbabwe': { note: 'A kingdom centred on the great stone city of Great Zimbabwe, which traded gold to the coast.' }, 'Islamic city-states': SWAHILI, 'Tuʻi Tonga Empire': {} },
    hbDrop: ['Madagascar', 'Merina Kingdom', 'Kanem-Bornu', 'Mixtec Empire', 'Zapotec Empire', 'Chimú Empire', 'Andean states and chiefdoms', 'Alwa', 'Hadramaut', 'Sicily', 'Aceh', 'Kediri'],
    hbRename: { Maori: 'Māori', Ainus: 'Ainu', Touareg: 'Tuareg' },
  },
  1000: {
    drop: ['Pyu City-States'],
    rename: { 'Kingdom of Castile': 'County of Castile', 'Barghawata Conference': 'Barghawata Confederation', Tibetans: 'Tibetan kingdoms' },
    notes: { 'Kingdom of France': 'The king ruled directly only this small area around Paris and Orléans. Great dukes and counts held the rest of France, as the king\'s vassals in name.', 'Tibetan kingdoms': 'After the Tibetan Empire collapsed in the 840s, Tibet was divided among many local rulers.', 'Holy Roman Empire': 'Otto III, crowned emperor in 996, ruled Germany and much of Italy.' },
    aliases: { 'Northern Song': ['Song', 'Song dynasty', 'Song Empire', 'Song China'], 'Liao Dynasty': ['Liao', 'Khitan Empire'], "Kievan Rus'": ['Kievan Rus', 'Kyivan Rus', 'Rus'], 'Buyid Dynasty': ['Buyids', 'Buwayhids'], 'Kara-Khanids': ['Karakhanids', 'Qarakhanids', 'Kara-Khanid Khanate'], 'Byzantine Empire': ['Byzantium', 'Eastern Roman Empire'], 'Western Chalukya Empire': ['Chalukyas', 'Western Chalukyas'], 'Caliphate of Córdoba': ['Cordoba', 'Al-Andalus'], 'Old Kingdom of Norway': ['Norway', 'Kingdom of Norway'], 'Heian Japan': ['Heian'], 'Goryeo': ['Koryo'], 'Kingdom of Alba': ['Scotland', 'Alba'], 'Kanem Empire': ['Kanem'], 'Chola Empire': ['Cholas'], 'Pala Empire': ['Palas'], 'Ghaznavid Empire': ['Ghaznavids'], 'Western Xia': ['Xi Xia', 'Tangut Empire'] },
    hbStates: { Kanem: { name: 'Kanem Empire' }, Takrur: { name: 'Takrur' }, 'Islamic city-states': SWAHILI, 'Tiahuanaco Empire': { name: 'Tiwanaku', note: 'The Tiwanaku state, centred near Lake Titicaca, was near the end of its power by about 1000.' }, 'Celtic kingdoms': { name: 'Irish kingdoms', note: 'Ireland was divided among many small kingdoms under rival high kings; Brian Boru became high king in 1002.', wiki: 'Gaelic_Ireland' }, 'Tuʻi Tonga Empire': {} },
    hbDrop: ['Madagascar', 'Merina Kingdom', 'Great Zimbabwe', 'East Java', 'minor Hindu and Buddhist states', 'Hadramaut', 'Muscat', 'Georgia', 'Alwa', 'Mali', 'Chimú Empire', 'Huari Empire', 'Mesoamerican city-states and chiefdoms', 'Toltec Empire', 'Volga Bulgars', 'Khazars', 'Denmark-Norway', 'Kalinga', 'Orissa', 'Pratiharas'],
    hbRename: { Boethuk: 'Beothuk', 'Suomi': 'Finns', Samis: 'Sámi', Pomerania: 'Pomeranians', Kurs: 'Curonians', Ainu: AINU },
    peopleNotes: { Ainu: AINU_NOTE },
  },
  500: {
    drop: ['Protectorate of the Western Regions'],
    aliases: { 'Eastern Roman Empire': ['Byzantine Empire', 'Byzantium', 'Roman Empire'], 'Sasanian Empire': ['Sassanid Empire', 'Sasanians', 'Sassanids', 'Persia'], 'Northern Wei': ['Toba Wei', 'Tuoba Wei'], 'Southern Qi': ['Qi'], 'Visigothic Kingdom': ['Visigoths'], 'Ostrogothic Kingdom': ['Ostrogoths'], 'Vandal Kingdom': ['Vandals'], 'Rouran Khaganate': ['Rouran', 'Ruanruan', 'Avars'], Hephthalites: ['White Huns', 'Hephthalite Empire'], Baekje: ['Paekche'], Goguryeo: ['Koguryo'], 'Kingdom of the Franks': ['Franks', 'Frankish Kingdom'], 'Burgundian Kingdom': ['Burgundians', 'Burgundy'], 'Kingdom of the Suebi': ['Suebi', 'Sueves'], 'Kingdom of Axum': ['Aksum', 'Axum'], Yamato: ['Yamato Japan'], 'Himyarite Kingdom': ['Himyar'], 'Lakhmid Kingdom': ['Lakhmids'], Funan: ['Kingdom of Funan'] },
    hbStates: { Yamato: { name: 'Yamato', note: 'The Yamato kings ruled much of Japan from the Nara basin.' }, Moche: { name: 'Moche', note: 'A state, or several, on the north coast of Peru, famous for its pottery and adobe pyramids.', wiki: 'Moche_culture' }, 'Empire of Ghana': { name: 'Ghana Empire', note: 'The Ghana Empire was taking shape around this time; its early history is known only from later accounts.' } },
    hbDrop: ['Teotihuacan', 'Axum', 'Poverty point culture', 'Lavo', 'Tuʻi Tonga Empire'],
    hbRename: { Ainu: AINU, Saami: 'Sámi' },
    peopleNotes: { Ainu: AINU_NOTE },
  },
  bc1: {
    aliases: { 'Han Dynasty': ['Han', 'Han China', 'Han Empire'], 'Roman Empire': ['Rome'], 'Parthian Empire': ['Parthia', 'Parthians', 'Arsacid Empire'], 'Satavahana Dynasty': ['Satavahanas', 'Satavahana Empire'], 'Himyarite Kingdom': ['Himyar'], Goguryeo: ['Koguryo'], Nabataeans: ['Nabataea', 'Nabatean Kingdom', 'Nabataean Kingdom'], Judea: ['Judaea', 'Kingdom of Judea'], 'Kingdom of Kush': ['Kush', 'Meroe', 'Meroë'], Xiongnu: ['Hsiung-nu'], 'Indo-Scythians': ['Saka', 'Sakas'] },
    hbStates: { Dacia: { name: 'Dacia', note: 'The Dacian kingdom north of the Danube, in what is now Romania.' }, Kalinga: { name: 'Kalinga', note: 'An eastern Indian kingdom made famous by King Kharavela in the 1st century BCE.', wiki: 'Kalinga_(historical_region)' } },
    hbDrop: ['Hadramaut', 'Hindu kingdoms', 'Moche', 'Teotihuacan', 'Mascat', 'Arakan'],
    hbRename: { Dumonii: 'Dumnonii', Boihaenum: 'Boii and Marcomanni (Boiohaemum)', Ainu: AINU, Saami: 'Sámi' },
    peopleNotes: { Ainu: AINU_NOTE },
  },
  bc323: {
    notes: { 'Macedonian Empire': 'Alexander the Great died in Babylon in June 323 BCE. His generals soon divided the empire among themselves.' },
    aliases: { 'Macedonian Empire': ['Empire of Alexander', 'Alexander\'s empire', 'Macedonia', 'Macedon'], 'Nanda Empire': ['Magadha', 'Nandas'], 'Kingdom of Kush': ['Kush', 'Meroe', 'Meroë'], Scythia: ['Scythians'], Sabaeans: ['Saba', 'Sheba', 'Kingdom of Saba'], Etruscans: ['Etruria'], 'Cimmerian Bosporus': ['Bosporan Kingdom', 'Bosporus'], 'Roman Republic': ['Rome'], Carthage: ['Carthaginian Empire', 'Carthaginians'], 'Greek City-States': ['Greek city states', 'Greece'], Hadhramaut: ['Hadramaut', 'Hadramawt'], Yuezhi: ['Yueh-chih'] },
    hbStates: { Simhala: { name: 'Anurādhapura Kingdom', wiki: 'Anuradhapura_Kingdom' }, 'Maya chiefdoms and states': { name: 'Maya city-states', note: 'Early Maya cities such as El Mirador were already large by this time.', wiki: 'Maya_civilization' } },
    hbDrop: ['Teotihuacan', 'Monte Albán', 'Qataban', 'Hadramaut', 'Hindu kingdoms', 'Carthaginian Empire', 'Hindu kingdoms and republics', 'Qin', 'Cappadocia', 'Zhangzhung Kingdom'],
    hbRename: { Ainu: AINU, Saami: 'Sámi', Chavin: 'Chavín culture' },
    peopleNotes: { Ainu: AINU_NOTE },
  },
};


// Corrections shown on specific outlines in the approximate eras, where the source map is known to be wrong.
const INCA = 'In 1492 this area was part of the Inca Empire (Tawantinsuyu), which ruled the Andes from today\'s Ecuador to central Chile. The source map shows local peoples here instead and does not draw the empire.';



// Checked December 2026 against each state's capital and standard histories. tools/era-fix.mjs applies these.
// The 1815 and 1880 maps come wholly from historical-basemaps, whose outlines are sometimes misplaced or show the wrong date.
// Misplaced outlines are dropped (the game then says there is no reliable map there); outlines of the wrong size keep a note
// that the player sees in the facts panel; wrong names and rulers are corrected.
const UK = 'the United Kingdom';
const TONGA = 'Tuʻi Tonga Empire'; // drawn over Fiji (83%) rather than Tonga (3%)
// CShapes' coast, used on every map from 1900 (and borrowed for 1880), puts Darwin's centre (130.84°E, 12.46°S) just offshore;
// its peninsula really reaches about 12.47°S
const DARWIN = [[130.85, -12.46, 130.84, -12.47]];
export const eraFix = {
  1900: { move: { 'South Australia': DARWIN } },
  1914: { move: { Australia: DARWIN } },
  1920: { move: { Australia: DARWIN } },
  1938: { move: { Australia: DARWIN } },
  1946: { move: { Australia: DARWIN } },
  1960: { move: { Australia: DARWIN } },
  1975: { move: { Australia: DARWIN } },
  1990: { move: { Australia: DARWIN } },
  1880: {
    drop: ['Saint Barthelemy'], // drawn on Sint Maarten
    // the source leaves Australia and the Philippines blank; their 1900 outlines (CShapes) fit 1880, as the colonies' borders were unchanged
    add: {
      'New South Wales': { from: '1900', parts: [{ unit: 'New South Wales' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'New_South_Wales' },
      'Victoria': { from: '1900', parts: [{ unit: 'Victoria' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'Victoria' },
      'Queensland': { from: '1900', parts: [{ unit: 'Queensland' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'Queensland' },
      'South Australia': { from: '1900', parts: [{ unit: 'South Australia' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'South_Australia' },
      'Western Australia': { from: '1900', parts: [{ unit: 'Western Australia' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'Western_Australia' },
      'Tasmania': { from: '1900', parts: [{ unit: 'Tasmania' }], kind: 'dep', ruler: UK, status: 'Ruled by the United Kingdom', quiz: false, wiki: 'Tasmania' },
      Philippines: { from: '1900', parts: [{ unit: 'Philippines' }], kind: 'dep', ruler: 'Spain', status: 'Ruled by Spain', quiz: false, aliases: ['Spanish East Indies'], note: 'Spain ruled the islands from Manila. The Muslim sultanates of Mindanao and Sulu stayed largely outside its control; Sulu accepted Spanish protection in 1878.' },
    },
    // the CShapes coast puts Darwin's centre (130.84°E, 12.46°S) just offshore; its peninsula really reaches about 12.47°S
    move: { 'South Australia': DARWIN },
    fill: { 'Balinese kingdoms': { from: '1600', unit: 'Balinese Kingdom', aliases: ['Bali'], wiki: 'Bali', note: 'Bali was divided among several Hindu kingdoms, such as Klungkung, Badung and Tabanan. The Dutch conquered the last of them between 1906 and 1908.' } },
    merge: { Barotse: 'Lozi', 'American Samoa': 'Samoa' }, // the same kingdom; Tutuila became American only in 1900
    set: {
      Lozi: { name: 'Lozi Kingdom (Barotseland)', aliases: ['Lozi', 'Barotse', 'Barotseland', 'Lozi Kingdom'] },
      Madagascar: { name: 'Peoples outside Merina rule', kind: 'people', note: 'Sakalava, Bara and other peoples of western and southern Madagascar, outside the Merina kingdom. The source map wrongly labels this area "Madagascar".' },
      Imerina: { name: 'Merina Kingdom', quiz: true, aliases: ['Kingdom of Madagascar', 'Madagascar', 'Imerina', 'Merina'], note: 'Its rulers, at Antananarivo, called it the Kingdom of Madagascar. It controlled about two thirds of the island.' },
      'Kingdom of Brazil': { name: 'Empire of Brazil', ruler: '', quiz: true, aliases: ['Brazil', 'Kingdom of Brazil'], note: 'Brazil was an empire from its independence in 1822 until it became a republic in 1889.' },
      Transvaal: { ruler: UK, note: 'Britain annexed the South African Republic (Transvaal) in 1877. The Boers rose against British rule in December 1880 and regained self-government in 1881.' },
      'Harer (Egypt)': { name: 'Harar', ruler: 'Egypt', aliases: ['Harer'], note: 'Egypt occupied Harar and the Somali coast towns of Zeila and Berbera from 1875 to 1885. The outline is larger than the land it held.' },
      Congo: { name: 'Kingdom of Kongo', ruler: '', aliases: ['Kongo'], note: 'Its kings had accepted Portugal as overlord in 1857. The source map wrongly marks it as French.' },
      'Ato trading confederacy': { name: 'Aro Confederacy', aliases: ['Aro'] },
      'Portuguese Guinea': { ruler: 'Portugal', note: 'Portugal then held Ziguinchor in Casamance, now in Senegal, which it handed to France in 1888. The outline misses much of today\'s Guinea-Bissau.' },
      Zululand: { note: 'Britain defeated the Zulu kingdom in 1879 and split it into 13 chiefdoms under British oversight.' },
      Liberia: { note: 'Liberia then claimed the coast as far as the Gallinas, now in Sierra Leone. It gave up that claim to Britain in 1885.' },
      Natal: { ruler: UK }, 'Griqualand West': { ruler: UK }, 'Sierra Leone': { ruler: UK }, Basutoland: { ruler: UK }, Gambia: { ruler: UK }, Lagos: { ruler: UK }, Ceylon: { ruler: UK }, Fiji: { ruler: UK }, 'British Guiana': { ruler: UK },
      Belize: { name: 'British Honduras', ruler: UK, aliases: ['Belize'] },
      Gabon: { ruler: 'France' }, 'Ivory Coast': { ruler: 'France' }, 'French Guiana': { ruler: 'France' },
      'Dutch Guiana': { ruler: 'the Netherlands' },
      'Bosnia-Herzegovina': { status: 'Occupied by Austria-Hungary since 1878; formally still Ottoman' },
      Bulgaria: { note: 'This outline shows the large Bulgaria of the Treaty of San Stefano (March 1878), which never took effect. The Treaty of Berlin (July 1878) made a much smaller Principality of Bulgaria, with Eastern Rumelia a separate Ottoman province; Macedonia stayed Ottoman.' },
      Greece: { note: 'This outline is too large: Greece gained Thessaly only in 1881, and Epirus, Macedonia and Albania were still Ottoman.' },
      Romania: { note: 'This outline wrongly includes southern Bessarabia (now in Moldova and Ukraine), which Romania had to give back to Russia in 1878.' },
      Persia: { note: 'This outline wrongly includes land in the South Caucasus that Persia had lost to Russia by 1828.' },
      'British Raj': { note: 'This outline wrongly includes Upper Burma, which stayed an independent kingdom, ruled from Mandalay, until Britain took it in 1885.' },
      'Bokhara Khanate': { name: 'Turkmen tribes', kind: 'people', note: 'Turkmen lands such as Akhal and Merv, conquered by Russia from 1881 to 1884. The source map wrongly labels this area as Bukhara.' },
      'central Asian khanates': { note: 'By 1880 Russia had annexed Kokand (1876) and made the Emirate of Bukhara (1868) and the Khanate of Khiva (1873) its protectorates.' },
      Malaya: { name: 'Malay states', aliases: ['Malaya'], note: 'Malay sultanates, several with British "residents" since 1874, and on Borneo, Sarawak (ruled by a British family of rajas) and North Borneo. Britain held the Straits Settlements.' },
      'French Indochina': { name: 'French Cochinchina and Cambodia', aliases: ['French Indochina', 'Cochinchina', 'Cambodia'], note: 'France ruled Cochinchina as a colony and Cambodia as a protectorate. French Indochina was formed from them and other lands in 1887.' },
      Canada: { note: 'A self-governing dominion of the British Empire since 1867.' },
      'South Australia': { note: 'Including the Northern Territory, which South Australia ran from 1863 to 1911.' },
      'United States Virgin Islands': { name: 'Danish West Indies', ruler: 'Denmark', note: 'Sold to the United States in 1917.' },
      'Antigua and Barbuda': { ruler: UK }, Dominica: { ruler: UK }, Montserrat: { ruler: UK }, Anguilla: { ruler: UK }, 'Saint Kitts and Nevis': { ruler: UK }, Malta: { ruler: UK },
      Guadeloupe: { ruler: 'France' }, 'Saint Martin': { ruler: 'France' }, 'Netherlands Antilles': { ruler: 'the Netherlands' },
    },
  },
  1815: {
    // the Great Lakes kingdoms are each drawn one place along (Nkore where Rwanda was, and so on); Oyo is drawn over Ghana and Togo
    drop: ['Rwanda', 'Burundi', 'Nkore', 'Bunyoro', 'Kazembe', 'Oyo', 'Spanish Guinea', 'Dutch East Indies@ZAF', 'Saint Barthelemy', 'Hong Kong', TONGA],
    merge: { 'Cochin China': 'Annam', Arakan: 'Burma', Cuxhaven: 'Hamburg' },
    // states the source leaves out or covers only with peoples: cut from earlier outlines (Cliopatria), keeping land with no other state;
    // they may lie over the peoples layer. Order matters: each fill sees the ones before it.
    fill: {
      'Khanate of Khiva': { from: '1715', unit: 'Khanate of Khiva', people: true, aliases: ['Khiva', 'Khwarazm'], wiki: 'Khanate_of_Khiva', note: 'An Uzbek khanate on the lower Amu Darya, ruled from Khiva. The outline comes from the 1715 map.' },
      'Emirate of Bukhara': { from: '1715', unit: 'Khanate of Bukhara', people: true, aliases: ['Bukhara', 'Khanate of Bukhara'], wiki: 'Emirate_of_Bukhara', note: 'Ruled from Bukhara by the Manghit emirs since 1785. The outline comes from the 1715 map; by 1815 Bukhara had lost Balkh and the lands south of the Amu Darya to the Afghans.' },
      'Khanate of Kokand': { from: '1715', unit: 'Khanate of Kokand', people: true, aliases: ['Kokand'], wiki: 'Khanate_of_Kokand', note: 'Ruled from Kokand, in the Fergana valley. The outline comes from the 1715 map; by 1815 Kokand was larger, having taken Tashkent in 1809.' },
      'Sultanate of Darfur': { from: '1715', unit: 'Sultanate of Darfur', people: true, aliases: ['Darfur'], wiki: 'Sultanate_of_Darfur', note: 'The Fur sultanate, ruled from El Fasher. The outline comes from the 1715 map, with Kordofan, which Darfur took from the Funj in 1785.' },
      Kordofan: { from: '1715', unit: 'Funj Sultanate', box: [27, 8, 32.3, 17], into: 'Sultanate of Darfur', people: true },
      'Funj Sultanate': { from: '1715', unit: 'Funj Sultanate', people: true, box: [32.3, 8, 40, 20], aliases: ['Sennar', 'Sultanate of Sennar'], wiki: 'Funj_Sultanate', note: 'The sultanate of Sennar on the Blue Nile. By 1815 its sultans were puppets of their Hamaj regents, and real power reached little beyond the Gezira; Egypt conquered it in 1821. The outline comes from the 1715 map.' },
      'Wadai Sultanate': { from: '1715', unit: 'Wadai Empire', people: true, aliases: ['Wadai', 'Wadai Empire'], wiki: 'Wadai_Sultanate', note: 'Ruled from Wara, east of Lake Chad. The outline comes from the 1715 map.' },
      'Sultanate of Sulu': { from: '1600', unit: 'Sultanate of Sulu', people: true, aliases: ['Sulu'], wiki: 'Sultanate_of_Sulu', note: 'The outline comes from the 1600 map.' },
      'Sultanate of Maguindanao': { from: '1600', unit: 'Sultanate of Maguindanao', people: true, aliases: ['Maguindanao'], wiki: 'Sultanate_of_Maguindanao', note: 'A sultanate in western Mindanao, outside Spanish rule. The outline comes from the 1600 map.' },
      Philippines: { from: '1900', unit: 'Philippines', label: [121.0, 15.5], kind: 'dep', ruler: 'Spain', status: 'Ruled by Spain', aliases: ['Spanish East Indies'], wiki: 'Captaincy_General_of_the_Philippines', note: 'Spain ruled the islands from Manila, as part of the Viceroyalty of New Spain until 1821. The outline is the 1900 one, less the sultanates of Mindanao and Sulu.' },
      'Sultanate of Aceh': { from: '1600', unit: 'Sultanate of Aceh', people: true, aliases: ['Aceh'], wiki: 'Aceh_Sultanate', note: 'Ruled from Banda Aceh, at the northern tip of Sumatra. The outline comes from the 1600 map.' },
      'Palembang Sultanate': { from: '1492', unit: 'Sultanate of Palembang', people: true, aliases: ['Palembang', 'Sultanate of Palembang'], wiki: 'Palembang_Sultanate', note: 'In southern Sumatra. Britain held it during its occupation of 1812 to 1816, and the Dutch abolished it in 1823. The outline comes from the 1492 map.' },
      'Sultanate of Jambi': { from: '1715', unit: 'Sultanate of Jambi', people: true, aliases: ['Jambi'], wiki: 'Jambi_Sultanate', note: 'The outline comes from the 1715 map.' },
      'Sultanate of Banjar': { from: '1600', unit: 'Sultanate of Banjar', people: true, aliases: ['Banjar', 'Banjarmasin'], wiki: 'Banjar_Sultanate', note: 'In southern Borneo. The outline comes from the 1600 map.' },
      'Sultanate of Sambas': { from: '1715', unit: 'Sultanate of Sambas', people: true, aliases: ['Sambas'], wiki: 'Sambas_Sultanate', note: 'In western Borneo. The outline comes from the 1715 map.' },
      'Sultanate of Sukadana': { from: '1715', unit: 'Sultanate of Sukadana', people: true, aliases: ['Sukadana'], wiki: 'Sukadana_Sultanate', note: 'In western Borneo. The outline comes from the 1715 map.' },
      'Balinese kingdoms': { from: '1600', unit: 'Balinese Kingdom', people: true, aliases: ['Bali'], wiki: 'Bali', note: 'Bali was divided among several Hindu kingdoms, such as Klungkung, Badung and Tabanan. The outline comes from the 1600 map.' },
      'Sultanate of Bima': { from: '1715', unit: 'Sultanate of Bima', people: true, aliases: ['Bima'], wiki: 'Bima_Sultanate', note: 'On Sumbawa; the eruption of nearby Mount Tambora in April 1815 devastated it. The outline comes from the 1715 map.' },
    }, // both part of those states by 1815 (Arakan since 1784)
    set: {
      'United Provinces of the Río de la Plata': { ruler: '', note: 'Self-governing since the May Revolution of 1810. It declared independence from Spain in July 1816.' },
      Canada: { name: 'British North America', ruler: UK, aliases: ['Canada'], note: 'Britain\'s colonies of Upper and Lower Canada, Nova Scotia, New Brunswick and Newfoundland, with the vast lands of the Hudson\'s Bay Company. In the far north Britain\'s claim was still vague.' },
      'United Kingdom': { name: 'British Caribbean colonies', ruler: UK, note: 'Including the settlement in Belize, the Bahamas and Jamaica.' },
      Trinidad: { ruler: UK }, Dominica: { ruler: UK }, 'Saint Lucia': { ruler: UK }, 'Antigua and Barbuda': { ruler: UK }, Barbados: { ruler: UK }, Grenada: { ruler: UK }, 'Saint Vincent and the Grenadines': { ruler: UK }, 'Saint Kitts and Nevis': { ruler: UK }, Montserrat: { ruler: UK }, Anguilla: { ruler: UK },
      Guadeloupe: { ruler: 'France', note: 'Occupied by Britain from 1810; handed back to France in 1816.' }, Martinique: { ruler: 'France' }, 'Saint Martin': { ruler: 'France' },
      'Netherlands Antilles': { ruler: 'the Netherlands' },
      Angola: { ruler: 'Portugal' }, 'Portuguese Guinea': { ruler: 'Portugal' }, 'Delagoa Bay': { ruler: 'Portugal' },
      'Portuguese East Africa': { ruler: 'Portugal', note: 'Portugal held only towns and estates along the coast and the Zambezi; the outline is far larger than its real control.' },
      'Sierra Leone': { ruler: UK, note: 'Then only the small colony around Freetown.' },
      Senegal: { status: 'French trading posts at Saint-Louis and Gorée, held by Britain from 1809 to 1817' },
      Ceylon: { ruler: UK, note: 'British since 1796. Britain took the inland Kingdom of Kandy in 1815.' },
      'Dutch East Indies': { note: 'Britain occupied Java from 1811 and handed it back to the Netherlands in 1816. This outline shows only the area around Batavia (Jakarta).' },
      'Maratha Confederacy': { quiz: false, note: 'This outline is far too large for 1815. Punjab was the Sikh Empire, Sindh was ruled by the Talpur Mirs, and much of the rest was already under British rule or protection. Britain defeated the last Maratha states in 1818.' },
      Persia: { note: 'Baluchistan, in the south-east of this outline, was ruled by the Khanate of Kalat rather than Persia.' },
      Malaya: { name: 'Malay sultanates', aliases: ['Malaya'], note: 'Several Malay sultanates, such as Johor, Perak and Kedah, and on Borneo the coast then claimed by Brunei. Britain held Penang, and Malacca from 1795 to 1818.' },
      Zanzibar: { ruler: 'Oman', note: 'Zanzibar and other coastal towns under the Sultan of Oman (Mombasa held out until 1837). Zanzibar became a separate sultanate in 1856. The outline reaches far inland, where Oman had no control.' },
      Zulu: { note: 'The Zulu kingdom was built from 1816 onwards; around 1815 the Mthethwa confederacy led this area.' },
      Congo: { name: 'Kingdom of Kongo', aliases: ['Kongo', 'Congo'] },
      Modena: { ruler: '' }, Parma: { ruler: '' },
      'central Asian khanates': { name: 'Kazakh Khanate', aliases: ['Kazakh hordes', 'central Asian khanates'], wiki: 'Kazakh_Khanate', note: 'By 1815 the Kazakhs were split into three hordes (zhuz). The Middle Horde, here, had accepted Russian overlordship in name, and Kokand was taking over the Senior Horde in the south. The source map labels this area \"central Asian khanates\".' },
      'Turkmen tribes': { name: 'Turkmen and Kazakh peoples', note: 'The source map covers all of western Central Asia with one label, \"Turkmen tribes\". Turkmen lived in the south and Kazakhs of the Junior Horde in the north. The Khanates of Khiva, Bukhara and Kokand are drawn over it from the 1715 map.' }, Wetzlar: { status: 'Part of Prussia from 1815' }, Pontremoli: { status: 'Part of the Grand Duchy of Tuscany' }, Fivizzano: { status: 'Part of the Grand Duchy of Tuscany' },
      Schleswig: { status: 'Duchy ruled by the King of Denmark' }, Holstein: { status: 'Duchy ruled by the King of Denmark, in the German Confederation' },
      Luxembourg: { status: 'Grand duchy ruled by the King of the Netherlands' },
      'New South Wales': { note: 'Britain then claimed only eastern Australia, and the west from 1829. Aboriginal nations held almost all of the land.' },
      'Viceroyalty of Brazil': { note: 'Raised to a kingdom in December 1815, in union with Portugal.' },
    },
  },
  1715: {
    drop: [TONGA],
    set: {
      // Cliopatria's 'Kingdom of Lunda' (from 1709) sits exactly on Kongo's 1600 outline: 1709 is when Pedro IV restored Kongo
      'Kingdom of Lunda': { name: 'Kingdom of Kongo', wiki: 'Kingdom_of_Kongo', aliases: ['Kongo', 'Kingdom of Lunda'], note: 'King Pedro IV reunited the kingdom in 1709, after decades of civil war. The source map wrongly labels it the Kingdom of Lunda, which lay far inland, in the south of today\'s DR Congo.' },
      'Portuguese Empire': { note: 'Brazil, with Portugal\'s towns and forts in Africa, such as Luanda and Benguela in Angola and Sofala and Mozambique Island on the east coast. Its African holdings were mostly small; in Angola they reached inland along the Kwanza river.' },
    },
    // Portuguese Angola appears only as coastal specks; its blank hinterland is filled from the 1815 outline of Angola
    fill: { 'Angola hinterland': { from: '1815', unit: 'Angola', into: 'Portuguese Empire' } },
  },
  1600: {
    drop: ['Songhai Empire', TONGA], // Songhai fell in 1591; the source keeps a speck of 173 km² in Mali
    set: { 'Spanish Empire': { note: 'Spain\'s lands overseas. On this map the outline also takes in Portuguese Brazil and Goa: from 1580 to 1640 the King of Spain was also King of Portugal, but Portugal\'s empire kept its own laws and government.' } },
    // states the source leaves out: each is cut from another year's outline, keeping only land that is blank in 1600
    fill: {
      'Vijayanagara Empire': {
        from: '1492', unit: 'Vijayanagara Empire', box: [76.8, 12.0, 81.5, 16.6], label: [79.2, 14.2], today: [['IND', 1]], region: 'Asia',
        life: 'about 1336 to 1646', wiki: 'Vijayanagara_Empire', aliases: ['Vijayanagara', 'Aravidu dynasty'],
        note: 'After its defeat at Talikota in 1565 the empire lost its capital, Vijayanagara (Hampi). Its Aravidu kings ruled on from Penukonda and then Chandragiri, with the Nayaks of Madurai and Thanjavur and the Wodeyars of Mysore as their vassals in name. The source map leaves it out, so this outline is the part of its 1492 outline that is otherwise blank in 1600.',
      },
      // The Ahom kingdom of Assam (1228 to 1826) is also missing, but the only outline to hand (Assam, 1815) cut back to its
      // 1600 extent came out as a box, so it is left blank rather than drawn wrongly.
      'Pashalik of Timbuktu': {
        from: '1715', unit: 'Pashalik of Timbuktu', label: [-1.43, 16.975], today: [['MLI', 1]], region: 'Africa',
        kind: 'dep', ruler: 'Morocco', status: 'Ruled by Morocco (the Saadi sultans)', wiki: 'Pashalik_of_Timbuktu', aliases: ['Timbuktu', 'Moroccan Sudan'],
        note: 'Morocco conquered the Songhai Empire in 1591 and ruled the towns of the Niger bend, from Djenné to Gao, through a pasha at Timbuktu. This outline, from the 1715 map, shows the smaller area the pashas held later. Songhai princes fought on from Dendi, downriver.',
      },
    },
  },
  1492: {
    drop: [TONGA],
    fill: {
      'Malwa Sultanate': {
        from: '1000', unit: 'Paramara Dynasty', label: [77.0, 23.2], today: [['IND', 1]], region: 'Asia',
        life: 'about 1392 to 1562', wiki: 'Malwa_Sultanate', aliases: ['Malwa'],
        note: 'A sultanate ruled from Mandu, on the Malwa plateau of central India. The source map leaves it out, so this outline is borrowed from the Paramara kingdom on the 1000 map, which ruled the same plateau, keeping only land that is otherwise blank in 1492. Its real borders differed.',
      },
      Jaunpur: { from: '1279', unit: 'Delhi Sultanate (Mamluk dynasty)', box: [81.0, 24.6, 84.4, 27.3], into: 'Lodi Dynasty' },
    },
    set: { 'Lodi Dynasty': { name: 'Delhi Sultanate (Lodi dynasty)', aliases: ['Lodi Dynasty', 'Delhi Sultanate', 'Lodi Sultanate'], note: 'Bahlul Lodi conquered the Jaunpur Sultanate, in the east, in the 1480s. The source map leaves Jaunpur blank, so it is filled in from the 1279 map.' } },
  },
  1279: {
    drop: ['Kingdom of Sicily@GRC', TONGA],
    set: { 'House of Anjou-Sicily': { name: 'Angevin Kingdom of Albania', aliases: ['Kingdom of Albania', 'House of Anjou-Sicily'], wiki: 'Kingdom_of_Albania_(medieval)', note: 'Lands across the Adriatic held by Charles of Anjou, King of Sicily: the Kingdom of Albania, which he founded in 1272 around Durrës, and the island of Corfu. The outline reaches further inland than his rule did.' } }, // a 540 km² speck in Greece; the source has no outline for Sicily and southern Italy this year
    // so it is borrowed from 1492: the kingdom's land border with the Papal States hardly moved from the 1140s to 1860
    add: {
      'Kingdom of Sicily': {
        from: '1492', parts: [{ unit: 'Kingdom of Naples' }, { unit: 'Crown of Aragon', box: [12, 36.5, 15.8, 38.4] }],
        label: [15.9, 40.5], today: [['ITA', 1]], region: 'Europe', life: 'about 1130 to 1816', wiki: 'Kingdom_of_Sicily',
        status: 'A kingdom held as a fief of the Pope',
        note: 'Charles of Anjou, brother of the King of France, ruled the island of Sicily and southern Italy from Naples. In 1282 the island rose against him in the Sicilian Vespers and passed to the Crown of Aragon. Both halves kept the name Kingdom of Sicily; the mainland one became known as the Kingdom of Naples. The outline is taken from the 1492 map, as the source has none for 1279.',
        aliases: ['Sicily', 'Kingdom of Naples', 'Regno'],
      },
    },
  },
  1000: {
    drop: [TONGA],
    // historical-basemaps' 'Kingdom of Pagan' shows Pagan's extent after it took the Mon south in 1057; in 1000 Pagan was the small
    // kingdom Cliopatria draws, so the wider outline becomes the peoples around it
    set: { 'Kingdom of Pagan': { name: 'Mon and Bamar peoples', kind: 'people', wiki: 'Mon_people', aliases: [], note: 'Lands of the Bamar (Burmese) and Mon peoples outside the small Pagan kingdom of 1000. The Mon city of Thaton ruled the south until Pagan conquered it in 1057. The source map labels this whole area the Kingdom of Pagan.' } },
  },
};

// Coastal capitals that the 0.01° CShapes outline leaves just offshore: a small notch (one added point) or one outline point
// moved, found by a search for the smallest change that puts the capital on land without touching any other land
const COAST = {
  "Basse-Terre": { insert: [[-61.74, 16.02, -61.69, 15.95, -61.73, 15.99]] },
  "Stockholm": { move: [[18.09, 59.33, 18.07, 59.32]] },
  "Copenhagen": { insert: [[12.56, 55.67, 12.6, 55.7, 12.58, 55.68]] },
  "Praia": { insert: [[-23.53, 14.9, -23.45, 14.98, -23.51, 14.91]] },
  "Banjul": { move: [[-16.59, 13.44, -16.55, 13.46]] },
  "Conakry": { insert: [[-13.68, 9.54, -13.54, 9.5, -13.73, 9.5]] },
  "Lagos": { move: [[3.39, 6.45, 3.39, 6.46]] },
  "Djibouti": { insert: [[43.16, 11.57, 43.14, 11.57, 43.15, 11.61]] },
  "Rabat": { move: [[-6.84, 34.02, -6.88, 33.99]] },
  "Malé": { move: [[73.49, 4.17, 73.53, 4.17]] },
  "Honiara": { insert: [[160, -9.44, 159.93, -9.43, 159.96, -9.43]] },
  "Jesselton": { insert: [[116.09, 5.98, 116.05, 5.9, 116.07, 5.98]] },
  "Mukalla": { insert: [[49.12, 14.53, 49.21, 14.57, 49.14, 14.53]] },
  "Juneau": { insert: [[-134.49, 58.35, -134.38, 58.29, -134.41, 58.29]] },
  "Sandakan": { move: [[118.09, 5.81, 118.12, 5.83]] },
  "Tulaghi": { insert: [[160.14, -9.09, 160.15, -9.09, 160.15, -9.12]] },
  "Durrës": { insert: [[19.45, 41.36, 19.45, 41.31, 19.44, 41.31]] },
};
const COAST_BY_YEAR = {
  1900: [["Guadeloupe","Basse-Terre"],["Sweden-Norway","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["French Guinea","Conakry"],["French Somaliland","Djibouti"],["Maldive Islands","Malé"],["British North Borneo","Sandakan"],["British Solomon Islands","Tulaghi"],["Lagos Colony","Lagos"]],
  1914: [["Territory of Alaska","Juneau"],["Guadeloupe","Basse-Terre"],["Albania","Durrës"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["French Guinea","Conakry"],["Nigeria","Lagos"],["French Somaliland","Djibouti"],["Morocco","Rabat"],["Maldive Islands","Malé"],["British North Borneo","Sandakan"],["British Solomon Islands","Tulaghi"]],
  1920: [["Territory of Alaska","Juneau"],["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["French Guinea","Conakry"],["Nigeria","Lagos"],["French Somaliland","Djibouti"],["Morocco","Rabat"],["Maldive Islands","Malé"],["British North Borneo","Sandakan"],["British Solomon Islands","Tulaghi"]],
  1938: [["Territory of Alaska","Juneau"],["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["French Guinea","Conakry"],["Nigeria","Lagos"],["French Somaliland","Djibouti"],["Morocco","Rabat"],["Maldive Islands","Malé"],["British North Borneo","Sandakan"],["British Solomon Islands","Tulaghi"],["East Aden Protectorate","Mukalla"]],
  1946: [["Territory of Alaska","Juneau"],["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["French Guinea","Conakry"],["Nigeria","Lagos"],["French Somaliland","Djibouti"],["Morocco","Rabat"],["Maldive Islands","Malé"],["British North Borneo","Sandakan"],["British Solomon Islands","Tulaghi"],["East Aden Protectorate","Mukalla"]],
  1960: [["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["Guinea","Conakry"],["Nigeria","Lagos"],["French Somaliland","Djibouti"],["Morocco","Rabat"],["Maldive Islands","Malé"],["North Borneo","Jesselton"],["British Solomon Islands","Honiara"],["East Aden Protectorate","Mukalla"]],
  1975: [["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["Guinea","Conakry"],["Nigeria","Lagos"],["French Territory of the Afars and the Issas","Djibouti"],["Morocco","Rabat"],["Maldives","Malé"],["British Solomon Islands","Honiara"]],
  1990: [["Guadeloupe","Basse-Terre"],["Sweden","Stockholm"],["Denmark","Copenhagen"],["Cape Verde","Praia"],["The Gambia","Banjul"],["Guinea","Conakry"],["Nigeria","Lagos"],["Djibouti","Djibouti"],["Morocco","Rabat"],["Maldives","Malé"],["Solomon Islands","Honiara"]],
};
for (const [year, list] of Object.entries(COAST_BY_YEAR)) {
  const fx = (eraFix[year] ||= {});
  for (const [unit, cap] of list) for (const op of ['move', 'insert']) if (COAST[cap][op]) { fx[op] ||= {}; fx[op][unit] = [...(fx[op][unit] || []), ...COAST[cap][op]]; }
}

// Mayotte is missing from every CShapes map (its outline is taken from today's map). It belonged to the colony of
// Madagascar and dependencies from 1912, to the Comoros territory from 1946, and stayed French when the Comoros became
// independent in 1975; its capital moved from Dzaoudzi to Mamoudzou in 1977.
const MAYOTTE = { from: 'now', parts: [{ unit: 'FRA', box: [44.9, -13.1, 45.4, -12.5] }] };
for (const y of ['1914', '1920', '1938', '1946']) ((eraFix[y] ||= {}).add ||= {}).Mayotte = { ...MAYOTTE, into: 'Madagascar' };
for (const y of ['1960', '1975']) ((eraFix[y] ||= {}).add ||= {}).Mayotte = { ...MAYOTTE, into: 'Comoro Islands' };
((eraFix['1990'] ||= {}).add ||= {}).Mayotte = {
  ...MAYOTTE, kind: 'dep', status: 'Administered by France; claimed by the Comoros', capital: 'Mamoudzou', label: [45.14, -12.82],
  today: [['FRA', 1]], region: 'Africa', quiz: true, wiki: 'Mayotte', from: 'now',
  note: 'Mayotte voted to stay French when the other Comoro islands became independent in 1975. UN General Assembly resolutions from 1976 to 1994 backed the Comoros\' claim to it.',
};
// 1920: CShapes draws only the British zone of occupied Togoland; the French zone (with Lomé) comes from the 1938 map
((eraFix['1920'] ||= {}).fill ||= {})['French-occupied Togoland'] = { from: '1938', unit: 'French Togoland', into: 'Togoland' };
((eraFix['1920'].set ||= {}).Togoland) = { note: 'The former German colony, split between British occupation in the west and French occupation in the east. The French zone\'s outline is taken from the 1938 map.' };
// 1900: CShapes runs the Cape–Transvaal border just west of Mafeking, which was in the Cape Colony (the British town the
// Boers besieged in 1899–1900); one shared border point moved so the town is on the Cape side
const MAFEKING = [[25.64, -25.89, 25.67, -25.85]];
for (const u of ['Cape Colony', 'South African Republic (Transvaal)']) ((eraFix['1900'].move ||= {})[u]) = [...(eraFix['1900'].move[u] || []), ...MAFEKING];

// The Comoros. Sultanates ruled the four islands (Ndzuwani/Anjouan under one sultan, Ngazidja/Grande Comore split among
// up to 12, plus Mwali/Mohéli and Maore/Mayotte). France bought Mayotte in 1841 and made the other three protectorates
// in 1886; all four joined the colony of Madagascar in 1908-1912 (Wikipedia, History of the Comoros and Mayotte).
// The old maps' outlines of the islands are rough (Mohéli mostly missing), so all four are drawn from today's coastline.
const COMORO_BOX = [43, -13.2, 45.5, -11.2], MAYOTTE_BOX = [44.9, -13.1, 45.4, -12.5], THREE = [43, -12.6, 44.8, -11.2];
const NOW_COMOROS = { from: 'now', parts: [{ unit: 'COM' }, { unit: 'FRA', box: MAYOTTE_BOX }] };
const COMORO_NOTE = 'Several sultanates ruled the four islands: Anjouan usually under one sultan, Grande Comore split among as many as twelve small kingdoms, and Mohéli and Mayotte with sultans of their own.';
// 1715: Cliopatria put the islands in French India, but France held nothing there until 1841
((eraFix['1715'] ||= {}).split ||= {})['Comoro sultanates'] = { unit: 'French India', box: COMORO_BOX, ...NOW_COMOROS, src: 'islands', note: COMORO_NOTE, label: [43.9, -12.1] };
// 1815: the islands are shown only as the Comorian people's lands
((eraFix['1815'] ||= {}).split ||= {})['Comoro sultanates'] = { unit: 'Comorians', box: COMORO_BOX, ...NOW_COMOROS, src: 'islands', wiki: 'History_of_the_Comoros', note: COMORO_NOTE, label: [43.9, -12.1] };
// 1880: Mayotte was French; the other three islands were still sultanates
((eraFix['1880'] ||= {}).split ||= {}).Mayotte = { unit: 'Comorians', box: MAYOTTE_BOX, from: 'now', parts: [{ unit: 'FRA', box: MAYOTTE_BOX }], label: [45.14, -12.82], kind: 'dep', status: 'Colony of France (bought from its ruler in 1841)', src: 'islands', wiki: 'Mayotte' };
eraFix['1880'].split['Comoro sultanates'] = { unit: 'Comorians', box: THREE, from: 'now', parts: [{ unit: 'COM' }], label: [43.6, -11.9], src: 'islands', wiki: 'History_of_the_Comoros', note: COMORO_NOTE.replace(' and Mohéli and Mayotte with sultans of their own.', ' and Mohéli with a sultan of its own. France already held Mayotte.') };
// 1900: CShapes leaves all four islands out; outlines from today's map
((eraFix['1900'] ||= {}).add ||= {}).Mayotte = { ...MAYOTTE, kind: 'dep', status: 'Colony of France', capital: 'Dzaoudzi', label: [45.14, -12.82], today: [['FRA', 1]], region: 'Africa', quiz: true, wiki: 'Mayotte',
  note: 'France bought Mayotte in 1841. From 1886 the colony also oversaw French protectorates over the other Comoro islands.' };
eraFix['1900'].add['Comoro protectorates'] = { from: 'now', parts: [{ unit: 'COM' }], kind: 'dep', status: 'Protectorates of France (each island kept its sultan)', label: [43.6, -11.9], today: [['COM', 1]], region: 'Africa', quiz: true,
  wiki: 'History_of_the_Comoros', aliases: ['comoros', 'comoro islands', 'grande comore', 'anjouan', 'moheli', 'mohéli'],
  note: 'Grande Comore, Anjouan and Mohéli became French protectorates in 1886. France annexed them in 1908-1912, joining them to the colony of Madagascar.' };

// 1715 "French India" (Cliopatria): its label sat on Réunion, which was Île Bourbon, a colony of the French East India
// Company settled from 1665, not part of French India; its Pondicherry outline missed the town (11.93°N) by 1.5 km; and its
// Bengal outline lay over the Calcutta area (English from 1690), 10 km south of the French post at Chandernagore (from 1688).
// Chandernagore is redrawn as a small square around the town (about 10 km²; the enclave was 7.8 km² in 1816).
// (Wikipedia: Réunion, Pondicherry, Chandannagar)
((eraFix['1715'].split ||= {}))['Île Bourbon (Réunion)'] = { unit: 'French India', box: [54.5, -22, 56.5, -20.5], from: 'now', parts: [{ unit: 'FRA', box: [55, -21.5, 56, -20.8] }],
  kind: 'dep', status: 'Ruled by France (the French East India Company)', src: 'islands', wiki: 'Réunion', label: [55.53, -21.13], life: '1642 to 1793 (as Île Bourbon)',
  note: 'Called Île Bourbon until 1793. The French East India Company ran it and sent the first settlers in 1665.' };
((eraFix['1715'].move ||= {}))['French India'] = [
  [79.81, 11.92, 79.81, 11.95], [79.81, 11.92, 79.81, 11.95], // Pondicherry: the ring's first point is repeated at its end
  [88.52, 22.79, 88.39, 22.88], [88.49, 22.59, 88.39, 22.85], [88.34, 22.59, 88.36, 22.85], [88.37, 22.79, 88.36, 22.88], [88.37, 22.79, 88.36, 22.88],
];
((eraFix['1715'].set ||= {}))['French India'] = { label: [79.82, 11.9], region: 'Asia', recount: true,
  note: 'The French East India Company\'s trading posts: Pondicherry, its headquarters from 1674 (held by the Dutch from 1693 to 1699), and Chandernagore in Bengal, from 1688. Both are drawn larger than they were.' };

// Small territories on the old maps, checked by a scan for outlines hidden under others, rings far from their unit's
// land, and outlines far from their place's Wikipedia coordinates (December 2026)
const fixMore = (year, part) => { const fx = (eraFix[year] ||= {}); for (const [op, v] of Object.entries(part)) fx[op] = Array.isArray(v) ? [...(fx[op] || []), ...v] : { ...(fx[op] || {}), ...v }; };
// 1815: San Marino sat under the Papal States, and most of Thuringia under Prussia, so clicks never found them
fixMore('1815', { front: ['San Marino', 'Thuringia'] });
// 1715: Cliopatria's "Đại Việt" outline is around Phan Rang, the Cham principality of Panduranga (Thuận Thành), a vassal
// of the Nguyễn lords from the 1690s; Đại Việt itself is the Trịnh lords' north and the Nguyễn lords' south on this map.
// Its "Brandenburg-Prussia" is the Brandenburger Gold Coast (Groß Friedrichsburg), a Prussian colony from 1701, sold in 1721.
fixMore('1715', { set: {
  'Đại Việt': { name: 'Panduranga (Champa)', ruler: 'the Nguyễn lords', wiki: 'Panduranga_(Champa)', aliases: ['Panduranga', 'Champa', 'Thuận Thành'], life: 'the 1690s to 1832, as a vassal',
    note: 'The last Cham principality, around Phan Rang. The Nguyễn lords made it a vassal, the Principality of Thuận Thành, in the 1690s.' },
  'Brandenburg-Prussia': { name: 'Brandenburger Gold Coast', ruler: 'Prussia', wiki: 'Brandenburger_Gold_Coast', life: '1682 to 1721', aliases: ['Groß Friedrichsburg', 'Gross Friedrichsburg'],
    note: 'Forts around Cape Three Points, with Groß Friedrichsburg as the capital. Brandenburg founded the colony in 1682; Prussia sold it to the Dutch West India Company in 1721.' },
} });
// 1600 and 1715: "Gorkha Kingdom" covers all of Nepal, but Gorkha was one small hill kingdom until its conquests began in 1744
const NEPAL_HILLS = { name: 'Hill kingdoms of Nepal', wiki: 'Unification_of_Nepal', aliases: ['Baise Rajya', 'Chaubisi Rajya', 'Gorkha'], life: '',
  note: 'Dozens of small kingdoms: the Chaubisi (24) of the Gandaki basin, among them Gorkha, the Baise (22) of the Karnali region, and chiefdoms in the east. The three Malla kingdoms held the Kathmandu Valley.' };
fixMore('1600', { set: { 'Gorkha Kingdom': NEPAL_HILLS } });
fixMore('1715', { set: { 'Gorkha Kingdom': NEPAL_HILLS } });
// 1600: the Principality of Orange, in Provence, belonged to the princes of Orange of the House of Nassau, not the Dutch Republic
fixMore('1600', { split: { 'Principality of Orange': { unit: 'Dutch Republic', box: [4, 43.5, 5.5, 44.6], ruler: 'the House of Orange-Nassau', wiki: 'Principality_of_Orange', life: '1544 to 1713 under the House of Orange-Nassau',
  note: 'A small principality inside France. William the Silent inherited it in 1544, and his family, who led the Dutch Republic, held it until France took it in 1713.' } }, front: ['Principality of Orange'] });
// 1492: the Sultanate of Sulu was centred on Jolo, which the outline left out (only Basilan); Jolo and Tawi-Tawi from the 1600 map.
// Its "Duchy of Styria" lies around Gorizia: the County of Gorizia, whose counts ruled until 1500 (Styria itself, around
// Graz, was Habsburg land)
fixMore('1492', { add: { 'Jolo and Tawi-Tawi': { from: '1600', parts: [{ unit: 'Sultanate of Sulu', box: [119.5, 4.9, 121.5, 6.2] }], into: 'Sultanate of Sulu' } },
  set: { 'Duchy of Styria': { name: 'County of Gorizia', wiki: 'County_of_Gorizia', aliases: ['Gorizia', 'Görz'], life: '',
    note: 'The counts of Gorizia held lands between Friuli and Carinthia. The last count, Leonhard, died in 1500 and the Habsburgs took his lands.' } } });
// 1279: "Duchy of Styria" is a copy of one ring of the Patriarchate of Aquileia (Styria, around Graz, is in the Habsburg lands).
// "County of Touraine" lies over the Limousin and La Marche; Touraine, around Tours, was royal land from 1204.
// "Viking settlements" in 1279: the Isle of Man had passed to Scotland in 1266, Limerick was in the English lordship of
// Ireland, and the Lofoten islands were Norwegian.
fixMore('1279', { drop: ['Duchy of Styria'], set: {
  'County of Touraine': { name: 'Limousin and La Marche', wiki: 'Limousin_(province)', aliases: ['Limousin', 'La Marche'], life: '',
    note: 'The viscounty of Limoges and the county of La Marche, held by their own lords under the French king. The source called this Touraine, but Touraine, around Tours, belonged to the king from 1204.' } },
  split: { 'Isle of Man': { unit: 'Viking settlements', box: [-5, 53.9, -4.2, 54.5], into: 'Kingdom of Alba' },
    'Limerick': { unit: 'Viking settlements', box: [-8.6, 52.5, -8.2, 52.8], into: 'Kingdom of England' },
    'Lofoten': { unit: 'Viking settlements', box: [17, 68, 19, 69], into: 'Old Kingdom of Norway' } } });
// 1492: Gorizia's outline sat under the Habsburg lands drawn around it
fixMore('1492', { front: ['Duchy of Styria'] });
fixMore('1715', { set: { 'Île Bourbon (Réunion)': { life: '1642 to 1793 (as Île Bourbon)' } } });

// Colonial enclaves that CShapes (1900-1960) and the 1815 and 1880 maps leave out, from Natural Earth outlines
// (enclaves.json, made by enclaves-build.mjs from the admin-1 provinces; Macau, Hong Kong, Gibraltar, Ceuta and Melilla
// from today's map). Checked on Wikipedia (Portuguese India, French India, Aden Colony):
// - Portuguese India: Goa, Daman and Diu until December 1961; Dadra and Nagar Haveli (Portuguese from the 1780s) lost in 1954.
//   Its capital moved from Old Goa to Nova Goa (Panaji) in 1843.
// - French India: Pondicherry, Karaikal, Mahé, Yanam and Chandernagore; held by Britain from 1793 and returned in 1816
//   (so not on the 1815 map); Chandernagore passed to India in 1950, the rest in 1954.
// - Aden: British from 1839, governed as part of British India until 1 April 1937, then a colony of its own (192 km²) beside the
//   Western and Eastern Aden Protectorates. The outline CShapes calls "Aden" (46,000 km²) is the Western Protectorate, so it is renamed.
// - Hong Kong before 1898 is the island, Kowloon and Stonecutters Island only. Macau until 1960 leaves out the land reclaimed since,
//   and before 1851 the islands of Taipa and Coloane. These outlines come from colonies-build.mjs.
// - Hong Kong (until 1997), Macau (until 1999), Gibraltar, Ceuta and Melilla are missing from CShapes in 1975 and 1990 too.
// Each new outline goes first, so a click finds it rather than the state drawn around it.
const PI_ALL = [{ unit: 'Goa' }, { unit: 'Daman' }, { unit: 'Diu' }, { unit: 'Dadra and Nagar Haveli' }];
const FI_ALL = [{ unit: 'Pondicherry' }, { unit: 'Karaikal' }, { unit: 'Mahé' }, { unit: 'Yanam' }, { unit: 'Chandernagore' }];
const SPAIN_PLAZAS = { from: 'now', parts: [{ unit: 'ESP', box: [-5.45, 35.8, -5.2, 35.95] }, { unit: 'ESP', box: [-3.0, 35.25, -2.88, 35.35] }], into: 'Spain' };
const WAP = { name: 'Western Aden Protectorate', status: 'British protectorate', note: 'The states under British protection around Aden, such as Lahej, each with its own sultan, emir or sheikh. The British agent was based at Lahej. The port of Aden itself was a separate colony.' };
const ADEN_LINE = ' No map found shows its land border, so that part is drawn from written descriptions and its recorded area.';
const dated = (o) => ({ kind: 'dep', region: 'Asia', quiz: true, today: [['IND', 1]], ...o });
const PI_NOTE = 'Goa, Daman and Diu on the west coast of India, Portuguese from the 1500s until India took them in December 1961.';
const FI_NOTE = 'Five small French territories: Pondicherry, Karaikal and Yanam on the east coast, Mahé on the west coast and Chandernagore in Bengal.';
for (const y of ['1900', '1914', '1920', '1938', '1946', '1960']) {
  const add = {
    'Portuguese India': dated({ from: 'enclaves', parts: y === '1960' ? PI_ALL.slice(0, 3) : PI_ALL, status: 'Portuguese colony', capital: 'Nova Goa (Panaji)', label: [74.0, 15.35], wiki: 'Portuguese_India', aliases: ['Goa', 'Estado da Índia'],
      note: PI_NOTE + (y === '1960' ? ' Dadra and Nagar Haveli, inland from Daman, broke away in 1954 and is shown with India.' : ' Dadra and Nagar Haveli, inland from Daman, was also Portuguese until 1954.') }),
    Macau: { from: 'enclaves', parts: [{ unit: 'Macau' }], kind: 'dep', status: 'Portuguese colony', capital: 'Macau', label: [113.55, 22.17], today: [['MAC', 1]], region: 'Asia', quiz: true, wiki: 'Portuguese_Macau', aliases: ['Macao'] },
    'Hong Kong': { from: 'now', parts: [{ unit: 'HKG' }], kind: 'dep', status: 'British colony', capital: 'Victoria', label: [114.15, 22.38], today: [['HKG', 1]], region: 'Asia', quiz: true, wiki: 'British_Hong_Kong' },
    Gibraltar: { from: 'now', parts: [{ unit: 'GIB' }], kind: 'dep', status: 'British colony', capital: 'Gibraltar', label: [-5.35, 36.13], today: [['GIB', 1]], region: 'Europe', quiz: true, wiki: 'Gibraltar' },
    'Ceuta and Melilla': SPAIN_PLAZAS,
  };
  if (y !== '1960') add['French India'] = dated({ from: 'enclaves', parts: FI_ALL, status: 'French colony', capital: 'Pondichéry', label: [79.81, 11.93], wiki: 'French_India', aliases: ['Pondicherry', 'Établissements français de l\'Inde'],
    note: FI_NOTE + ' They passed to India in 1950 (Chandernagore) and 1954.' });
  if (['1900', '1914', '1920'].includes(y)) add.Aden = { from: 'enclaves', parts: [{ unit: 'Aden' }], into: 'British India', today: [['YEM', 1]] };
  // the source's rough coast of the protectorate runs over the harbour, Aden town and Little Aden, which were the colony's: it now stays behind the colony's own outline
  // (the outline of the Aden Protectorate on the maps of 1900-1920 is made from this one, in arabia-build.mjs)
  else { fixMore(y, { give: { 'Aden Colony': WAP }, coast: { 'port of Aden': { unit: WAP.name, from: [44.78, 12.75], to: [45.13, 12.97],
      via: [[44.81, 12.77], [44.84, 12.75], [44.88, 12.75], [44.88, 12.77], [44.87, 12.8], [44.95, 12.83], [44.98, 12.86], [45.05, 12.91], [45.08, 12.92], [45.11, 12.95]] } } });
    add['Aden Colony'] = { from: 'enclaves', parts: [{ unit: 'Aden' }], kind: 'dep', status: 'British colony', capital: 'Aden', label: [45.0, 12.83], today: [['YEM', 1]], region: 'Asia', quiz: true, wiki: 'Aden_Colony', aliases: ['Aden'],
      note: 'The port of Aden with Little Aden and Sheikh Othman, about 192 km². It was part of British India until 1 April 1937.' + ADEN_LINE }; }
  fixMore(y, { add, front: [...Object.keys(add).filter((n) => !add[n].into), 'Spain'] });
}
for (const y of ['1975', '1990']) {
  const uk = (o) => ({ from: 'now', kind: 'dep', quiz: true, ...o });
  const add = {
    'Hong Kong': uk({ parts: [{ unit: 'HKG' }], status: y === '1975' ? 'British colony' : 'British Dependent Territory', label: [114.15, 22.38], today: [['HKG', 1]], region: 'Asia', wiki: 'British_Hong_Kong', note: 'Governed by the United Kingdom until it returned to China on 1 July 1997.' }),
    Macau: { from: 'enclaves', parts: [{ unit: 'Macau' }], kind: 'dep', quiz: true, status: y === '1975' ? 'Portuguese overseas province' : 'Chinese territory under Portuguese administration', label: [113.55, 22.17], today: [['MAC', 1]], region: 'Asia', wiki: 'Portuguese_Macau', aliases: ['Macao'], note: 'Governed by Portugal until it returned to China on 20 December 1999.' },
    Gibraltar: uk({ parts: [{ unit: 'GIB' }], status: y === '1975' ? 'British colony' : 'British Dependent Territory', capital: 'Gibraltar', label: [-5.35, 36.13], today: [['GIB', 1]], region: 'Europe', wiki: 'Gibraltar' }),
    'Ceuta and Melilla': SPAIN_PLAZAS,
  };
  fixMore(y, { add, front: ['Hong Kong', 'Macau', 'Gibraltar', 'Spain'] });
}
// Ceuta is smaller than the hole CShapes leaves for it, so Morocco's edge moves in under it
for (const y of ['1900', '1914', '1920', '1938', '1946', '1960', '1975', '1990']) { const n = ['1900', '1960', '1975', '1990'].includes(y) ? 'Morocco' : 'Spanish Morocco'; ((eraFix[y].move ||= {})[n]) = [...(eraFix[y].move[n] || []), [-5.39, 35.9, -5.37, 35.9], [-5.38, 35.87, -5.35, 35.88]]; }
// the approximate maps: 1815 drew "Goa" 80 km too far south, in today's Karnataka
const approx = (o) => ({ kind: 'dep', region: 'Asia', quiz: false, src: 'ne1', ...o });
fixMore('1815', { drop: ['Goa'], add: {
  'Portuguese India': approx({ from: 'enclaves', parts: PI_ALL, ruler: 'Portugal', status: 'Ruled by Portugal', label: [74.0, 15.35], today: [['IND', 1]], wiki: 'Portuguese_India', aliases: ['Goa'], note: PI_NOTE.replace(' until India took them in December 1961', '') + ' Dadra and Nagar Haveli, inland from Daman, was Portuguese from the 1780s.' }),
  Macau: approx({ src: 'macau36', from: 'enclaves', parts: [{ unit: 'Macau peninsula' }], ruler: 'Portugal', status: 'Ruled by Portugal', label: [113.55, 22.17], today: [['MAC', 1]], wiki: 'Portuguese_Macau', aliases: ['Macao'] }),
  Gibraltar: approx({ from: 'now', parts: [{ unit: 'GIB' }], ruler: 'the United Kingdom', status: 'Ruled by the United Kingdom', label: [-5.35, 36.13], today: [['GIB', 1]], region: 'Europe', wiki: 'Gibraltar' }),
  'Ceuta and Melilla': SPAIN_PLAZAS,
}, front: ['Portuguese India', 'Macau', 'Gibraltar', 'Spain'] });
fixMore('1880', { give: { 'Hong Kong': { into: 'Manchu Empire' } }, add: {
  'Portuguese India': approx({ from: 'enclaves', parts: PI_ALL, ruler: 'Portugal', status: 'Ruled by Portugal', label: [74.0, 15.35], today: [['IND', 1]], wiki: 'Portuguese_India', aliases: ['Goa'], note: PI_NOTE.replace(' until India took them in December 1961', '') + ' Dadra and Nagar Haveli, inland from Daman, was also Portuguese.' }),
  'French India': approx({ from: 'enclaves', parts: FI_ALL, ruler: 'France', status: 'Ruled by France', label: [79.81, 11.93], today: [['IND', 1]], wiki: 'French_India', aliases: ['Pondicherry'], note: FI_NOTE }),
  'Hong Kong': approx({ src: 'hk80', from: 'enclaves', parts: [{ unit: 'Hong Kong 1880' }], ruler: 'the United Kingdom', status: 'Ruled by the United Kingdom', label: [114.17, 22.27], today: [['HKG', 1]], wiki: 'British_Hong_Kong', note: 'Hong Kong Island, Kowloon and Stonecutters Island. The much larger New Territories were leased from China only in 1898.' }),
  Macau: approx({ src: 'macau36', from: 'enclaves', parts: [{ unit: 'Macau' }], ruler: 'Portugal', status: 'Ruled by Portugal', label: [113.55, 22.17], today: [['MAC', 1]], wiki: 'Portuguese_Macau', aliases: ['Macao'] }),
  Gibraltar: approx({ from: 'now', parts: [{ unit: 'GIB' }], ruler: 'the United Kingdom', status: 'Ruled by the United Kingdom', label: [-5.35, 36.13], today: [['GIB', 1]], region: 'Europe', wiki: 'Gibraltar' }),
  'Ceuta and Melilla': SPAIN_PLAZAS,
  Aden: { from: 'enclaves', parts: [{ unit: 'Aden 1880' }], into: 'British Raj', today: [['YEM', 1]] },
}, front: ['Portuguese India', 'French India', 'Hong Kong', 'Macau', 'Gibraltar', 'Spain'] });

// Leased territories and exclaves, outlines from OpenHistoricalMap (public domain; ohm-enclaves.json) cut to today's
// coastline by enclaves-build.mjs. Checked on Wikipedia (British Weihaiwei, Kiautschou Bay Leased Territory, Guangzhouwan,
// Walvis Bay, Ifni, Ifni War):
// - Kiautschou: leased to Germany 6 March 1898; taken by Japan 7 November 1914; returned to China 10 December 1922. 552 km².
// - Weihaiwei: leased to the United Kingdom 1898 to 1 October 1930; capital Port Edward. 750 km².
// - Kwangchowan: leased to France 1898 to 1945 (Japanese from February 1943); capital Fort-Bayard. Land area 1,300 km² in the
//   English and French Wikipedia, 518 km² (of 2,130 km² with the sea) in the Chinese; the outline (tools/kwangchowan.json) has
//   2,065 km² in all and about 910 km² of today's land.
// - Walvis Bay: annexed by the Cape Colony in 1884, part of the Union of South Africa from 1910; run as part of
//   South West Africa from 1922 to 1977, then part of South Africa again until 1 March 1994. 1,124 km².
// - Ifni: ceded to Spain in 1860 but not occupied until 1934; a Spanish province from 1958; returned to Morocco 30 June 1969.
const lease = (o) => ({ from: 'enclaves', kind: 'dep', region: 'Asia', quiz: true, today: [['CHN', 1]], ...o });
const KIAU = { parts: [{ unit: 'Kiautschou' }], capital: 'Tsingtao (Qingdao)', label: [120.3, 36.15], wiki: 'Kiautschou_Bay_Leased_Territory', aliases: ['Kiaochow', 'Jiaozhou Bay', 'Tsingtao', 'Qingdao'] };
const WEIHAI = lease({ parts: [{ unit: 'Weihaiwei' }], status: 'Leased to the United Kingdom', capital: 'Port Edward', label: [122.1, 37.45], wiki: 'British_Weihaiwei', aliases: ['Wei-hai-wei', 'Weihai'],
  note: 'A naval base leased by China to Britain in 1898, returned in 1930.' });
const KWANG = lease({ parts: [{ unit: 'Kwangchowan' }], status: 'Leased to France', capital: 'Fort-Bayard', label: [110.36, 21.22], wiki: 'Guangzhouwan', aliases: ['Guangzhouwan', 'Kouang-Tchéou-Wan', 'Fort-Bayard'],
  note: 'Leased by China to France in 1898 and governed from French Indochina; returned to China in 1945. Published figures for its land area disagree (1,300 km² in some sources, 518 km² in others); the border here is traced from French maps of 1908 and 1933.' });
const IFNI = (status, note) => ({ from: 'enclaves', parts: [{ unit: 'Ifni' }], kind: 'dep', status, capital: 'Sidi Ifni', label: [-10.05, 29.35], region: 'Africa', quiz: true, today: [['MAR', 1]], wiki: 'Ifni', aliases: ['Sidi Ifni'], note });
const WALVIS = (into) => ({ from: 'enclaves', parts: [{ unit: 'Walvis Bay' }], into, today: [['NAM', 1]] });
// Basutoland (Lesotho) is drawn under South Africa on the CShapes maps from 1914, so a click inside it found South Africa:
// it goes first, ahead of South Africa (which goes first itself where Walvis Bay joins it).
const BASUTO = { 1914: 'Basutoland', 1920: 'Basutoland', 1938: 'Basutoland', 1946: 'Basutoland', 1960: 'Basutoland', 1975: 'Lesotho', 1990: 'Lesotho' };
const leased = {
  1900: { add: { Kiautschou: lease({ ...KIAU, status: 'Leased to Germany', note: 'A naval base and port leased by China to Germany in 1898. Japan took it in 1914.' }), Weihaiwei: WEIHAI, Kwangchowan: KWANG, 'Walvis Bay': WALVIS('Cape Colony') } },
  1914: { add: { Kiautschou: lease({ ...KIAU, status: 'Leased to Germany', note: 'A naval base and port leased by China to Germany in 1898. Japan took it in November 1914.' }), Weihaiwei: WEIHAI, Kwangchowan: KWANG, 'Walvis Bay': WALVIS('Union of South Africa') } },
  1920: { add: { Kiautschou: lease({ ...KIAU, status: 'Occupied by Japan', note: 'The German leased territory, taken by Japan in 1914 and kept at the 1919 peace conference; Japan returned it to China in December 1922.' }), Weihaiwei: WEIHAI, Kwangchowan: KWANG, 'Walvis Bay': WALVIS('Union of South Africa') } },
  1938: { add: { Kwangchowan: KWANG, Ifni: IFNI('Spanish territory', 'A coastal enclave ceded to Spain in 1860 but only occupied in 1934. Its border was set by a Franco-Spanish treaty of 1912. It was returned to Morocco in 1969.') } },
  1946: { add: { Ifni: IFNI('Spanish territory', 'A coastal enclave ceded to Spain in 1860 but only occupied in 1934. Its border was set by a Franco-Spanish treaty of 1912. It was returned to Morocco in 1969.') } },
  1960: { add: { Ifni: IFNI('Spanish province', 'A coastal enclave ceded to Spain in 1860 and occupied in 1934; its border was set by a Franco-Spanish treaty of 1912. After the Ifni War of 1957 and 1958 Spain held only Sidi Ifni and its surroundings, although the whole territory, shown here, stayed a Spanish province until it was returned to Morocco in 1969.') } },
  1990: { add: { 'Walvis Bay': WALVIS('South Africa') } },
};
for (const [y, v] of Object.entries(leased)) {
  fixMore(y, { add: v.add, front: [...(BASUTO[y] ? [BASUTO[y]] : []), ...Object.entries(v.add).map(([n, a]) => a.into || n)] });
}
fixMore('1975', { front: [BASUTO['1975']] });
// Islands, small countries and areas under special rule that CShapes leaves out (history-islands.mjs)
addIslands((year, part, first) => { fixMore(year, part); eraFix[year].front = [...first, ...(eraFix[year].front || [])]; }); // in front of the states drawn around them
