// AROUND THE WORLD: the places. Each one is a page: the little paper world
// turns to it, its landmark and pieces stand up in daylight; a tap turns it to
// night (and back). Art: assets/art/<art>.js (cut by tools/cut-globe.py),
// grounds: assets/art/ground-<ground>.js.
//   biome   which shared plants from the nature sheet join the place's own pieces
//   effect  the landmark's night touch: 'sparkle' | 'fireworks' | 'petals' | ''
//   glow    the landmark lights up at night
(function () {
  'use strict';
  window.GLOBE_PLACES = [
    { art: 'london', title: 'London, United Kingdom', body: 'Big Ben is not the tower: it is the name of the great bell inside it.', ground: 'streets', biome: 'city', glow: true, effect: '' },
    { art: 'amsterdam', title: 'Amsterdam, Netherlands', body: 'Amsterdam has about a hundred kilometres of canals, and more bikes than people.', ground: 'canals', biome: 'city', glow: true, effect: '' },
    { art: 'paris', title: 'Paris, France', body: 'The Eiffel Tower is painted again every seven years, by hand.', ground: 'meadow', biome: 'green', glow: true, effect: 'sparkle' },
    { art: 'prague', title: 'Prague, Czechia', body: 'The Astronomical Clock on the Old Town Hall has told the time for over 600 years.', ground: 'riverside', biome: 'city', glow: true, effect: 'sparkle' },
    { art: 'vienna', title: 'Vienna, Austria', body: 'St Stephen\u2019s roof is covered in thousands of coloured tiles. The giant wheel has turned since 1897.', ground: 'oldtown', biome: 'city', glow: true, effect: 'sparkle' },
    { art: 'budapest', title: 'Budapest, Hungary', body: 'The Parliament on the river Danube has 691 rooms.', ground: 'riverside', biome: 'city', glow: true, effect: '' },
    // ownTrees: copies of each of the place's own trees (default 3); trees / treeN: the shared
    // trees from the nature sheet and how many (default: the biome's). Kyiv: its chestnuts
    // (with the white candles) all round, few others; Japan: sakura everywhere, a few pines.
    { art: 'kyiv', title: 'Kyiv, Ukraine', body: 'St Michael\u2019s Monastery is famous for its sky-blue walls and golden domes.', ground: 'oldtown', biome: 'green', glow: true, effect: 'sparkle', ownTrees: 9, trees: [0, 1, 3], treeN: 6 },
    { art: 'rome', title: 'Rome, Italy', body: 'The Colosseum is almost 2,000 years old. It could hold about 50,000 people.', ground: 'mediterranean', biome: 'dry', glow: true, effect: '' },
    // groundTurn: the harbour print turned 90 degrees, its water in front of the landmark
    { art: 'malta', title: 'Valletta, Malta', body: 'Valletta is one of the smallest capital cities in Europe, built on a hill by the sea.', ground: 'harbour', groundTurn: true, biome: 'dry', glow: true, effect: 'fireworks' },
    { art: 'egypt', title: 'Giza, Egypt', body: 'The Great Pyramid is about 4,500 years old. The Sphinx guards it.', ground: 'desert', biome: 'desert', glow: true, effect: '' },
    { art: 'kenya', title: 'Kilimanjaro, Tanzania', body: 'Kilimanjaro is the highest mountain in Africa. There is snow on its top, near the equator.', ground: 'savanna', biome: 'dry', glow: false, effect: 'sparkle' },
    { art: 'india', title: 'Agra, India', body: 'The Taj Mahal is made of white marble that looks pink at dawn and gold at night.', ground: 'garden', biome: 'green', glow: true, effect: '' },
    { art: 'china', title: 'The Great Wall, China', body: 'The Great Wall winds over mountains for thousands of kilometres.', ground: 'terraces', biome: 'green', glow: true, effect: '' },
    { art: 'japan', title: 'Mount Fuji, Japan', body: 'Mount Fuji is the highest mountain in Japan. In spring the cherry trees bloom.', ground: 'park', biome: 'green', glow: false, effect: 'petals', ownTrees: 7, trees: [3, 4], treeN: 5 },
    { art: 'sydney', title: 'Sydney, Australia', body: 'The roofs of the Opera House are covered in more than a million tiles.', ground: 'harbour', groundTurn: true, biome: 'tropical', glow: true, effect: '' },
    { art: 'rio', title: 'Rio de Janeiro, Brazil', body: 'Christ the Redeemer stands on top of a mountain called Corcovado.', ground: 'jungle', biome: 'tropical', glow: true, effect: '' },
    { art: 'peru', title: 'Machu Picchu, Peru', body: 'Machu Picchu was built high in the Andes mountains more than 500 years ago.', ground: 'terraces', biome: 'dry', glow: false, effect: 'sparkle' },
    { art: 'newyork', title: 'New York, USA', body: 'The Statue of Liberty was a gift from France. Her torch lights up at night.', ground: 'harbour', biome: 'city', glow: true, effect: 'sparkle' }
  ];
  // shared plants from the nature sheet (piece indices), by biome. n: [trees, bushes, rocks].
  // Trees were doubled (the user: more trees round every landmark). They are ADDED after
  // everything else, so they take only free room and never push out another piece.
  window.GLOBE_BIOMES = {
    city: { trees: [0, 1, 2, 5], bushes: [11, 12, 22], rocks: [], n: [12, 8, 0] },
    green: { trees: [0, 1, 2, 3, 4, 5, 6], bushes: [11, 12, 13, 22, 19], rocks: [16, 23, 21], n: [20, 14, 4] },
    dry: { trees: [7, 8], bushes: [14, 15, 19, 20], rocks: [16, 17, 18], n: [12, 12, 6] },
    desert: { trees: [9, 10], bushes: [14, 15, 19], rocks: [17, 18], n: [7, 8, 6] },
    tropical: { trees: [9, 10, 0], bushes: [11, 13, 22], rocks: [16], n: [16, 14, 3] }
  };
})();
