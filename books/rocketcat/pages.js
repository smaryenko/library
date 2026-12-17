// ROCKET CAT: eight comic pages (assets/js/story.js), each a full comic page in
// panels on its own layer over the stage (assets/js/comic.js). Space / Enter / a
// tap read it panel by panel; after the whole page the next press turns it.
(function () {
  'use strict';
  // prerender ON: comic.js builds the next page hidden and shows it at the turn
  window.BOOK_KEEP_PREV = false;   // the layer is rebuilt on a turn back anyway
  window.BOOK_PAGES = [
    { title: 'The ball goes to the Moon', body: 'One sunny morning the cat bats her red ball so hard that it flies all the way to the Moon. She has an idea.' },
    { title: 'Let\u2019s build a rocket', body: 'Her friends come to help: the mouse draws a plan, the dog brings a big box, the bird paints stars. Ready!' },
    { title: 'Lift-off', body: 'Everyone climbs in. 3... 2... 1... WHOOOOSH!' },
    { title: 'Up through the sky', body: 'Through the clouds, past a plane and some very surprised geese, and into space.' },
    { title: 'Floating in space', body: 'Everyone floats! The mouse sees the Earth, the dog chases his bone, a satellite says beep beep.' },
    { title: 'On the Moon', body: 'BUMP! Space helmets on, big slow jumps, and there in a crater is the red ball.' },
    { title: 'Home again', body: 'The Earth grows bigger and bigger. The parachute opens and SPLASH! into the garden pond.' },
    { title: 'All together', body: 'Shake off the water, play ball together, and watch the sunset. Where next? The end.' }
  ].map((p, i) => Object.assign(p, { layout: 'popup', build: () => window.buildComic(i) }));
})();
