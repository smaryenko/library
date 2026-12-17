// THE LITTLE DETECTIVE: a hidden-object book, told like a Sherlock Holmes
// case. At midnight the birthday cake vanishes from the bakery. Each clue
// is a small deduction that leads to the next place, and the clues hint at
// the twist (a present, candles, a disguise, a note "someone wants to be
// followed"): friends took the cake for a surprise party and laid the trail
// for the detective. Each page: what the last clue tells us, in under ten
// words (longer text pushes the title off the page on a phone). No names: the reader is
// the detective. Texts stay short (they must fit beside the table on a phone).
// Page 1 opens the story (no puzzle, an abstract picture); pages 2-11 are a
// table to search (assets/js/detective.js + objects.js; minigame.js kind
// 'find'), a new layout on every load; page 12 is the party.
(function () {
  'use strict';
  const find = (id, set, title, body, prompt, hint) => ({
    id, title, body,
    task: () => ({ kind: 'find', prompt, hint }),
    build: () => window.buildDetective(set, id)
  });
  // prerender ON: detective.js builds the next page hidden and starts it at the turn
  window.BOOK_PAGES = [
    { id: 'start', title: 'The missing cake', build: () => window.buildDetectiveScene('intro'),
      body: 'Midnight. The birthday cake has vanished! Only footprints remain.' },
    find('bakery', 'bakery', 'The bakery', 'The thief dropped something. Drag the glass, tap the clue.',
      'Find the train ticket', 'A small paper ticket with a train on it.'),
    find('station', 'station', 'The station', 'A ticket. The thief came by train!',
      'Find the red ribbon', 'Curly and red.'),
    find('park', 'park', 'The park', 'A ribbon. A present for whom?',
      'Find the birthday candle', 'Blue and white stripes.'),
    find('partyshop', 'partyshop', 'The party shop', 'A candle! Who steals a cake, then buys candles?',
      'Find the gold key with a tag', 'Gold, with a paper tag.'),
    find('harbour', 'harbour', 'The harbour', 'The key\u2019s tag says: \u201cBoat shed\u201d.',
      'Find the blue feather', 'Bright blue, not grey or white.'),
    find('fair', 'fair', 'The fair', 'A hat feather. The thief is in disguise!',
      'Find the map piece', 'A torn piece of an old map.'),
    find('museum', 'museum', 'The museum', 'The map\u2019s red cross marks the museum.',
      'Find the library card', 'Bright blue, with a white book on it.'),
    find('library', 'library', 'The library', 'A card, no name. Someone wants to be followed!',
      'Find the dog\u2019s ball', 'A yellow tennis ball with white lines.'),
    find('garden', 'garden', 'The garden', 'A wet ball. Paw prints lead to the garden.',
      'Find the star envelope', 'White, with a gold star.'),
    find('townhall', 'townhall', 'The town hall', 'A note: \u201cTown hall, eight o\u2019clock.\u201d',
      'Find the slice of cake', 'Cake with a strawberry, on a white plate.'),
    { id: 'surprise', title: 'Surprise!', build: () => window.buildDetectiveScene('ending'),
      body: 'Your friends took it for a party. Case closed!' }
  ];
})();
