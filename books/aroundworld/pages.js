// AROUND THE WORLD: one page per place (assets/js/places.js), in a new random
// order every time the book opens, looping round; only back / forward buttons.
// The pages are one live three.js world (assets/js/world.js, kind 'globe').
(function () {
  'use strict';
  window.BOOK_PRERENDER = false;   // the WebGL placeholder must mount only when shown
  window.BOOK_NAV = 'minimal';     // back / forward only, no page count (shared storybook.js opt-in)
  window.BOOK_LOOP = true;         // the last place turns on to the first
  const P = window.GLOBE_PLACES;
  const order = P.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  window.GLOBE_ORDER = order;
  window.BOOK_PAGES = order.map((k, i) => ({
    layout: 'popup', title: P[k].title, body: P[k].body,
    build: () => window.WEBGL_STAGE.placeholder('globe', i)
  }));
})();
