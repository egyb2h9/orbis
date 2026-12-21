// "Biggest cities": countries whose biggest city is not their capital (list agreed with the user, 2026-12-21).
// Which city is biggest: the "largest city" line in each country's English Wikipedia infobox (all 197 checked 2026-12-21).
// Population, year and what the number counts: the city's own Wikipedia infobox or lead, 2026-12-21.
// Left out: Taiwan and Palestine (disputed); the Philippines (Quezon City is part of Metro Manila); Nauru, Micronesia
// and Monaco (no city named in the infobox, or only a quarter); Eswatini and the Netherlands (the largest is a capital);
// Côte d'Ivoire (Abidjan), Benin (Cotonou) and Sri Lanka (Colombo), whose biggest city is already one of the capitals in data/countries.json.
// Fields: id (country), city, wiki (city article), at [lon, lat] from the article (Dogana moved 0.7 km so the pin is inside
// San Marino on the simplified map), pop (a sentence), note (optional).
export const BIGCITIES = [
  // ---- Africa (8) ----
  { id: 'NGA', city: 'Lagos', wiki: 'Lagos', at: [3.394, 6.456], pop: 'About 16.6 million people live in its urban area (estimate).', note: 'Lagos was the capital until 1991, when the government moved to Abuja.' },
  { id: 'TZA', city: 'Dar es Salaam', wiki: 'Dar es Salaam', at: [39.28, -6.816], pop: 'About 7.8 million people (2023 estimate).', note: 'Much of the government still works from Dar es Salaam, although Dodoma is the official capital.' },
  { id: 'ZAF', city: 'Johannesburg', wiki: 'Johannesburg', at: [28.046, -26.204], pop: '4.8 million people in the City of Johannesburg (2022 census).' },
  { id: 'MAR', city: 'Casablanca', wiki: 'Casablanca', at: [-7.633, 33.6], pop: '3.2 million people (2024 census).' },
  { id: 'CMR', city: 'Douala', wiki: 'Douala', at: [9.768, 4.051], pop: 'About 3.8 million people (2025).' },
  { id: 'BDI', city: 'Bujumbura', wiki: 'Bujumbura', at: [29.366, -3.363], pop: 'About 1.1 million people in its urban area (2023).', note: 'Bujumbura was the capital until 2019, when it moved to Gitega.' },
  { id: 'GNQ', city: 'Bata', wiki: 'Bata, Equatorial Guinea', at: [9.77, 1.865], pop: '309,345 people (2015).', note: 'Bata is on the mainland; the capital, Malabo, is on the island of Bioko.' },
  { id: 'GMB', city: 'Serekunda', wiki: 'Serekunda', at: [-16.68, 13.45], pop: 'About 382,000 people in its urban area (2013).', note: 'The capital, Banjul, is on a small island and has little room to grow.' },
  // ---- Asia (8) ----
  { id: 'CHN', city: 'Shanghai', wiki: 'Shanghai', at: [121.469, 31.232], pop: 'About 24.9 million people (2023).' },
  { id: 'IND', city: 'Mumbai', wiki: 'Mumbai', at: [72.877, 19.076], pop: '12.4 million people in the city itself (2011 census).', note: 'Mumbai has the most people within its city limits, but Delhi\'s urban area, which includes New Delhi, is larger.' },
  { id: 'PAK', city: 'Karachi', wiki: 'Karachi', at: [67.01, 24.86], pop: '18.9 million people (2023 census).', note: 'Karachi was the capital until the 1960s, when Islamabad was built.' },
  { id: 'TUR', city: 'Istanbul', wiki: 'Istanbul', at: [28.955, 41.014], pop: '15.8 million people (end of 2025).', note: 'Istanbul lies on both sides of the Bosporus, in Europe and in Asia.' },
  { id: 'VNM', city: 'Ho Chi Minh City', wiki: 'Ho Chi Minh City', at: [106.702, 10.776], pop: 'About 14 million people (2025).', note: 'It was called Saigon until 1976, and many people still use that name.' },
  { id: 'MMR', city: 'Yangon', wiki: 'Yangon', at: [96.16, 16.795], pop: '5.2 million people in its urban area (2014 census).', note: 'Yangon was the capital until 2006, when the government moved to Naypyidaw.' },
  { id: 'KAZ', city: 'Almaty', wiki: 'Almaty', at: [76.95, 43.233], pop: 'About 2.35 million people (2026 estimate).', note: 'Almaty was the capital until 1997, when it moved to Astana.' },
  { id: 'ARE', city: 'Dubai', wiki: 'Dubai', at: [55.271, 25.205], pop: 'About 3.9 million people (2025).' },
  // ---- Americas (7) ----
  { id: 'USA', city: 'New York City', wiki: 'New York City', at: [-74.006, 40.713], pop: '8.8 million people (2020 census).' },
  { id: 'BRA', city: 'São Paulo', wiki: 'São Paulo', at: [-46.633, -23.55], pop: '11.9 million people (2025).', note: 'Brasília was built in the 1950s to be the new capital, in place of Rio de Janeiro.' },
  { id: 'CAN', city: 'Toronto', wiki: 'Toronto', at: [-79.382, 43.652], pop: '2.8 million people (2021 census).' },
  { id: 'ECU', city: 'Guayaquil', wiki: 'Guayaquil', at: [-79.888, -2.19], pop: '2.65 million people (2022 census).' },
  { id: 'BOL', city: 'Santa Cruz de la Sierra', wiki: 'Santa Cruz de la Sierra', at: [-63.183, -17.8], pop: '1.6 million people (2024 census).', note: 'Bolivia has two capitals: Sucre, named in its constitution, and La Paz, where the government sits.' },
  { id: 'BLZ', city: 'Belize City', wiki: 'Belize City', at: [-88.189, 17.499], pop: 'About 75,600 people (2025 estimate).', note: 'Belize City was the capital until a hurricane in 1961; Belmopan was built inland to replace it.' },
  { id: 'TTO', city: 'Chaguanas', wiki: 'Chaguanas', at: [-61.4, 10.517], pop: '83,489 people (2011 census).' },
  // ---- Europe (4) ----
  { id: 'CHE', city: 'Zurich', wiki: 'Zurich', at: [8.541, 47.374], pop: '440,935 people (end of 2025).' },
  { id: 'MLT', city: 'St. Paul\'s Bay', wiki: 'St. Paul\'s Bay', at: [14.402, 35.948], pop: '38,844 people (July 2024), and over 60,000 in summer.' },
  { id: 'LIE', city: 'Schaan', wiki: 'Schaan', at: [9.51, 47.167], pop: '6,039 people (end of 2019).' },
  { id: 'SMR', city: 'Dogana', wiki: 'Dogana', at: [12.485, 43.975], pop: 'About 7,000 people.' },
  // ---- Oceania (3) ----
  { id: 'AUS', city: 'Sydney', wiki: 'Sydney', at: [151.21, -33.868], pop: '5.6 million people in Greater Sydney (2025).', note: 'Counted by metropolitan area, Sydney is the biggest; counted by the built-up urban area alone, Melbourne is slightly bigger.' },
  { id: 'NZL', city: 'Auckland', wiki: 'Auckland', at: [174.77, -36.85], pop: 'About 1.57 million people in its urban area (June 2026).' },
  { id: 'PLW', city: 'Koror', wiki: 'Koror City', at: [134.479, 7.342], pop: '12,676 people (2024), about half of Palau\'s population.', note: 'Koror was the capital until 2006, when it moved to Ngerulmud.' },
];
