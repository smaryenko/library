// A DAY AT THE CASTLE: a painted pop-up book, one day of castle life seen
// through a boy who lives there, from morning to the lanterns at night.
// Every spread is one painting cut into standing cards (assets/js/popup.js,
// art in assets/art/). No mechanisms: a tap plays small ambient motions.
// The caption sits under the book (shared assets/js/webgl-stage.js).
(function () {
  'use strict';
  const at = i => () => window.castleSpread(i);
  window.BOOK_PRERENDER = false;   // the WebGL placeholder must mount only when shown
  window.BOOK_PAGES = [
    { title: 'Market day', body: 'Early in the morning a boy climbed the hill path and looked up at the great castle. Today was market day!' },
    { title: 'At the gate', body: 'A cart of cabbages rolled up to the drawbridge, and a farmer drove his geese across. The boy brought a basket for the market.' },
    { title: 'The market', body: 'The square was full of bread, cloth, fruit and cheese. A juggler threw his balls high, and a minstrel played his lute.' },
    { title: 'The kitchen', body: 'In the castle kitchen the cook rolled pastry for the feast. The boy carried a warm pie, and the cat slept on.' },
    { title: 'The stables', body: 'In the courtyard the smith hammered at his forge. The boy stroked the white horse while a knight got ready to ride.' },
    { title: 'The tournament', body: 'Crowds cheered as two knights rode along the barrier. The boy waved his yellow scarf as hard as he could.' },
    { title: 'The feast', body: 'In the evening everyone came to the great hall to eat and dance. The minstrels played, and the boy danced too.' },
    { title: 'Lanterns', body: 'At night the lanterns rose over the castle like little moons. The long day was over. Goodnight, castle!' }
  ].map((p, i) => Object.assign(p, { layout: 'popup', build: at(i) }));
})();
