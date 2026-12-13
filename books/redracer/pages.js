// THE RED RACER: ten pages, one toy-brick world (assets/js/world.js, kind
// 'redracer'): each page is a place on the race day. One key does it all, as
// in the other one-world books: Space (or a tap) plays what happens, the next
// Space turns the page.
(function () {
  'use strict';
  window.BOOK_PRERENDER = false;   // the WebGL placeholder must mount only when shown
  const at = i => () => window.WEBGL_STAGE.placeholder('redracer', i);
  window.BOOK_PAGES = [
    { title: 'The garage', body: 'The parts of a little red racing car lie on the garage floor. Press Space to click them together!' },
    { title: 'The starting grid', body: 'The red racer waits at the front of the grid. Watch the five red lights come on.' },
    { title: 'Lights out!', body: 'Inside the car the driver holds the wheel tight. When the lights go out... go!' },
    { title: 'The first corner', body: 'All the cars squeeze into the first bend. Bump! The blue car loses some bricks.' },
    { title: 'Worn-out tyres', body: 'After many laps the red stripes on the tyres wear away. Time to go into the pit lane.' },
    { title: 'The pit stop', body: 'The crew lifts the car and changes all four wheels in a few seconds.' },
    { title: 'Overtake!', body: 'New tyres! The red racer is right behind the blue car. Now slip past on the straight!' },
    { title: 'Closer and closer', body: 'From the driver\u2019s seat the green car gets closer and closer... and past!' },
    { title: 'The last lap', body: 'The chequered flag waves. The red racer races across the finish line!' },
    { title: 'The winner', body: 'The red racer wins! The driver climbs to the top of the podium and lifts the trophy.' }
  ].map((p, i) => Object.assign(p, { layout: 'popup', build: at(i) }));
})();
