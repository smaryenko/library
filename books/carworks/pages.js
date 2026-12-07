// HOW A CAR WORKS: a simplified real car for 6-year-olds, drawn as clean
// technical cutaways (assets/js/cutaway.js). Picture on one page, text on the
// other. All text shows at once; one tap plays the picture's whole motion and
// lights each sentence with its label in turn. bodyHtml is the first version
// of the same text, rewritten by the page's motion (data-<key>-text).
(function () {
  'use strict';
  const A = () => window.CARWORKS_ART;
  window.BOOK_PAGES = [
    { title: 'The car', build: () => A().car(),
      bodyHtml: '<span data-cwcar-text>A car has an <b>engine</b> inside. The engine turns the <b>wheels</b>. The <b>tank</b> holds the fuel.</span>' },
    { title: 'Fuel and battery', build: () => A().fuel(),
      bodyHtml: '<span data-cwfuel-text>Petrol cars fill up with <b>fuel</b>. Electric cars use a <b>plug</b>. It fills the <b>battery</b>.</span>' },
    { title: 'The engine', build: () => A().engine(),
      bodyHtml: '<span data-carengine-text>Puff! The <b>piston</b> goes down. It turns the <b>crank</b>. The crank turns the <b>wheel</b>.</span>' },
    { title: 'The electric motor', build: () => A().motor(),
      bodyHtml: '<span data-cwmotor-text>No fuel, no puff! <b>Magnets</b> push and pull. The <b>shaft</b> spins. It turns the <b>wheel</b>.</span>' },
    { title: 'Gears', build: () => A().gears(),
      bodyHtml: '<span data-cwgears-text>The <b>small gear</b> turns fast. The <b>big gear</b> turns slowly, but strongly. Strong is good for a <b>hill</b>!</span>' },
    { title: 'Wheels and axle', build: () => A().axle(),
      bodyHtml: '<span data-cwaxle-text>The <b>axle</b> is a strong bar. It joins two <b>wheels</b>. They always turn <b>together</b>!</span>' },
    { title: 'Steering', build: () => A().steer(),
      bodyHtml: '<span data-cwsteer-text>Turn the <b>steering wheel</b>. A <b>bar</b> slides across. The front <b>wheels</b> turn!</span>' },
    { title: 'Brakes', build: () => A().brake(),
      bodyHtml: '<span data-cwbrake-text>Press the <b>pedal</b>. The <b>pads</b> squeeze the disc. The wheel <b>disc</b> slows and stops.</span>' },
    { title: 'Cooling', build: () => A().cool(),
      bodyHtml: '<span data-cwcool-text>Water takes the heat to the <b>radiator</b>. The <b>fan</b> blows it away, like blowing on hot <b>soup</b>!</span>' },
    { title: 'Exhaust', build: () => A().exhaust(),
      bodyHtml: '<span data-cwexhaust-text>Used gas goes down the <b>pipe</b>. <b>Puff</b>! Out it comes at the back. An <b>electric car</b> has no pipe!</span>' },
    { title: 'Lights and wipers', build: () => A().lights(),
      bodyHtml: '<span data-cwlights-text>Click! The <b>lights</b> shine. Swish, swish go the <b>wipers</b>. Now we can <b>see</b>!</span>' },
    { title: 'Off we go!', build: () => A().go(),
      bodyHtml: '<span data-cwgo-text>Click! <b>Seatbelt</b> on. The <b>wheels</b> turn. <b>Off we go!</b></span>' }
  ];
})();
