// MOTORBIKES AND MORE: the page roster.
//
// 25 real photos turned into pop-up cut-outs (same style as books/trains and
// books/cars), in parts: Everyday rides; Big road bikes; Helpers; Racing;
// Three wheels; Pedals, plugs and big tyres.
// Each page: img/<img>.webp, its hand-traced cut polygon (assets/js/cuts.js)
// and a tap animation kind (assets/js/photo-vehicles.js: drive, siren, dig, …);
// dir = which way it faces (1 right, -1 left).
(function () {
  'use strict';
  const CUTS = window.VEH_MOTORCYCLES_CUTS;
  const V = (img, kind, dir, o) => () => VEH.page(Object.assign({ img, cut: CUTS[img], kind, dir }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    // Everyday rides
    { title: "Moped", body: "A moped is a small, slow motorbike. This one even has pedals and a basket!", build: V("moped", "drive", 1) },
    { title: "Scooter", body: "A scooter has a flat floor for your feet. Zip, zip through the town!", build: V("motor_scooter", "drive", -1) },
    { title: "Motorcycle", body: "A motorcycle has two wheels, a big engine and handlebars to steer. Vroom!", build: V("motorcycle", "drive", -1) },
    { title: "Cargo bike", body: "This bike has a box at the back for carrying boxes, bags and fruit to market.", build: V("cargo", "drive", -1) },
    { title: "Tuk-Tuk", body: "A tuk-tuk is a little taxi on three wheels. Hop in the back for a ride!", build: V("tuk_tuk", "drive", -1) },
    // Big road bikes
    { title: "Cruiser", body: "Now the big bikes! A cruiser is for long, easy rides with your feet out in front.", build: V("cruiser", "drive", 1) },
    { title: "Chopper", body: "A chopper has a very long front fork and shiny chrome. Look how far the front wheel sticks out!", build: V("chopper", "drive", 1) },
    { title: "Touring Bike", body: "A touring bike has cases on the sides to pack clothes for a long trip.", build: V("touring", "drive", -1) },
    { title: "Sport Bike", body: "A sport bike is fast and sleek. The rider tucks down behind the little windscreen.", build: V("sport", "drive", 1) },
    { title: "Adventure Bike", body: "An adventure bike rides on roads and on bumpy dirt tracks too.", build: V("adventure", "dig", 1) },
    { title: "Sidecar", body: "A sidecar is a little seat on its own wheel, fixed to the side of the motorbike.", build: V("sidecar", "drive", 1) },
    // Helpers
    { title: "Police Motorbike", body: "Here come the helpers! A police motorbike can squeeze through traffic to help fast.", build: V("police", "siren", 1) },
    { title: "Paramedic Motorbike", body: "This motorbike carries a paramedic and first-aid kit to people who need help.", build: V("ambulance", "siren", 1, { lights: ["#4aa8ff", "#ff4a4a"] }) },
    // Racing
    { title: "Motocross Bike", body: "Time to race! A motocross bike jumps and slides on muddy dirt tracks.", build: V("motocross", "dig", 1) },
    { title: "Racing Motorbike", body: "On the race track, the rider leans so low that the knee almost touches the ground!", build: V("motogp", "drive", 1) },
    // Three wheels
    { title: "Trike", body: "A trike has three wheels: one at the front and two at the back.", build: V("trike", "drive", -1) },
    { title: "Reverse Trike", body: "This trike is a big motorbike with two fat tyres at the back. It can’t tip over!", build: V("reverse_trike", "drive", 1) },
    { title: "Cabin Scooter", body: "This one has a roof and doors, so the rider stays dry in the rain.", build: V("enclosed_cabin", "drive", -1) },
    // Pedals, plugs and big tyres
    { title: "Bicycle", body: "Not every ride has an engine! On a bicycle, your legs do all the pushing.", build: V("bicycle", "drive", -1) },
    { title: "Tandem Bike", body: "A tandem bike is a bicycle for two. One rider sits in front, one behind, and both pedal together!", build: V("tandem", "drive", 1) },
    { title: "Recumbent Trike", body: "On a recumbent trike, you lie back like in a deckchair and pedal with your feet in front.", build: V("recumbent_trike", "drive", 1) },
    { title: "Velomobile", body: "A velomobile is a pedal trike inside a smooth shell, so it slips through the wind.", build: V("aero_bike", "drive", -1) },
    { title: "Electric Kick Scooter", body: "An electric kick scooter has a battery and a little motor. Stand on it and go!", build: V("scooter", "drive", 1) },
    { title: "Quad Bike", body: "A quad bike has four fat tyres for sand, mud and grass.", build: V("quad_bike", "dig", -1) },
    { title: "Dune Buggy", body: "And a dune buggy races up and down the sand dunes. Where will you ride next?", build: V("dune_buggy", "dig", -1) },
  ];
})();
