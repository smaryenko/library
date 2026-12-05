// CARS AND TRUCKS: the page roster.
//
// 33 real photos turned into pop-up cut-outs (same style as
// books/trains), in parts: Cars for every day; Helpers on the road; Big workers; Fast and fun.
// Each page: img/<img>.jpg, its cut polygon (assets/js/cuts.js) and a tap
// animation kind (assets/js/photo-vehicles.js: drive, siren, dig, fly, hover,
// launch, sail, speed, still); dir = which way it faces (1 right, -1 left).
// The next page's photo is prerendered by the shared engine (storybook.js).
(function () {
  'use strict';
  const CUTS = window.VEH_CARS_CUTS;
  const V = (img, kind, dir, o) => () => VEH.page(Object.assign({ img, cut: CUTS[img], kind, dir }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    // Cars for every day
    { title: "Old-Time Car", body: "Over a hundred years ago, cars looked like this. Toot toot! Let’s go for a drive.", build: V("vintage_car", "drive", -1) },
    { title: "Convertible", body: "A convertible can fold its roof away, so you feel the wind in your hair.", build: V("convertible", "drive", -1) },
    { title: "Microcar", body: "This tiny car has room for just one person. It is small enough to park almost anywhere!", build: V("microcar", "drive", 1) },
    { title: "Family Car", body: "A family car takes everyone to school, to work and to the shops.", build: V("passenger_car", "drive", 1) },
    { title: "SUV", body: "An SUV is a big, tall car with lots of room for people and bags.", build: V("suv", "drive", -1) },
    { title: "Off-Road Car", body: "No road? No problem! An off-road car climbs over rocks and mud.", build: V("offroad", "drive", 1) },
    { title: "Pickup Truck", body: "A pickup truck has an open box at the back for carrying heavy things.", build: V("pickup_truck", "drive", -1) },
    { title: "Limousine", body: "A limousine is extra long, with room for a party inside.", build: V("limousine", "drive", -1) },
    { title: "Taxi", body: "Need a ride? Wave to the yellow taxi and it takes you where you want to go.", build: V("taxi", "drive", -1) },
    { title: "Camper Van", body: "A camper van is a little house on wheels. The roof pops up so you can sleep inside!", build: V("camper_van", "drive", -1) },
    { title: "Van", body: "A van carries parcels and tools. Its back is one big room for boxes.", build: V("van", "drive", 1) },
    // Helpers on the road
    { title: "Police Car", body: "Now meet the helpers! The police car flashes its blue lights and rushes to help.", build: V("police_car", "siren", 1) },
    { title: "Ambulance", body: "Nee-naw! The ambulance hurries sick and hurt people to hospital.", build: V("ambulance", "siren", -1, { lights: ["#4aa8ff", "#ff4a4a"] }) },
    { title: "Fire Engine", body: "The fire engine carries ladders, hoses and firefighters to put out fires.", build: V("fire_engine", "siren", -1, { lights: ["#ff4a4a", "#ffffff"] }) },
    { title: "Tow Truck", body: "When a car breaks down, the tow truck carries it away on its back.", build: V("tow_truck", "drive", 1) },
    { title: "Garbage Truck", body: "The garbage truck lifts the bins, tips them in, and squashes the rubbish flat.", build: V("garbage_truck", "drive", 1) },
    { title: "School Bus", body: "Every morning the yellow school bus picks children up and takes them to school.", build: V("school_bus", "drive", -1) },
    { title: "Double-Decker Bus", body: "This bus has two floors! Sit upstairs at the front for the best view of London.", build: V("double_decker_bus", "drive", 1) },
    { title: "Ice Cream Truck", body: "Listen for the jingle! The ice cream truck brings cold treats on a hot day.", build: V("ice_cream_truck", "drive", -1) },
    // Big workers
    { title: "Lorry", body: "Big jobs need big trucks. A lorry pulls a long trailer full of goods across the country.", build: V("lorry", "drive", -1) },
    { title: "Car Transporter", body: "A car transporter carries cars on two decks, from the factory to the shops.", build: V("car_transporter", "drive", -1) },
    { title: "Concrete Mixer", body: "The big drum turns round and round so the concrete stays soft until it is poured.", build: V("concrete_mixer", "drive", 1) },
    { title: "Mobile Crane", body: "A mobile crane drives to the building site, then stretches out its long arm to lift.", build: V("mobile_crane", "drive", -1) },
    { title: "Excavator", body: "The excavator digs deep holes with its big bucket. Scoop, lift, dump!", build: V("excavator", "dig", 1) },
    { title: "Bulldozer", body: "The bulldozer pushes huge piles of earth with its wide blade.", build: V("bulldozer", "dig", -1) },
    { title: "Mining Dump Truck", body: "This dump truck is as big as a house! Its tyres are taller than a grown-up.", build: V("mining_dump_truck", "drive", -1) },
    { title: "Tractor", body: "On the farm, the tractor pulls, pushes and lifts all day long.", build: V("tractor", "dig", -1) },
    { title: "Combine Harvester", body: "The combine harvester cuts the golden wheat and keeps the grain inside.", build: V("harvester", "dig", 1) },
    // Fast and fun
    { title: "Go-Kart", body: "Now for some fun! A go-kart is small and low, and it zooms around the track.", build: V("go_kart", "drive", 1) },
    { title: "Racing Car", body: "A Formula 1 car is one of the fastest cars in the world. Vroom!", build: V("f1", "drive", 1) },
    { title: "Rally Car", body: "A rally car races on dirt, gravel and even snow.", build: V("rally_car", "drive", 1) },
    { title: "Monster Truck", body: "A monster truck has giant wheels. It jumps and crushes cars at the show!", build: V("monster_truck", "dig", -1) },
    { title: "Snowmobile", body: "And in deep snow, the snowmobile slides along on skis. Where will you drive next?", build: V("snowmobile", "drive", -1) },
  ];
})();
