// WORKING MACHINES: the page roster.
//
// 12 real photos turned into pop-up cut-outs (same style as books/cars, whose
// working machines moved here). Each page: img/<img>.webp, its cut polygon
// (assets/js/cuts.js) and a tap animation kind (assets/js/photo-vehicles.js);
// dir = which way it faces (1 right, -1 left).
(function () {
  'use strict';
  const CUTS = window.VEH_MACHINES_CUTS;
  const V = (img, kind, dir, o) => () => VEH.page(Object.assign({ img, cut: CUTS[img], kind, dir }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    { title: "Excavator", body: "The excavator digs deep holes with its big bucket. Scoop, lift, dump!", build: V("excavator", "dig", 1) },
    { title: "Hydraulic Hammer", body: "This digger has a giant hammer instead of a bucket. Rat-a-tat! It breaks big rocks.", build: V("hydraulic_hammer", "dig", -1) },
    { title: "Bulldozer", body: "The bulldozer pushes huge piles of earth with its wide blade.", build: V("bulldozer", "dig", -1) },
    { title: "Front Loader", body: "The front loader scoops up sand and stones and tips them into a truck.", build: V("front_loader", "dig", -1) },
    { title: "Road Roller", body: "The road roller has a huge, heavy drum. It squashes the new road flat and smooth.", build: V("road_roller", "drive", 1) },
    { title: "Mining Dump Truck", body: "This dump truck is as big as a house! Its tyres are taller than a grown-up.", build: V("mining_dump_truck", "drive", -1) },
    { title: "Concrete Mixer", body: "The big drum turns round and round so the concrete stays soft until it is poured.", build: V("concrete_mixer", "drive", 1) },
    { title: "Mobile Crane", body: "A mobile crane drives to the building site, then stretches out its long arm to lift.", build: V("mobile_crane", "drive", -1) },
    { title: "Forklift", body: "In the warehouse, the forklift slides its forks under a pallet and lifts it high.", build: V("forklift", "drive", -1) },
    { title: "Tractor", body: "On the farm, the tractor pulls, pushes and lifts all day long.", build: V("tractor", "dig", -1) },
    { title: "Timber Harvester", body: "In the forest, the timber harvester grabs a tree trunk, cuts it and stacks the logs.", build: V("timber_harvester", "dig", -1) },
    { title: "Combine Harvester", body: "The combine harvester cuts the golden wheat and keeps the grain inside. What job will you do?", build: V("harvester", "dig", 1) }
  ];
})();
