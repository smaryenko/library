// Story shelf manifest — the list of books the landing page renders as cards.
//
// This is the single source of truth for "which books exist". The shelf
// (shelf.js) reads it to build the card grid; each book's page reads its own
// entry for title / favicon / og / theme / backdrop / track.
//
// Each book is a folder under books/<id>/ with everything it needs inside
// (page roster, backdrop, character art, favicon, og image, cover, audio).
// The engine (storybook.js + pseudo3d-object.js) and the generic music player
// (music.js) are shared and content-agnostic — adding a book should not touch
// them. See skills/book-authoring.md.
//
// PATHS: cover / favicon / og / url / track are written relative to the SHELF
// ROOT (where index.html lives), so the shelf cards resolve them directly. The
// book page lives two levels deeper at books/<id>/, so boot.js rewrites the
// `track` with a ../../ prefix before handing it to the music player. Keep
// these paths shelf-root-relative.

window.STORIES = [
  {
    id: 'xmas',
    category: 'fiction',  // shelf-card corner label: 'fiction' | 'non-fiction' | 'puzzle'
    title: 'Christmas Storybook',
    blurb: 'Meet Santa, a merry elf, and nine reindeer on a snowy night!',
    cover: 'books/xmas/cover.jpg',
    favicon: 'books/xmas/favicon.svg',
    og: 'books/xmas/og.png',
    url: 'books/xmas/',   // short link: the folder's index.html serves the book
    accent: '#ffd36e',   // shelf-card title colour
    theme: '#0a1b3a',
    backdrop: 'mountWinter', // name of the backdrop fn (books/xmas/assets/js/backdrop.js)
    track: 'books/xmas/assets/audio/carol_of_the_bells.mp3'
  },
  {
    id: 'race',
    category: 'fiction',
    title: 'Race Day',
    blurb: 'Four toy cars zoom and chase around the living room!',
    cover: 'books/race/cover.jpg',
    favicon: 'books/race/favicon.svg',
    og: 'books/race/og.png',
    url: 'books/race/',
    accent: '#ff9a6a',   // shelf-card title colour
    theme: '#f2f0ea',
    backdrop: 'mountLivingRoom', // books/race/assets/js/backdrop.js
    track: 'books/race/assets/audio/racing.mp3'
  },
  {
    id: 'reef',
    category: 'fiction',
    title: 'A Day on the Reef',
    blurb: 'A clownfish chases a runaway shell and meets the whole reef!',
    cover: 'books/reef/cover.jpg',
    favicon: 'books/reef/favicon.svg',
    og: 'books/reef/og.png',
    url: 'books/reef/',
    accent: '#7fe3dc',   // shelf-card title colour
    theme: '#06384f',
    backdrop: 'mountReef', // books/reef/assets/js/backdrop.js
    track: 'books/reef/assets/audio/seaside.mp3'
  },
  {
    id: 'space',
    category: 'non-fiction',
    title: 'Our Solar System',
    blurb: 'Spin the Sun, the planets and Pluto, and tap each one to see it up close!',
    cover: 'books/space/cover.jpg',
    favicon: 'books/space/favicon.svg',
    og: 'books/space/og.png',
    url: 'books/space/',
    accent: '#ffd36e',
    theme: '#060914',
    hint: 'Tap a planet to zoom in, tap again to return \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountSpace', // books/space/assets/js/backdrop.js
    track: 'books/space/assets/audio/deep_space.mp3'
  },
  {
    id: 'trains',
    category: 'non-fiction',
    title: 'Trains Through Time',
    blurb: 'From horse trams to floating maglevs: tap each real train to bring it to life!',
    cover: 'books/trains/cover.jpg',
    favicon: 'books/trains/favicon.svg',
    og: 'books/trains/og.png',
    url: 'books/trains/',
    accent: '#ffb36b',
    theme: '#2d3b55',
    hint: 'Tap a train to bring it to life \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountTrains', // books/trains/assets/js/backdrop.js
    track: 'books/trains/assets/audio/train.mp3'
  },
  {
    id: 'cars',
    category: 'non-fiction',
    title: 'Cars and Trucks',
    blurb: 'From old-time cars to monster trucks: tap each real vehicle to start its engine!',
    cover: 'books/cars/cover.jpg',
    favicon: 'books/cars/favicon.svg',
    og: 'books/cars/og.png',
    url: 'books/cars/',
    accent: '#ffc35c',
    theme: '#33404f',
    hint: 'Tap a vehicle to start it \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountCars' // books/cars/assets/js/backdrop.js
  },
  {
    id: 'aircraft',
    category: 'non-fiction',
    title: 'Up in the Air',
    blurb: 'Balloons, planes, helicopters and rockets: tap each real aircraft to make it fly!',
    cover: 'books/aircraft/cover.jpg',
    favicon: 'books/aircraft/favicon.svg',
    og: 'books/aircraft/og.png',
    url: 'books/aircraft/',
    accent: '#9fd3ff',
    theme: '#2f5d8a',
    hint: 'Tap an aircraft to make it fly \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountAircraft' // books/aircraft/assets/js/backdrop.js
  },
  {
    id: 'ships',
    category: 'non-fiction',
    title: 'Boats and Ships',
    blurb: 'From Viking longships to giant cruise ships: tap each real boat to set it sailing!',
    cover: 'books/ships/cover.jpg',
    favicon: 'books/ships/favicon.svg',
    og: 'books/ships/og.png',
    url: 'books/ships/',
    accent: '#7fd6e8',
    theme: '#1f4f6b',
    hint: 'Tap a boat to set it sailing \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountShips' // books/ships/assets/js/backdrop.js
  },
  {
    id: 'motorcycles',
    category: 'non-fiction',
    title: 'Motorbikes and More',
    blurb: 'Scooters, choppers, racing bikes and trikes: tap each real one to rev it up!',
    cover: 'books/motorcycles/cover.jpg',
    favicon: 'books/motorcycles/favicon.svg',
    og: 'books/motorcycles/og.png',
    url: 'books/motorcycles/',
    accent: '#ffb15c',
    theme: '#3a2f2a',
    hint: 'Tap a bike to rev it up \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountMotorcycles' // books/motorcycles/assets/js/backdrop.js
  },
  {
    id: 'beach',
    category: 'non-fiction',
    title: 'A Day at the Beach',
    blurb: 'Sandcastles, water slides, surfing and snorkelling: tap each photo to play!',
    cover: 'books/beach/cover.jpg',
    favicon: 'books/beach/favicon.svg',
    og: 'books/beach/og.png',
    url: 'books/beach/',
    accent: '#ffd76a',
    theme: '#1f6b86',
    hint: 'Tap the picture to play \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountBeach' // books/beach/assets/js/backdrop.js
  },
  {
    id: 'dino',
    category: 'non-fiction',
    title: 'Dinosaurs',
    blurb: 'Meet real dinosaurs and see how big they were next to you!',
    cover: 'books/dino/cover.jpg',
    favicon: 'books/dino/favicon.svg',
    og: 'books/dino/og.png',
    url: 'books/dino/',
    accent: '#ffcf7a',
    theme: '#e8d5ab',
    backdrop: 'mountDino', // books/dino/assets/js/backdrop.js
    track: 'books/dino/assets/audio/jurassic_park.mp3'
  },
  {
    id: 'seasons',
    category: 'fiction',
    title: 'A Fox\u2019s Year',
    blurb: 'Follow a red fox through spring, summer, autumn and winter!',
    cover: 'books/seasons/cover.jpg',
    favicon: 'books/seasons/favicon.svg',
    og: 'books/seasons/og.png',
    url: 'books/seasons/',
    accent: '#ffb46a',
    theme: '#4a3a22',
    backdrop: 'mountSeasons', // books/seasons/assets/js/backdrop.js
    track: 'books/seasons/assets/audio/cello_concerto.mp3'
  },
  {
    id: 'city',
    category: 'fiction',
    title: 'Up, Up Over Harbor City',
    blurb: 'Skipper the seagull flies round a busy 3D city looking for a job of his own.',
    cover: 'books/city/cover.jpg',
    favicon: 'books/city/favicon.svg',
    url: 'books/city/',
    accent: '#ffd27a',
    theme: '#2f6f8c',
    hint: 'Tap the city to make it move \u00b7 tap the edges or swipe to turn \u00b7 Space/Enter to play',
    backdrop: 'mountCity' // books/city/assets/js/backdrop.js (three.js scene, no music yet)
  },
  {
    id: 'daynight',
    category: 'fiction',
    title: 'Bunny Day, Owl Night',
    blurb: 'Two stories in one: Owl gets a birthday surprise ready by night, Bunny follows the clues by day!',
    cover: 'books/daynight/cover.jpg',
    og: 'books/daynight/og.png',
    favicon: 'books/daynight/favicon.svg',
    url: 'books/daynight/',
    accent: '#ffd98a',
    theme: '#1c2a4a',
    hint: 'Drag the line to the moon or the sun \u00b7 tap the edges or swipe to turn',
    backdrop: 'mountDayNight' // books/daynight/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'upwego',
    category: 'non-fiction',
    title: 'Up We Go',
    blurb: 'Rockets, astronauts, the Moon and Mars, all stitched in thread. Tap to make them move!',
    cover: 'books/upwego/cover.jpg?v=2',
    favicon: 'books/upwego/favicon.svg',
    og: 'books/upwego/og.png',
    url: 'books/upwego/',
    accent: '#f4e3a6',
    theme: '#1b2440',
    hint: 'Tap the hoop to make it move \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountUpWeGo' // books/upwego/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'athome',
    category: 'non-fiction',
    title: 'How Things Work at Home',
    blurb: 'A lump of clay becomes a kettle, a toaster, a fridge... and shows how each one works!',
    cover: 'books/athome/cover.jpg?v=2',
    favicon: 'books/athome/favicon.svg',
    og: 'books/athome/og.png',
    url: 'books/athome/',
    accent: '#ffb38a',
    theme: '#efe6d6',
    hint: 'Tap the clay to make it work \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountAtHome' // books/athome/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'longway',
    category: 'fiction',
    title: 'The Long Way Home',
    blurb: 'Sail with Theo through a world of toy cubes: dolphins, a giant, singing seals and a big storm!',
    cover: 'books/longway/cover.jpg',
    favicon: 'books/longway/favicon.svg',
    og: 'books/longway/og.png',
    url: 'books/longway/',
    accent: '#9fd0f5',
    theme: '#c0bab1',
    hint: 'Tap or press Space to turn the page \u00b7 arrows go forward and back \u00b7 swipe to turn',
    backdrop: 'mountLongway' // books/longway/assets/js/backdrop.js (three.js world, no music yet)
  },
  {
    id: 'lighthouse',
    category: 'non-fiction',
    title: 'How a Lighthouse Works',
    blurb: 'Climb the tower, light the big lens and see how ships find their way home!',
    cover: 'books/lighthouse/cover.jpg',
    favicon: 'books/lighthouse/favicon.svg',
    og: 'books/lighthouse/og.png',
    url: 'books/lighthouse/',
    accent: '#ffd87a',
    theme: '#2a201a',
    hint: 'Tap the picture to make it move \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountLighthouse' // books/lighthouse/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'rain',
    category: 'non-fiction',
    title: 'Where Does Rain Come From?',
    blurb: 'Puddles, clouds, rainbows and snow, drawn in crayon by a curious kid!',
    cover: 'books/rain/cover.jpg',
    favicon: 'books/rain/favicon.svg',
    og: 'books/rain/og.png',
    url: 'books/rain/',
    accent: '#7cc4ff',
    theme: '#a9cfe6',
    hint: 'Tap the picture to make it move \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountRain' // books/rain/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'spellbook',
    category: 'puzzle',
    title: "The Little Wizard's Lost Spellbook",
    blurb: 'Pip the cat knocked the spellbook out of the window! Solve a puzzle on every page to win back its gold pages and cast the first big spell.',
    cover: 'books/spellbook/cover.jpg',
    favicon: 'books/spellbook/favicon.svg',
    og: 'books/spellbook/og.png',
    url: 'books/spellbook/',
    accent: '#f7dd86',
    theme: '#2a1b52',
    hint: 'Solve the puzzle on each page to unlock the next one \u00b7 tap the picture to see the magic',
    backdrop: 'mountSpellbook' // books/spellbook/assets/js/backdrop.js (puzzles: assets/js/minigame.js)
  },
  {
    id: 'toyshop',
    category: 'fiction',
    title: 'The Toy Shop After Midnight',
    blurb: 'At midnight the toys wake up! Shrink to toy size, fix the broken music box and choose your own way. Sixteen endings to find.',
    cover: 'books/toyshop/cover.jpg',
    favicon: 'books/toyshop/favicon.svg',
    og: 'books/toyshop/og.png',
    url: 'books/toyshop/',
    accent: '#e6b84c',
    theme: '#3a2216',
    hint: 'Pick a choice to decide where the story goes \u00b7 tap the picture to see the magic',
    backdrop: 'mountToyshop' // books/toyshop/assets/js/backdrop.js (branching: assets/js/minigame.js)
  },
  {
    id: 'numberland',
    category: 'puzzle',
    title: 'Number Cube Land',
    blurb: 'Wake up little One and walk with the number friends: solve puzzles to rebuild the Rainbow Gate!',
    cover: 'books/numberland/cover.jpg',
    favicon: 'books/numberland/favicon.svg',
    og: 'books/numberland/og.png',
    url: 'books/numberland/',
    accent: '#ff8a8f',
    theme: '#dff2fd',
    hint: 'Solve the puzzle under the picture to go on \u00b7 arrows go forward and back',
    backdrop: 'mountNumberland' // books/numberland/assets/js/backdrop.js (three.js world + minigame.js)
  },
  {
    id: 'anthill',
    category: 'fiction',
    title: 'The Ant and the Crumb',
    blurb: 'A little clay ant carries a bread crumb all the way down through her anthill, past the queen!',
    cover: 'books/anthill/cover.jpg',
    favicon: 'books/anthill/favicon.svg',
    og: 'books/anthill/og.png',
    url: 'books/anthill/',
    accent: '#f2c98a',
    theme: '#e9dcc2',
    hint: 'Tap the picture to see what happens \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountAnthill' // books/anthill/assets/js/backdrop.js (clay SDF, no music yet)
  },
  {
    id: 'wherecat',
    category: 'non-fiction',
    title: 'Where Is the Cat?',
    blurb: 'In, on, under, behind: a wooden cat and a blue box show little words, one tap at a time!',
    cover: 'books/wherecat/cover.jpg',
    favicon: 'books/wherecat/favicon.svg',
    og: 'books/wherecat/og.png',
    url: 'books/wherecat/',
    accent: '#ff9a8a',
    theme: '#3a2616',
    hint: 'Tap the picture to make the cat move \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountWherecat' // books/wherecat/assets/js/backdrop.js
  },
  {
    id: 'myday',
    category: 'non-fiction',
    title: 'My Day',
    blurb: 'Wake up, brush, school, swings, bath and bed: follow a boy through his whole day in a little 3D town!',
    cover: 'books/myday/cover.jpg',
    favicon: 'books/myday/favicon.svg',
    og: 'books/myday/og.png',
    url: 'books/myday/',
    accent: '#ffd98a',
    theme: '#3d6f9e',
    hint: 'Every animation is a page \u00b7 tap or Space to go on (or skip to the end) \u00b7 swipe or arrows to turn',
    backdrop: 'mountMyDay' // books/myday/assets/js/backdrop.js (three.js town, no music yet)
  },
  {
    id: 'castle',
    category: 'fiction',
    title: 'A Day at the Castle',
    blurb: 'A painted pop-up book: market day, the kitchen, the stables, a tournament, a feast, and lanterns over the castle at night!',
    cover: 'books/castle/cover.jpg',
    favicon: 'books/castle/favicon.svg',
    og: 'books/castle/og.png',
    url: 'books/castle/',
    accent: '#f4e3a6',
    theme: '#d9cfbe',
    hint: 'Tap the picture to make it move \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountCastle' // books/castle/assets/js/backdrop.js (three.js pop-up, no music yet)
  },
  {
    id: 'alphabet',
    category: 'non-fiction',
    title: 'Fruits and Vegetables Alphabet',
    blurb: 'A linocut alphabet: a fruit and a vegetable for every letter. Tap a print to flip it!',
    cover: 'books/alphabet/cover.jpg',
    favicon: 'books/alphabet/favicon.svg',
    og: 'books/alphabet/og.png',
    url: 'books/alphabet/',
    accent: '#ffb8a8',
    theme: '#cdb38a',
    hint: 'Tap a print to flip it: fruit \u2194 vegetable \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountAlphabet' // books/alphabet/assets/js/backdrop.js (no music yet)
  },
  {
    id: 'detective',
    category: 'puzzle',
    title: 'The Little Detective',
    blurb: 'Midnight, and the birthday cake has vanished! Follow ten clues across the old town with your magnifying glass. Who took it, and why?',
    cover: 'books/detective/cover.jpg',
    favicon: 'books/detective/favicon.svg',
    og: 'books/detective/og.png',
    url: 'books/detective/',
    accent: '#f2c13a',
    theme: '#1e2820',
    hint: 'Drag the magnifying glass over the table, then tap the clue inside the glass \u00b7 the next page opens when you find it',
    backdrop: 'mountDetective' // books/detective/assets/js/backdrop.js (puzzles: assets/js/minigame.js)
  },
  {
    id: 'machines',
    category: 'non-fiction',
    title: 'Working Machines',
    blurb: 'Diggers, loaders, cranes and forklifts: tap each real machine to put it to work!',
    cover: 'books/machines/img/excavator.webp',
    favicon: 'books/machines/favicon.svg',
    url: 'books/machines/',
    accent: '#f2b51c',
    theme: '#3a3a2a',
    hint: 'Tap a machine to put it to work \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountMachines' // books/machines/assets/js/backdrop.js
  },
  {
    id: 'questions',
    category: 'non-fiction',
    title: 'Who? What? Where?',
    blurb: 'A felt board full of little scenes. Tap, and it asks a question: who, what, where, when, how, why?',
    cover: 'books/questions/cover.svg',
    favicon: 'books/questions/favicon.svg',
    url: 'books/questions/',
    accent: '#ffd23f',
    theme: '#5f9e4f',
    hint: 'Tap the picture for the next question \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountQuestions' // books/questions/assets/js/backdrop.js
  },
  {
    id: 'carworks',
    category: 'non-fiction',
    title: 'How a Car Works',
    blurb: 'Look inside a car! Pistons, gears, wheels and brakes, and what makes it go.',
    cover: 'books/carworks/cover.svg',
    favicon: 'books/carworks/favicon.svg',
    url: 'books/carworks/',
    accent: '#ff8a6b',
    theme: '#2a3038',
    hint: 'Tap the picture to make it work \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountCarworks' // books/carworks/assets/js/backdrop.js
  },
  {
    id: 'planet',
    category: 'non-fiction',
    title: 'Taking Care of Our Planet',
    blurb: 'Water, power, rubbish and plastic: little things you can do to look after the Earth.',
    cover: 'books/planet/cover.svg',
    favicon: 'books/planet/favicon.svg',
    url: 'books/planet/',
    accent: '#a0cab4',
    theme: '#f8f3e9',
    hint: 'Tap the picture \u00b7 tap the right half \u2192 next \u00b7 left half \u2192 back \u00b7 swipe to turn',
    backdrop: 'mountPlanet' // books/planet/assets/js/backdrop.js
  },
  {
    id: 'hiding',
    category: 'non-fiction',
    title: 'Who Is Hiding?',
    blurb: 'Rub the fur and find out: a horse is really a zebra, a cat is a tiger!',
    cover: 'books/hiding/cover.jpg',
    favicon: 'books/hiding/favicon.svg',
    og: 'books/hiding/og.png',
    url: 'books/hiding/',
    accent: '#f4d77a',
    theme: '#2f5a2a',
    hint: 'Rub the picture to see who is hiding \u00b7 then tap it to look again \u00b7 the arrows or Space turn the page',
    backdrop: 'mountHiding' // books/hiding/assets/js/backdrop.js
  },
  {
    id: 'aroundworld',
    category: 'non-fiction',
    title: 'Around the World',
    blurb: 'Spin a little paper globe and visit the Eiffel Tower, the pyramids and more.',
    cover: 'books/aroundworld/cover.jpg',
    favicon: 'books/aroundworld/favicon.svg',
    og: 'books/aroundworld/og.png',
    url: 'books/aroundworld/',
    accent: '#ffd98a',
    theme: '#2a3a6e',
    hint: 'Tap anywhere for night and day \u00b7 the arrow buttons, the arrow keys or the screen edges travel on'
  },
  {
    id: 'redracer',
    category: 'fiction',
    title: 'The Red Racer',
    blurb: 'Click a toy-brick racing car together, overtake, make a pit stop and win!',
    cover: 'books/redracer/cover.jpg',
    favicon: 'books/redracer/favicon.svg',
    og: 'books/redracer/og.png',
    url: 'books/redracer/',
    accent: '#ff6b5e',
    theme: '#cfe6f2',
    hint: 'Space or a tap plays the page, the next one turns it \u00b7 arrows too',
    track: 'books/race/assets/audio/racing.mp3' // the same music as Race Day
  },
  {
    id: 'rocketcat',
    category: 'fiction',
    title: 'Rocket Cat',
    blurb: 'A comic: the cat\u2019s ball flies to the Moon, so she and her friends build a rocket.',
    cover: 'books/rocketcat/cover.jpg',
    favicon: 'books/rocketcat/favicon.svg',
    og: 'books/rocketcat/og.png',
    url: 'books/rocketcat/',
    accent: '#ffe27a',
    theme: '#24366e',
    hint: 'Space, Enter or a tap read the comic panel by panel \u00b7 the arrow turns the page',
    backdrop: 'mountRocketcat' // books/rocketcat/assets/js/backdrop.js
  },
  {
    id: 'body',
    category: 'non-fiction',
    title: 'My Amazing Body',
    blurb: 'Slide the line to peek inside: bones, heart, lungs, tummy, brain and muscles!',
    cover: 'books/body/cover.jpg',
    favicon: 'books/body/favicon.svg',
    og: 'books/body/og.png',
    url: 'books/body/',
    backdrop: 'mountBody', // books/body/assets/js/backdrop.js
    accent: '#ffd36e',
    theme: '#1f4f7a',
    hint: 'Drag the line to see inside \u00b7 point at or tap a tag for a fact \u00b7 swipe to turn'
  },
  {
    id: 'delivery',
    category: 'puzzle',
    title: 'Up, Up, Delivery!',
    blurb: 'Help the delivery man carry a birthday present up a magic tower, fixing a jigsaw on every floor.',
    cover: 'books/delivery/cover.jpg',
    favicon: 'books/delivery/favicon.svg',
    og: 'books/delivery/og.png',
    url: 'books/delivery/',
    accent: '#ffe27a',
    theme: '#2f5f8f',
    hint: 'Pick a parcel to start \u00b7 drag the pieces to fix each floor \u00b7 the up arrow climbs, the down arrow goes back'
  }
];
