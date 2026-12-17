// UP IN THE AIR: the page roster.
//
// 31 real photos turned into pop-up cut-outs (same style as
// books/trains), in parts: First flights; Planes at work; Spinning blades; Into space.
// Each page: img/<img>.webp, its cut polygon (assets/js/cuts.js) and a tap
// animation kind (assets/js/photo-vehicles.js: drive, siren, dig, fly, hover,
// launch, sail, speed, still); dir = which way it faces (1 right, -1 left).
// The next page's photo is prerendered by the shared engine (storybook.js).
(function () {
  'use strict';
  const CUTS = window.VEH_AIRCRAFT_CUTS;
  const V = (img, kind, dir, o) => () => VEH.page(Object.assign({ img, cut: CUTS[img], kind, dir }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    // First flights
    { title: "Hot Air Balloon", body: "Long ago, people first flew in balloons. Hot air inside makes the balloon float up.", build: V("hot_air_balloon", "hover", 0) },
    { title: "Airship", body: "An airship is a balloon shaped like a fish, with engines to push it along.", build: V("zeppelin", "fly", -1) },
    { title: "Early Plane", body: "The first planes were made of wood, wire and cloth. They flew slowly and low.", build: V("monoplane", "fly", -1) },
    { title: "Triplane", body: "A triplane has three wings, one on top of the other!", build: V("triplane", "fly", -1) },
    { title: "Biplane", body: "A biplane has two wings. Pilots fly it upside down and do loops at air shows.", build: V("biplane", "fly", -1) },
    { title: "Ornithopter", body: "An ornithopter flies by flapping its wings, just like a bird.", build: V("ornithopter", "fly", 1) },
    { title: "Hang Glider", body: "A hang glider has no engine at all. It rides the wind like a big kite.", build: V("hand_glider", "fly", 1) },
    { title: "Paraglider", body: "A paraglider floats down from the mountains under a soft, bright wing.", build: V("paraglider", "hover", 0) },
    // Planes at work
    { title: "Jumbo Jet", body: "Planes carry people around the world. A jumbo jet has four engines and hundreds of seats.", build: V("passenger_jet", "fly", -1) },
    { title: "Small Jet", body: "A small jet carries just a few people, fast and far.", build: V("private_jet", "fly", -1) },
    { title: "Cargo Plane", body: "A cargo plane carries big, heavy things. Its nose opens up to load them!", build: V("cargo_plane", "fly", -1) },
    { title: "Seaplane", body: "A seaplane has floats instead of wheels, so it lands on water. Splash!", build: V("seaplane", "fly", -1) },
    { title: "Crop Duster", body: "The crop duster flies low over the fields and sprays the plants.", build: V("crop_duster", "fly", 1) },
    { title: "Water Bomber", body: "The water bomber scoops up water from a lake and drops it on forest fires.", build: V("firefighting_plane", "fly", 1) },
    { title: "Air Ambulance", body: "The air ambulance flies doctors to people who need help far away.", build: V("air_ambulance", "fly", 1) },
    { title: "Tanker Plane", body: "A tanker plane gives fuel to other planes while they fly, through a long pipe.", build: V("aerial_refuelling_tanker", "fly", -1) },
    { title: "Stealth Plane", body: "This stealth plane is shaped like a big flat bat wing, so radar can hardly see it.", build: V("stealth", "fly", 1) },
    // Spinning blades
    { title: "Helicopter", body: "A helicopter has spinning blades on top, so it can go straight up and down.", build: V("helicopter", "hover", -1) },
    { title: "Police Helicopter", body: "The police helicopter watches from the sky and helps find people.", build: V("police_helicopter", "hover", -1) },
    { title: "Rescue Helicopter", body: "The rescue helicopter hovers over the sea and lowers a rescuer on a rope.", build: V("search_rescue_helicopter", "hover", 0) },
    { title: "Sky Crane", body: "A sky crane helicopter lifts heavy loads, and can carry water to fight fires.", build: V("skycrane", "hover", -1) },
    { title: "Twin-Rotor Helicopter", body: "This helicopter has two sets of blades, one at each end, to lift heavy loads.", build: V("twin_rotor_helicopter", "hover", -1) },
    { title: "Autogyro", body: "An autogyro’s top blades spin in the wind, and a propeller at the back pushes it along.", build: V("autogyro", "fly", -1) },
    { title: "Tiltrotor", body: "A tiltrotor takes off like a helicopter, then tips its rotors forward to fly like a plane.", build: V("tiltrotor", "hover", 1) },
    { title: "Air Taxi", body: "One day you might ride in an electric air taxi over the city traffic!", build: V("air_taxi", "hover", 1) },
    { title: "Jetpack", body: "A jetpack is a tiny jet engine you wear on your back. Whoosh!", build: V("jetpack", "hover", 0) },
    // Into space
    { title: "Rocket", body: "To go into space you need a rocket. 3, 2, 1, lift off!", build: V("rocket", "launch", 0) },
    { title: "Space Shuttle", body: "The space shuttle rode up on rockets and came back down like a glider.", build: V("space_shuttle", "launch", 0) },
    { title: "Satellite", body: "Satellites circle the Earth. They help with phones, maps and weather.", build: V("satellite", "hover", 0) },
    { title: "Space Station", body: "Astronauts live and work on the space station, high above the Earth.", build: V("space_station", "still", 0) },
    { title: "Space Telescope", body: "And far, far away, a giant golden telescope looks at the stars. Where will you fly?", build: V("webb_telescope", "hover", 0) },
  ];
})();
