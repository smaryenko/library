// UP, UP, DELIVERY!: one tall tower, ten floors and a roof. The delivery man takes a
// birthday present up to the girl's party on the roof; every floor on the way is a
// jigsaw (assets/js/jigsaw.js) cut from that floor's picture. No page turns: the
// whole book is one scene (window.BOOK_SCENE, the city-book pattern) drawn on its
// own full-stage layer (assets/js/tower.js, body.dl-up, like rocketcat's comic).
//
// Per floor:
//   img     picture in img/ (+ the sprites cut out of it, see tools/cut/delivery.json)
//   text    the read-aloud caption (also the screen-reader body)
//   stand   where the delivery man waits (fractions of the floor, feet)
//   foot / top   the bottom and the top of the staircase he climbs
//   sprites animation per cut-out (classes in delivery.css)
//   fx      code effects over the picture (assets/js/effects.js)
// All positions are estimates by eye from gridded views (no-checks rule).
(function () {
  'use strict';
  window.BOOK_PRERENDER = false;
  const F = window.DELIVERY_FLOORS = [
    { id: 'street', title: 'A present to deliver', puzzle: false, manH: 0.36,
      text: 'Ding-dong! The delivery man has a birthday present for the girl at the very top of the tower. Pick a parcel: the small one makes easy puzzles with 6 pieces, the middle one 12 pieces, and the big one hard puzzles with 24 pieces.',
      stand: [0.53, 0.875], foot: [0.50, 0.80], top: [0.50, 0.70],
      sprites: { pigeon: 'peck' },
      fx: [['glow', 0.678, 0.42, 0.090, '#ffd27a'], ['glow', 0.24, 0.55, 0.075, '#ffcf80'], ['glow', 0.80, 0.55, 0.075, '#ffcf80']] },
    { id: 'lobby', title: 'The lobby',
      text: 'The porter says hello, and the cat is fast asleep. Oh no, the picture is in pieces! Can you fix it?',
      stand: [0.62, 0.89], foot: [0.20, 0.80], top: [0.33, 0.20],
      sprites: { cat: 'breathe' },
      fx: [['glow', 0.82, 0.37, 0.075, '#ffe7a0'], ['glow', 0.535, 0.40, 0.090, '#fff4d0']] },
    { id: 'jungle', title: 'The jungle room',
      text: 'Up the stairs is a jungle! The parrot squawks and the waterfall splashes. Fix the picture to go on.',
      stand: [0.40, 0.90], foot: [0.16, 0.82], top: [0.30, 0.20],
      sprites: { parrot: 'bob' },
      fx: [['beams', 0.42, 0.0, 0.40], ['shimmer', 0.64, 0.40, 0.08, 0.24], ['shimmer', 0.36, 0.78, 0.36, 0.14],
        ['butterfly', 0.62, 0.36], ['butterfly', 0.54, 0.49], ['butterfly', 0.57, 0.53], ['drops', 0.77, 0.66]] },
    { id: 'kitchen', title: 'The kitchen',
      text: 'Mmm, something smells good! The cook is baking bread. Put the kitchen back together.',
      stand: [0.42, 0.92], foot: [0.17, 0.84], top: [0.28, 0.18],
      sprites: { pans: 'swing' },
      fx: [['fire', 0.835, 0.57, 0.05], ['steam', 0.33, 0.52], ['steam', 0.36, 0.30]] },
    { id: 'library', title: 'The library',
      text: 'Shh! This is the library. The books fly about and the owl is watching. Can you fix it?',
      stand: [0.42, 0.90], foot: [0.22, 0.86], top: [0.06, 0.20],
      sprites: { owl: 'blink' },
      fx: [['glow', 0.63, 0.545, 0.090, '#9dff9a'], ['flutter', 0.50, 0.27], ['flutter', 0.58, 0.35], ['flutter', 0.63, 0.26], ['glow', 0.67, 0.42, 0.150, '#fff3cf']] },
    { id: 'music', title: 'The music hall',
      text: 'Listen! The cello plays and the notes light up. Fix the picture so the music can go on.',
      stand: [0.40, 0.90], foot: [0.18, 0.84], top: [0.30, 0.20],
      sprites: {},
      fx: [['glow', 0.785, 0.29, 0.090, '#ffb43a'], ['glow', 0.84, 0.33, 0.075, '#5aa8ff'], ['glow', 0.90, 0.30, 0.075, '#ff6ad8'],
        ['spot', 0.70, 0.80, 0.140], ['spot', 0.86, 0.86, 0.168], ['notes', 0.47, 0.52], ['notes', 0.82, 0.38]] },
    { id: 'snow', title: 'The snow room',
      text: 'Brrr! It is snowing inside! A penguin slides across the ice. Fix the picture, quick!',
      stand: [0.42, 0.92], foot: [0.18, 0.86], top: [0.32, 0.16],
      sprites: { penguin: 'slide' },
      fx: [['snow'], ['glint', 0.43, 0.30], ['glint', 0.86, 0.28]] },
    { id: 'workshop', title: 'The workshop',
      text: 'Clank, whirr! The gears turn and a robot says hello. Put the workshop back together.',
      stand: [0.40, 0.92], foot: [0.18, 0.84], top: [0.30, 0.18],
      sprites: { gear: 'spin' },
      fx: [['steam', 0.635, 0.26], ['glow', 0.805, 0.53, 0.038, '#7fe8ff']] },
    { id: 'toys', title: 'The toy room',
      text: 'So many toys! A top spins and a balloon floats up high. Fix the picture to keep going.',
      stand: [0.44, 0.92], foot: [0.18, 0.80], top: [0.30, 0.16],
      sprites: { balloon: 'sway', top: 'wobble' },
      fx: [['glow', 0.90, 0.40, 0.120, '#fff0c0']] },
    { id: 'observatory', title: 'The observatory',
      text: 'Look up! The planets swing above the big telescope. One more puzzle, then the roof!',
      stand: [0.40, 0.92], foot: [0.16, 0.84], top: [0.27, 0.18],
      sprites: { saturn: 'swing', jupiter: 'swing' },
      fx: [['glint', 0.60, 0.23], ['twinkle', 0.30, 0.75, 0.40, 0.16], ['glow', 0.86, 0.46, 0.150, '#dff2ff']] },
    { id: 'rooftop', title: 'Happy birthday!', puzzle: false, manH: 0.5,
      text: 'Surprise! The girl opens her present. It is a kite, and up, up, up it flies! Happy birthday!',
      stand: [0.38, 0.86], foot: [0.18, 0.79], top: [0.18, 0.70], give: [0.40, 0.86], box: [0.78, 0.80],
      sprites: { balloons1: 'bob', balloons2: 'bob' },
      fx: [['bunting', 0.0, 0.34, 1.0, 0.12]] }
  ];
  window.BOOK_PAGES = F.map(f => ({ title: f.title, body: f.text, layout: 'popup' }));
  window.BOOK_SCENE = {
    mount: host => window.DeliveryTower.mount(host),
    show: (i, o) => window.DeliveryTower.show(i, o),
    play: i => window.DeliveryTower.play(i),
    tilt: () => {}
  };
})();
