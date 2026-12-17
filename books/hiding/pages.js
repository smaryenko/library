// WHO IS HIDING? Twelve scratch-off pages: each animal hides another one (or
// its other coat) under its fur; rub it with a finger to find out. Then the
// text changes to a fact. Pictures: generated before / after pairs cut by
// tools/scratch-pair.py (assets/art/<key>.js); the page itself:
// assets/js/scratch.js.
(function () {
  'use strict';
  // prerender ON: scratch.js builds the next page hidden and shows it at the turn
  window.BOOK_KEEP_PREV = false;   // a page gone back to starts fresh (fur + caption)
  // found: the page title once the hidden animal is scratched free
  const P = (key, title, intro, fact, alt, found) => ({
    key, title, intro, fact, alt, found,
    bodyHtml: `<span data-scratch-text>${intro}</span>`,
    build: () => window.buildScratch(key)
  });
  window.BOOK_PAGES = [
    P('zebra', 'A brown horse', 'A brown horse stands in the meadow. Rub its coat. Is it really a horse?',
      'It is a <b>zebra</b>! No two zebras have the same stripes.', 'A brown horse in a green meadow', 'A zebra'),
    P('tiger', 'A ginger cat', 'A ginger cat walks through the long grass. Rub its fur. Who is it?',
      'It is a <b>tiger</b>! A tiger\u2019s skin is striped too, not just its fur.', 'A ginger cat walking through tall grass', 'A tiger'),
    P('dalmatian', 'A white puppy', 'A white puppy plays on the lawn. Rub its coat. What is hiding?',
      'A <b>Dalmatian</b>! Dalmatian puppies are born all white. Their spots come later.', 'A white puppy on a lawn', 'A Dalmatian'),
    P('cow', 'A white cow', 'A white cow stands by the fence. Rub her coat. What do you see?',
      'Black <b>patches</b>! Every cow like this has her own pattern of patches.', 'A white cow by a wooden fence', 'A black and white cow'),
    P('panda', 'A white bear', 'A white bear sits in the bamboo forest. Rub its fur. Who is it?',
      'A giant <b>panda</b>! Pandas spend most of the day eating bamboo.', 'A white bear sitting in a bamboo forest', 'A giant panda'),
    P('flamingo', 'A grey bird', 'A grey bird stands on one leg in the water. Rub its feathers.',
      'A pink <b>flamingo</b>! Flamingos turn pink from the food they eat.', 'A pale grey flamingo standing in a lagoon', 'A pink flamingo'),
    P('peacock', 'A brown bird', 'A brown bird walks on the grass. Rub it. What is hiding behind it?',
      'A <b>peacock</b> with its tail fan! Only the male has the long tail with eye spots.', 'A brown peahen on a lawn', 'A peacock'),
    P('chameleon', 'A green lizard', 'A green lizard holds on to a branch. Rub its skin. What happens?',
      'It is a <b>chameleon</b>! Chameleons change colour to show how they feel, and to warm up or cool down.', 'A green chameleon on a branch', 'A chameleon'),
    P('arcticfox', 'A grey fox', 'A grey fox stands on the rocks. Rub its fur. What will it look like in winter?',
      'Snow white! The <b>arctic fox</b> grows a thick white coat for winter, so it hides in the snow.', 'A grey-brown arctic fox on rocks', 'An arctic fox in winter'),
    P('fawn', 'A young deer', 'A young deer stands in the forest. Rub its back. What is hiding there?',
      '<b>Spots</b>! A baby deer, a fawn, has white spots that help it hide. They fade as it grows.', 'A young deer in a forest clearing', 'A spotted fawn'),
    P('clownfish', 'An orange fish', 'An orange fish swims over the coral. Rub its scales. Who is it?',
      'A <b>clownfish</b>! Clownfish live in sea anemones. The anemone\u2019s stinging arms keep them safe.', 'An orange fish over a coral reef', 'A clownfish'),
    P('leopard', 'A black cat', 'A black panther rests on a branch. Rub its fur. Is it really all black?',
      'Spots! A black panther is a <b>leopard</b> with dark fur. Its spots are still there.', 'A black panther lying on a tree branch', 'A leopard')
  ];
})();
