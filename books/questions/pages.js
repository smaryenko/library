// WHO? WHAT? WHERE?: twelve felt-board scenes, one per page. The text page
// is a short story that never changes; the questions and answers are on the
// picture (tap = next question; assets/js/felt.js + assets/js/scenes.js).
(function () {
  'use strict';
  // no layer baking: every tap rewrites the felt board's words and pieces
  // in the picture, so a baked layer kept switching back to live (a blink)
  window.BOOK_BAKE = false;
  const F = id => () => window.buildFeltScene(id);
  window.BOOK_PAGES = [
    { title: 'At the park', build: F('park'),
      body: 'A windy morning in the park. A girl flies her kite. Her dog chases a ball.' },
    { title: 'At the beach', build: F('beach'),
      body: 'A hot summer day by the sea. A boy builds a sandcastle.' },
    { title: 'A picnic', build: F('picnic'),
      body: 'A boy and a girl have a picnic under a big tree. Yum!' },
    { title: 'In the garden', build: F('garden'),
      body: 'A boy helps grandpa in the garden. They plant flowers.' },
    { title: 'Baking', build: F('kitchen'),
      body: 'A girl and her mum bake in the kitchen. It smells good!' },
    { title: 'Rain!', build: F('rain'),
      body: 'It is raining. A boy splashes in the puddles.' },
    { title: 'On the farm', build: F('farm'),
      body: 'A girl feeds the hens on the farm. Cluck, cluck!' },
    { title: 'At the pond', build: F('pond'),
      body: 'A girl walks to the pond. The ducks are out for a swim.' },
    { title: 'The bus stop', build: F('bus'),
      body: 'A boy and his mum wait at the bus stop. Here it comes!' },
    { title: 'Happy birthday!', build: F('party'),
      body: 'It is a girl\u2019s birthday. Her friend comes to the party.' },
    { title: 'Snow!', build: F('snow'),
      body: 'Snow fell in the night. A boy builds a snowman.' },
    { title: 'Bedtime', build: F('bedtime'),
      body: 'It is late. Dad reads a story, and the girl falls asleep.' }
  ];
})();
