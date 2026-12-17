// BOATS AND SHIPS: the page roster.
//
// 32 real photos turned into pop-up cut-outs (same style as
// books/trains), in parts: Ships of long ago; Small boats; Working boats; Giants of the sea; Under the waves.
// Each page: img/<img>.webp, its cut polygon (assets/js/cuts.js) and a tap
// animation kind (assets/js/photo-vehicles.js: drive, siren, dig, fly, hover,
// launch, sail, speed, still); dir = which way it faces (1 right, -1 left).
// The next page's photo is prerendered by the shared engine (storybook.js).
(function () {
  'use strict';
  const CUTS = window.VEH_SHIPS_CUTS;
  const V = (img, kind, dir, o) => () => VEH.page(Object.assign({ img, cut: CUTS[img], kind, dir }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    // Ships of long ago
    { title: "Trireme", body: "Long ago in Greece, rowers sat in three rows to push this warship along.", build: V("trireme", "sail", 1) },
    { title: "Viking Longship", body: "The Vikings sailed long, narrow ships with a dragon head at the front.", build: V("viking_longship", "sail", 0) },
    { title: "Caravel", body: "Explorers sailed small caravels across the ocean to find new lands.", build: V("caravel", "sail", 1) },
    { title: "Galleon", body: "A galleon was a big sailing ship with lots of sails to catch the wind.", build: V("galleon", "sail", 1) },
    { title: "Pirate Ship", body: "Ahoy! Pirates sailed ships like this, looking for treasure.", build: V("pirate_ship", "sail", -1) },
    { title: "Gondola", body: "In Venice the streets are water, and the gondolier rows a gondola with one long oar.", build: V("gondola", "sail", 1) },
    { title: "Paddle Steamer", body: "A paddle steamer has a big wheel at the back that turns and splashes it along the river.", build: V("paddle_steamer", "sail", 1) },
    // Small boats
    { title: "Kayak", body: "Now let’s get on the water! In a kayak you paddle left, right, left, right.", build: V("kayak", "sail", 1) },
    { title: "Sailing Dinghy", body: "A little sailing dinghy is pushed along by the wind in its sail.", build: V("sailing_dinghy", "sail", 0) },
    { title: "Catamaran", body: "A catamaran has two hulls side by side, so it stays steady on the waves.", build: V("catamaran", "sail", -1) },
    { title: "Jet Ski", body: "A jet ski is like a motorbike on water. Hold on tight!", build: V("jetski", "speed", 1) },
    { title: "Houseboat", body: "Some people live on the water in a houseboat, a home that floats.", build: V("houseboat", "sail", 1) },
    { title: "Water Taxi", body: "In a harbour city, a water taxi takes you across the bay.", build: V("water_taxi", "speed", -1) },
    { title: "Yacht", body: "A big motor yacht is like a floating hotel, with decks for sunbathing.", build: V("yacht", "sail", 1) },
    { title: "Hydrofoil", body: "A hydrofoil rises up on underwater wings and skims above the waves.", build: V("hydrofoil", "speed", 1) },
    { title: "Hovercraft", body: "A hovercraft floats on a cushion of air. It can drive from the sea right onto the beach!", build: V("hovercraft", "speed", -1) },
    // Working boats
    { title: "Tugboat", body: "Boats have jobs too. The little tugboat is strong enough to push and pull big ships.", build: V("tugboat", "sail", -1) },
    { title: "Fireboat", body: "The fireboat sprays water high into the air to fight fires by the water.", build: V("fireboat", "sail", 1) },
    { title: "Police Boat", body: "The police boat zooms across the water to help people in trouble.", build: V("police_boat", "speed", -1) },
    { title: "Fishing Boat", body: "The fishing boat pulls big nets through the sea to catch fish.", build: V("fishing_trawler", "sail", -1) },
    { title: "Icebreaker", body: "In the frozen north, the icebreaker crunches a path through the ice.", build: V("icebreaker", "sail", -1) },
    { title: "Dredger", body: "A dredger digs up sand and mud from the bottom, so ships don’t get stuck.", build: V("dredger", "sail", 1) },
    { title: "Ferry", body: "A ferry carries people across the water, again and again, all day.", build: V("ferry", "sail", 1) },
    // Giants of the sea
    { title: "Cruise Ship", body: "Some ships are giants! A cruise ship has pools, shops and thousands of passengers.", build: V("cruise_ship", "sail", -1) },
    { title: "Container Ship", body: "A container ship carries colourful boxes stacked high, full of things from far away.", build: V("container_ship", "sail", -1) },
    { title: "Car Carrier", body: "A car carrier is like a floating car park, with decks full of new cars.", build: V("car_carrier_ship", "sail", -1) },
    { title: "Oil Tanker", body: "An oil tanker is one of the longest ships of all. It carries oil across the ocean.", build: V("oil_tanker", "sail", 0) },
    { title: "Gas Carrier", body: "This ship carries very cold gas in giant round tanks.", build: V("lng_carrier", "sail", 1) },
    { title: "Aircraft Carrier", body: "An aircraft carrier is a floating airport, with planes taking off from its deck.", build: V("aircraft_carrier", "sail", -1) },
    { title: "Oil Platform", body: "Out at sea, an oil platform stands on tall legs. Its workers live on it for weeks.", build: V("oil_platform", "still", 0) },
    // Under the waves
    { title: "Submarine", body: "A submarine can dive deep under the waves and come back up again.", build: V("submarine", "sail", -1) },
    { title: "Submersible", body: "And a small submersible takes explorers down to see the fish. Where will you sail next?", build: V("submersible", "hover", 0) },
  ];
})();
