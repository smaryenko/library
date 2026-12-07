// TAKING CARE OF OUR PLANET: water, power, rubbish and plastic, in the
// Minicharts look (assets/js/minikit.js). Picture on one page, text on the
// other. Three pages are "charts drawn as the thing" (bath, meter, bin): their
// text changes to the touched part's note, inside <span data-pl-<key>-text>.
// The rest are plain objects and little scenes; a tap plays the good habit.
(function () {
  'use strict';
  const S = () => window.PLANET_SCENES;
  window.BOOK_PAGES = [
    { title: 'One planet', build: () => S().earth(),
      body: 'This is Earth, our home. It has air, water, plants and animals. Let\u2019s take care of it!' },
    { title: 'Water\u2019s journey', build: () => S().water(),
      body: 'Rain fills rivers and lakes. The water is cleaned, then pipes carry it to our taps.' },
    { title: 'Water at home', build: () => S().bath(),
      bodyHtml: '<span data-pl-bath-text>Every home uses a different amount. For every 20 buckets, about this many go to each job. Tap the water.</span>' },
    { title: 'Saving water', build: () => S().tap(),
      body: 'Turn off the tap while you brush your teeth. Short showers save water too.' },
    { title: 'Making electricity', build: () => S().power(),
      body: 'Sunshine, wind and power stations make electricity. Wires carry it to our homes.' },
    { title: 'Saving power', build: () => S().meter(),
      bodyHtml: '<span data-pl-meter-text>Homes use different amounts. For every 10 units of electricity, about this many go to each job. Tap the dial.</span>' },
    { title: 'Switch it off', build: () => S().room(),
      body: 'Switch off lights when you leave a room. Turn the TV off, not just to standby.' },
    { title: 'Rubbish', build: () => S().bin(),
      bodyHtml: '<span data-pl-bin-text>Every home throws away a different amount. For every 10 bags, about this much is each kind. Tap the bin.</span>' },
    { title: 'Sort it', build: () => S().sort(),
      body: 'Paper, plastic, metal and glass can be made into new things. Put each in the right bin.' },
    { title: 'A second life', build: () => S().bottle(),
      body: 'Old bottles are washed and chopped into flakes. The flakes become new bottles, or a cosy fleece!' },
    { title: 'Keep seas clean', build: () => S().sea(),
      body: 'Plastic bags can drift into the sea, and turtles think they are jellyfish. A cloth bag can be used again and again.' },
    { title: 'What can I do?', build: () => S().list(),
      body: 'Little things, every day, help our planet. Which ones can you do? Tap to tick them.' }
  ];
})();
