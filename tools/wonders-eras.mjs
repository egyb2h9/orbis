// Famous places through time: the historical map each work or building is asked on, and the state it was made in.
// Keyed by Wikipedia title (as in wonders-list.mjs). Each uses the map closest to when it was made (for buildings,
// built) on which the state shown is the one it was really made in. The state was read off the map at the place's
// point (or the nearest land for points on the coast) and then checked by hand against the Wikipedia articles.
//   era: map key · id + map: the state's id and name on that map (the game skips the item if they stop matching)
//   name: how to name it in the answer, where the map's name needs explaining · alt: other answers that count
//   note: shown in the facts panel
// Left out, after checking:
//   works with no firm date, made over many centuries, older than 323 BCE or newer than 1990;
//   Shahnameh of Shah Tahmasp (made in Safavid Tabriz in the 1520s; the 1600 map shows Tabriz under Ottoman occupation);
//   Djenné terracottas (the map shows the Mali Empire, but Djenné is said to have resisted Mali's rule);
//   Lalibela (built under the Zagwe kings; the 1279 map already shows their successors);
//   Great Mosque of Kairouan and al-Qarawiyyin (the 1000 map shows later rulers than the ones who built them);
//   Lydenburg Heads (the 500 map shows Khoisan lands; the heads were made by Iron Age farming people);
//   to keep Europe from outweighing the rest (as in today's lists), six European items that repeat a country:
//   Eiffel Tower, Sagrada Família, Las Meninas, The Child's Bath, Judith Leyster's Self-portrait, Winter Palace;
//   Royal Palaces of Abomey (the 1715 map has no Dahomey); Haʻamonga ʻa Maui (no state on the 1279 map).
export const THEN = {
  // art
  'Benin Bronzes': { era: '1600', id: '1600.100', map: 'Kingdom of Benin', alt: ['Benin', 'Benin Empire', 'Edo'], note: 'The Kingdom of Benin was in what is now southern Nigeria, not in the modern country of Benin.' },
  'Virgil Mosaic': { era: 'bc1', id: 'bc1.42', map: 'Roman Empire', alt: ['Rome', 'Roman'], note: 'Made in the 200s CE in Hadrumetum (now Sousse, Tunisia), in the Roman province of Africa. This map shows the empire about two centuries earlier.' },
  'Garima Gospels': { era: '500', id: '500.12', map: 'Kingdom of Axum', alt: ['Aksum', 'Axum', 'Kingdom of Aksum', 'Aksumite Empire'] },
  'The Great Wave off Kanagawa': { era: '1815', id: '1815.135', map: 'Japan', alt: ['Tokugawa Shogunate', 'Edo Japan'] },
  'Katsushika Ōi': { era: '1815', id: '1815.135', map: 'Japan', alt: ['Tokugawa Shogunate', 'Edo Japan'] },
  'Along the River During the Qingming Festival': { era: '1000', id: '1000.73', map: 'Northern Song', alt: ['Song', 'Song dynasty', 'Song China', 'China'] },
  'Terracotta Army': { era: 'bc323', id: 'bc323.24', map: 'Qin', alt: ['State of Qin', 'Qin dynasty', 'China'], note: 'Made about 210 BCE for Qin Shi Huang, the king of Qin who united China. This map shows Qin about a century earlier, before it conquered the other states.' },
  'Shin Saimdang': { era: '1600', id: '1600.65', map: 'Joseon', alt: ['Korea', 'Joseon Korea', 'Joseon dynasty'] },
  'Three Girls (painting)': { era: '1938', id: '1938.142', map: 'British India', alt: ['India'] },
  'Mona Lisa': { era: '1492', id: '1492.28', map: 'Republic of Florence', alt: ['Florence'], note: 'Leonardo began it in Florence in 1503 and kept working on it for years, later in France.' },
  'Judith Slaying Holofernes (Artemisia Gentileschi, Florence)': { era: '1600', id: '1600.71', map: 'Grand Duchy of Tuscany', alt: ['Tuscany', 'Florence'] },
  'The Starry Night': { era: '1880', id: '1880.38', map: 'France' },
  'The Cradle (Morisot)': { era: '1880', id: '1880.38', map: 'France' },
  'The Scream': { era: '1900', id: '1900.53', map: 'Sweden-Norway', alt: ['Norway'], note: 'Norway was its own kingdom, but shared a king with Sweden until 1905.' },
  'Hilma af Klint': { era: '1914', id: '1914.55', map: 'Sweden' },
  'Girl with a Pearl Earring': { era: '1715', id: '1715.109', map: 'Dutch Republic', alt: ['Netherlands', 'Holland', 'United Provinces'] },
  'Käthe Kollwitz': { era: '1900', id: '1900.43', map: 'German Empire', alt: ['Germany', 'Prussia'] },
  'Aztec sun stone': { era: '1492', id: '1492.103', map: 'Aztec Triple Alliance', alt: ['Aztec Empire', 'Aztecs', 'Aztec', 'Mexica', 'Triple Alliance'] },
  'Twelve Prophets of Aleijadinho': { era: '1815', id: '1815.16', map: 'Viceroyalty of Brazil', alt: ['Brazil', 'Portuguese Brazil'], note: 'Brazil was a Portuguese colony when they were carved.' },
  'American Gothic': { era: '1938', id: '1938.0', map: 'United States' },
  'Harriet Powers': { era: '1880', id: '1880.128', map: 'United States of America', alt: ['United States', 'USA'] },
  'Emily Carr': { era: '1920', id: '1920.4', map: 'Canada' },
  // architecture
  'Great Mosque of Djenné': { era: '1900', id: '1900.60', map: 'French West Africa', alt: ['French Sudan'], note: 'Rebuilt in 1907, when Djenné was under French colonial rule.' },
  'Kilwa Kisiwani': { era: '1279', id: '1279.125', map: 'Swahili city-states', name: 'the Kilwa Sultanate, one of the Swahili city-states', alt: ['Kilwa', 'Kilwa Sultanate', 'Swahili', 'Swahili coast'], note: 'Its great mosque and palace were built between the 1000s and 1300s, when Kilwa was one of the richest Swahili trading cities.' },
  'Great Zimbabwe': { era: '1279', id: '1279.124', map: 'Great Zimbabwe', alt: ['Kingdom of Zimbabwe', 'Zimbabwe'] },
  'Taj Mahal': { era: '1600', id: '1600.61', map: 'Mughal Empire', alt: ['Mughals', 'Mughal'] },
  "Humayun's tomb": { era: '1600', id: '1600.61', map: 'Mughal Empire', alt: ['Mughals', 'Mughal'] },
  'Rani ki Vav': { era: '1000', id: '1000.48', map: 'Chaulukya Dynasty', alt: ['Chaulukya', 'Chaulukyas', 'Solanki', 'Solankis'] },
  'Summer Palace': { era: '1880', id: '1880.108', map: 'Manchu Empire', name: 'Qing China', alt: ['Qing', 'Qing dynasty', 'Qing Empire', 'China', 'Manchu'], note: 'This map calls the Qing dynasty\'s empire the Manchu Empire.' },
  'Angkor Wat': { era: '1000', id: '1000.15', map: 'Khmer Empire', alt: ['Khmer', 'Angkor', 'Cambodia'] },
  'Himeji Castle': { era: '1715', id: '1715.9', map: 'Tokugawa Shogunate', alt: ['Japan', 'Tokugawa Japan'] },
  'Hagia Sophia': { era: '500', id: '500.40', map: 'Eastern Roman Empire', alt: ['Byzantine Empire', 'Byzantium', 'Roman Empire', 'Eastern Roman'] },
  'Colosseum': { era: 'bc1', id: 'bc1.42', map: 'Roman Empire', alt: ['Rome', 'Roman'] },
  'Parthenon': { era: 'bc323', id: 'bc323.28', map: 'Athenian Coalition', name: 'Athens', alt: ['Athens', 'Athenian', 'Delian League'], note: 'Built by the city-state of Athens in 447–432 BCE. On this map of 323 BCE, Athens leads a coalition of Greek cities against Macedon.' },
  'Alhambra': { era: '1279', id: '1279.32', map: 'Emirate of Granada', alt: ['Granada', 'Nasrid', 'Nasrid Emirate', 'Nasrid Granada'] },
  'Château de Chenonceau': { era: '1492', id: '1492.106', map: 'Kingdom of France', alt: ['France'] },
  'Schönbrunn Palace': { era: '1715', id: '1715.115', map: 'Habsburg Monarchy', alt: ['Austria', 'Habsburg', 'Habsburgs', 'Habsburg Empire'] },
  'E-1027': { era: '1920', id: '1920.40', map: 'France' },
  'Machu Picchu': { era: '1492', id: '1492.77', map: 'Inca Empire', alt: ['Inca', 'Incas', 'Tawantinsuyu'] },
  'Christ the Redeemer (statue)': { era: '1920', id: '1920.30', map: 'Brazil' },
  'São Paulo Museum of Art': { era: '1975', id: '1975.27', map: 'Brazil' },
  'Fallingwater': { era: '1938', id: '1938.0', map: 'United States' },
  'Hearst Castle': { era: '1938', id: '1938.0', map: 'United States' },
  'Sanctuary of Las Lajas': { era: '1938', id: '1938.23', map: 'Colombia' },
  'Habitat 67': { era: '1960', id: '1960.2', map: 'Canada' },
  'Monastery of Santa Catalina de Siena, Arequipa': { era: '1600', id: '1600.92', map: 'Spanish Empire', alt: ['Spain', 'Viceroyalty of Peru'], note: 'Arequipa was part of the Viceroyalty of Peru, ruled by Spain.' },
  'Sydney Opera House': { era: '1975', id: '1975.154', map: 'Australia' },
};
