// FRUITS AND VEGETABLES A-Z: a linocut alphabet, one letter per page
// (13 spreads). Each page: the letter in the titles' red, the block print,
// its name. A tap flips the print from the fruit to the vegetable and back
// (assets/js/linocut.js + produce.js; engine: storybook.js pair layout).
(function () {
  'use strict';
  const T = window.LINOCUT.TABLE;   // [letter, fruitDrawing, fruitName, vegDrawing, vegName]
  const half = ([L, , fruit]) => ({ letter: L + L.toLowerCase(), name: fruit, build: () => window.buildLinocut(L) });
  window.BOOK_PAGES = [];
  for (let i = 0; i < T.length; i += 2) window.BOOK_PAGES.push({ layout: 'pair', left: half(T[i]), right: half(T[i + 1]) });
})();
