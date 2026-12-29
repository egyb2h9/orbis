// Quiz "Dinosaurs" (DQ in index.html): hints and follow-up facts checked 2026-12-28 against the English Wikipedia article of each animal named, and "Dinosaur" for 1842; wrong countries checked against tools/fossils-source.json.
// Builds data/fossils.json: the dinosaurs and other fossils of "Pangaea to today".
//   node tools/fossils-build.mjs
// Places: the Paleobiology Database, paleobiodb.org (CC BY 4.0), downloaded 2026-12-28. tools/fossils-source.json holds every record of the 69 names:
//   [name, name as identified (empty: same as accepted), accepted name, oldest, youngest (million years), country, lon, lat, record number].
// Dates, countries and facts: the introduction (and dating box) of each English Wikipedia article, read 2026-12-28, compared with the database.
// A record is used only if (1) it was named without a doubt sign (cf., aff., ?, quotes); (2) its country is one the article also gives, so odd ones fall away:
//   Coelophysis in Japan and California (ice age: another animal of that name), Plateosaurus in Greenland, Stegosaurus in China, Velociraptor in Canada, Brachiosaurus in Tanzania (now Giraffatitan), Carcharodontosaurus in Egypt (now Tameryraptor) and Niger (perhaps another animal)...;
//   (3) its rock can be of the animal's own time; (4) it is of the named species, where old finds were lumped together (Megalosaurus, Iguanodon).
// Left out: Magyarosaurus, Balaur and Struthiosaurus (Romania, 71 to 66 million years ago): the PALEOMAP piece under the finds goes back only 65 million years. Phuwiangosaurus: article and database disagree on its age.
import fs from 'node:fs';
const root = new URL('../', import.meta.url), read = (f) => JSON.parse(fs.readFileSync(new URL(f, root), 'utf8')), S = read('tools/fossils-source.json'), C = Object.fromEntries(read('data/countries.json').map((c) => [c.id, c]));
const ISO = { ZA: 'ZAF', ZW: 'ZWE', LS: 'LSO', EG: 'EGY', MA: 'MAR', NE: 'NER', TZ: 'TZA', MG: 'MDG', MN: 'MNG', CN: 'CHN', RU: 'RUS', TH: 'THA', IN: 'IND', JP: 'JPN', DE: 'DEU', FR: 'FRA', CH: 'CHE', UK: 'GBR', BE: 'BEL', ES: 'ESP', US: 'USA', PT: 'PRT', CA: 'CAN', AR: 'ARG', AU: 'AUS', AQ: 'ATA', NA: 'NAM', BR: 'BRA', UY: 'URY', ZM: 'ZMB', MZ: 'MOZ', BW: 'BWA', DZ: 'DZA', KR: 'KOR' };
// [name, group, from, to, moment shown, countries, what it was, one fact, extra: species, oldest record allowed, spacing of dots in degrees]
const L = [
  ['Massospondylus', 'Africa', 201, 184, 195, 'ZA LS ZW', 'an early relative of the giant long-necked dinosaurs', 'It was one of the first dinosaurs ever named, in 1854.'],
  ['Suchomimus', 'Africa', 112, 112, 112, 'NE', 'a large hunter that ate mostly fish', 'Its name means "crocodile mimic", after its long, narrow snout.'],
  ['Spinosaurus', 'Africa', 100, 94, 97, 'EG MA NE', 'a huge meat-eater with tall spines on its back', 'The first bones, found in Egypt in 1912, were destroyed in World War II.'],
  ['Giraffatitan', 'Africa', 150, 145, 148, 'TZ', 'a giant long-necked plant-eater', 'Its name means "titanic giraffe".'],
  ['Nigersaurus', 'Africa', 115, 105, 112, 'NE', 'a plant-eater with a wide muzzle', 'It had more than 500 teeth and replaced them about every 14 days.'],
  ['Ouranosaurus', 'Africa', 121, 113, 116, 'NE', 'a plant-eater about 7 to 8 metres long', 'Its full name can be read as "brave lizard from Niger".'],
  ['Majungasaurus', 'Africa', 70, 66, 68, 'MG', 'a meat-eater with one rounded horn on its head', 'Its closest known relatives lived in India, not in mainland Africa.'],
  ['Carcharodontosaurus', 'Africa', 100, 94, 97, 'MA DZ', 'a giant meat-eater', 'Its name means "shark-toothed lizard".'],
  ['Kentrosaurus', 'Africa', 152, 152, 152, 'TZ', 'a plant-eater with plates on its neck and back and long spikes on its tail', 'It was a close relative of Stegosaurus.'],
  ['Heterodontosaurus', 'Africa', 200, 190, 195, 'ZA', 'a small dinosaur, between 1 and 2 metres long', 'Its name means "different toothed lizard": it had three kinds of teeth, including tusks.'],
  ['Vulcanodon', 'Africa', 199, 188, 194, 'ZW', 'a long-necked plant-eater about 11 metres long', 'It is one of the most primitive members known of the group of long-necked giants.'],
  ['Velociraptor', 'Asia', 75, 71, 74, 'MN CN', 'a feathered meat-eater the size of a turkey', 'One famous fossil shows it locked in a fight with a Protoceratops.'],
  ['Therizinosaurus', 'Asia', 72, 66, 70, 'MN', 'a very large long-necked dinosaur that ate plants', 'Its claws were over 50 centimetres long, the longest known of any land animal.'],
  ['Protoceratops', 'Asia', 75, 71, 74, 'MN CN', 'a small plant-eater with a neck frill and a beak', 'One famous fossil shows it locked in a fight with a Velociraptor.'],
  ['Psittacosaurus', 'Asia', 125, 105, 118, 'CN MN RU TH', 'a small plant-eater with a parrot-like beak', 'Hundreds of them have been found, from hatchlings to adults.'],
  ['Yutyrannus', 'Asia', 125, 125, 125, 'CN', 'a large meat-eater with feathers', 'It is the largest dinosaur whose fossils show the feathers themselves.'],
  ['Mamenchisaurus', 'Asia', 161, 114, 155, 'CN', 'a long-necked plant-eater', 'Its neck made up nearly half of its length.'],
  ['Barapasaurus', 'Asia', 199, 184, 192, 'IN', 'one of the earliest giant long-necked dinosaurs', 'About 300 of its bones have been found, from at least six animals. The age of the rock is debated.'],
  ['Rajasaurus', 'Asia', 69, 66, 67, 'IN', 'a meat-eater with a single horn', 'India was an island when it lived.'],
  ['Fukuiraptor', 'Asia', 125, 115, 118, 'JP', 'a medium-sized meat-eater', 'Its name means "thief of Fukui", after the place in Japan where it was found.'],
  ['Microraptor', 'Asia', 125, 120, 122, 'CN', 'a small dinosaur with four feathered wings', 'It may have used all four to glide.'],
  ['Oviraptor', 'Asia', 75, 71, 74, 'MN', 'a dinosaur with a beak', 'Its name means "egg thief", because it was found with a nest. Later finds showed that it was sitting on its own eggs.'],
  ['Tarbosaurus', 'Asia', 72, 66, 70, 'MN CN', 'a giant meat-eater, a close relative of Tyrannosaurus', 'For its size, it had the smallest arms of all the tyrannosaur family.'],
  ['Koreanosaurus', 'Asia', 81, 81, 81, 'KR', 'a small plant-eater', 'It probably dug burrows.'],
  ['Plateosaurus', 'Europe', 214, 204, 210, 'DE FR CH', 'an early plant-eater with a long neck', 'More than 100 skeletons have been found.'],
  ['Megalosaurus', 'Europe', 168, 165, 166, 'UK', 'a large meat-eater', 'In 1824 it became the first dinosaur to get a scientific name. Many finds elsewhere were given this name by mistake.', 'Megalosaurus bucklandii'],
  ['Iguanodon', 'Europe', 130, 120, 124, 'BE DE ES', 'a large plant-eater with spikes for thumbs', 'It was the second dinosaur ever named, in 1825. The English finds of that time are now thought to be other kinds.', 'Iguanodon bernissartensis'],
  ['Baryonyx', 'Europe', 130, 125, 127, 'UK', 'a meat-eater with a long, narrow snout', 'Its name means "heavy claw", for the very large claw on its first finger.'],
  ['Archaeopteryx', 'Europe', 151, 149, 150, 'DE', 'a feathered, bird-like dinosaur the size of a magpie', 'It had both broad wings and teeth. Europe was a group of islands in a warm sea.'],
  ['Compsognathus', 'Europe', 150, 150, 150, 'DE FR', 'a small, slender meat-eater', 'It is often called chicken-sized. Both good fossils had the remains of lizards in their bellies.'],
  ['Europasaurus', 'Europe', 154, 151, 152, 'DE', 'a small long-necked plant-eater, about 6 metres long', 'Its much larger ancestors were cut off on an island, and over time the animals became smaller.'],
  ['Concavenator', 'Europe', 125, 125, 125, 'ES', 'a meat-eater 5 to 6 metres long', 'Two very tall bones in front of its hips made a pointed crest on its back.'],
  ['Scelidosaurus', 'Europe', 193, 191, 192, 'UK', 'an early armoured plant-eater, about 4 metres long', 'It is one of the most completely known dinosaurs from Britain.'],
  ['Coelophysis', 'North America', 215, 201, 208, 'US', 'a small, slender meat-eater that ran on two legs', 'It is one of the dinosaurs with the most skeletons found.'],
  ['Dilophosaurus', 'North America', 195, 184, 186, 'US', 'a meat-eater with two crests on its head', 'It was the largest land animal known from North America in its time.'],
  ['Allosaurus', 'North America', 156, 143, 150, 'US PT', 'a large meat-eater', 'It is found on both sides of the Atlantic, which was still narrow then.'],
  ['Stegosaurus', 'North America', 155, 145, 150, 'US PT', 'a plant-eater with plates on its back and spikes on its tail', 'It is found on both sides of the Atlantic, which was still narrow then.', '', 0, undefined, 1],
  ['Brachiosaurus', 'North America', 156, 145, 150, 'US', 'a giant plant-eater with front legs longer than its back legs', 'Most pictures of it are really based on Giraffatitan, its relative from Tanzania.'],
  ['Diplodocus', 'North America', 152, 149, 150, 'US', 'a giant long-necked plant-eater', 'Its name means "double beam", after the shape of bones under its tail.'],
  ['Parasaurolophus', 'North America', 76.5, 73, 75, 'US CA', 'a large duck-billed plant-eater', 'It had a long, hollow crest curving back from its head, perhaps used to make sounds.'],
  ['Ankylosaurus', 'North America', 70, 66, 67, 'US CA', 'an armoured plant-eater with a club on its tail', 'It was one of the last dinosaurs, apart from birds.'],
  ['Pachycephalosaurus', 'North America', 70, 66, 67, 'US', 'a plant-eater that walked on two legs', 'The bone on top of its skull could be 22 centimetres thick.', '', 0, undefined, 0, /Stygimoloch|Dracorex/],
  ['Triceratops', 'North America', 69, 66, 67, 'US CA', 'a plant-eater with three horns and a bony frill', 'It was one of the last dinosaurs, apart from birds.', '', 72.5],
  ['Tyrannosaurus', 'North America', 69, 66, 67, 'US CA', 'a giant meat-eater, best known as T. rex', 'Its bite is thought to be the strongest of any land animal.', 'Tyrannosaurus rex', 72.5],
  ['Brontosaurus', 'North America', 156, 146, 150, 'US', 'a giant long-necked plant-eater', 'Its name means "thunder lizard". Some scientists still count it as the same animal as Apatosaurus.'],
  ['Deinonychus', 'North America', 115, 98, 108, 'US', 'a feathered meat-eater up to 3.4 metres long', 'Its name means "terrible claw". The "raptors" in the Jurassic Park films were based on it.'],
  ['Styracosaurus', 'North America', 75.5, 74.5, 75, 'CA', 'a horned plant-eater about 5 metres long', 'It had four to six long spikes on its neck frill and one large horn on its nose.'],
  ['Eoraptor', 'South America', 231, 228, 230, 'AR', 'a small, lightly built early dinosaur', 'It is one of the oldest dinosaurs known.'],
  ['Herrerasaurus', 'South America', 231, 229, 230, 'AR', 'an early meat-eater about 6 metres long', 'It is named after the rancher who found the first one.'],
  ['Argentinosaurus', 'South America', 110, 106, 108, 'AR', 'a giant long-necked plant-eater', 'It was one of the largest land animals of all time, perhaps 30 to 35 metres long.'],
  ['Patagotitan', 'South America', 111, 102, 106, 'AR', 'a giant long-necked plant-eater', 'It was about 31 metres long and may have weighed 50 to 60 tonnes.'],
  ['Giganotosaurus', 'South America', 111, 106, 108, 'AR', 'a giant meat-eater', 'It was about as large as Tyrannosaurus, but lived some 40 million years earlier.'],
  ['Carnotaurus', 'South America', 69, 66, 67, 'AR', 'a meat-eater with two thick horns above its eyes', 'Its one known skeleton came with prints of its scaly skin.'],
  ['Amargasaurus', 'South America', 130, 120, 125, 'AR', 'a long-necked plant-eater', 'It had two rows of tall spines down its neck and back, taller than on any other long-necked dinosaur known.'],
  ['Irritator', 'South America', 113, 110, 112, 'BR', 'a meat-eater with a long snout, a relative of Spinosaurus', 'It was named for the irritation scientists felt when they found that fossil dealers had altered its skull.'],
  ['Saltasaurus', 'South America', 70, 68, 69, 'AR', 'a small long-necked plant-eater', 'It was the first long-necked dinosaur found to have bony armour in its skin.'],
  ['Staurikosaurus', 'South America', 233, 228, 230, 'BR', 'a small meat-eater about 2 metres long', 'It is one of the earliest dinosaurs known. Its name means "Southern Cross lizard".'],
  ['Muttaburrasaurus', 'Australia and Antarctica', 106, 94, 103, 'AU', 'a plant-eater', 'It is named after Muttaburra and is the fossil emblem of Queensland.'],
  ['Australovenator', 'Australia and Antarctica', 95, 95, 95, 'AU', 'a meat-eater about 6 metres long', 'Its name means "southern hunter".'],
  ['Leaellynasaura', 'Australia and Antarctica', 118, 110, 112, 'AU', 'a small plant-eater', 'It is named after Leaellyn Rich, the daughter of the scientists who found it.'],
  ['Cryolophosaurus', 'Australia and Antarctica', 195, 182, 190, 'AQ', 'a large meat-eater with a crest across its head', 'It was the first meat-eating dinosaur found in Antarctica.'],
  ['Diamantinasaurus', 'Australia and Antarctica', 94, 94, 94, 'AU', 'a long-necked plant-eater', 'Its full name, Diamantinasaurus matildae, comes from the Diamantina River and the song "Waltzing Matilda".'],
  ['Kunbarrasaurus', 'Australia and Antarctica', 105, 100, 102, 'AU', 'a small armoured plant-eater, about 3 metres long', 'Its name means "shield lizard". Its skeleton is one of the most complete from Australia.'],
  ['Antarctopelta', 'Australia and Antarctica', 73, 73, 73, 'AQ', 'an armoured plant-eater', 'It was found in 1986 on James Ross Island, and is the only ankylosaur known from Antarctica.'],
  ['Glacialisaurus', 'Australia and Antarctica', 186, 182, 184, 'AQ', 'a plant-eater about 6 metres long', 'It is known only from bones of the foot and ankle and one thigh bone.'],
  ['Mesosaurus', 'Clues to Pangaea', 290, 275, 283, 'BR UY NA ZA', 'a small swimming reptile, not a dinosaur', 'It is found on both sides of the South Atlantic. Alfred Wegener used it as evidence that the continents had moved.'],
  ['Lystrosaurus', 'Clues to Pangaea', 253, 248, 250, 'ZA IN AQ CN RU', 'a plant-eater with two tusks, not a dinosaur', 'It lived through the greatest extinction known, 252 million years ago, and spread across the joined-up land.', '', 255],
  ['Cynognathus', 'Clues to Pangaea', 247, 237, 243, 'ZA NA AR AQ', 'a meat-eater related to mammals, not a dinosaur', 'It is found on lands now split by the South Atlantic and the Southern Ocean.'],
  ['Glossopteris', 'Clues to Pangaea', 299, 252, 265, 'ZA ZW ZM MZ TZ BW MG IN AU AQ AR BR', 'a kind of tree with tongue-shaped leaves', 'Its leaves are found across the southern lands, which helped to show that they were once joined as Gondwana.', '', 300, 2],
];
const BAD = new Set([719964]); // Styracosaurus: the record says Alberta, its coordinates are in Montana
const out = [];
for (const [name, group, from, to, t, lands, what, fact, species, oldest, gap = 0.6, cfOk, not] of L) {
  const cc = lands.split(' '), R = S.filter((r) => r[0] === name), use = R.filter((r) => !BAD.has(+r[8]) && cc.includes(r[5]) && !not?.test(r[1]) && (!/cf\.|aff\.|\?|"|informal/.test(r[1]) || (cfOk && r[5] === 'PT' && !/\?/.test(r[1]))) && r[3] >= to - 1 && r[4] <= from + 1 && r[3] - r[4] < (name === 'Glossopteris' ? 50 : 36) && (!species || r[2] === species) && (!oldest || r[3] <= oldest)), at = [];
  for (const r of use) if (!at.some((a) => Math.hypot((a[0] - r[6]) * Math.cos((r[7] * Math.PI) / 180), a[1] - r[7]) < gap)) at.push([+r[6].toFixed(2), +r[7].toFixed(2)]);
  for (const c of cc) { if (!C[ISO[c]]) throw new Error('no country ' + c); if (!use.some((r) => r[5] === c)) throw new Error(`${name}: no sound record in ${c}`); }
  if (t > from || t < to) throw new Error(name + ': moment outside its time');
  out.push({ name, group, from, to, t, lands: cc.map((c) => ISO[c]), what, fact, at }); console.log(name, `${use.length} of ${R.length} records, ${at.length} dots`, cc.map((c) => c + use.filter((r) => r[5] === c).length).join(' '));
}
fs.writeFileSync(new URL('data/fossils.json', root), '[\n' + out.map((r) => JSON.stringify(r)).join(',\n') + '\n]\n'); console.log(out.length, 'fossils,', Math.round(fs.statSync(new URL('data/fossils.json', root)).size / 1024), 'KB');
