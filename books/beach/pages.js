// A DAY AT THE BEACH: the page roster.
//
// 19 real photos turned into pop-up cut-outs (style of books/trains and the
// vehicle books). Each photo has up to four hand-traced cut layers
// (assets/js/cuts.js: body, near, front, top; the seashells page cuts every
// shell on its own) and each layer gets a small tap move
// (assets/js/photo-vehicles.js VEH.scene: bob, sway, hop, glide, ride, toss,
// wiggle, still), plus one effect (bubbles, splash, ripple, sun, sparkle).
(function () {
  'use strict';
  const CUTS = window.VEH_BEACH_CUTS;
  const S = (img, moves, o) => () => VEH.scene(Object.assign({ img, cuts: CUTS[img], moves }, o || {}));
  window.BOOK_PRERENDER = true;
  window.BOOK_PAGES = [
    { title: "Off to the Beach", body: "Hooray, we’re going to the beach! Down the path, past the dunes, onto the warm sand.", build: S("beach_arrival", { body: "still", top: ["glide", { amp: 0.8 }] }, { dir: 1 }) },
    { title: "Beach Umbrella", body: "First, open the big umbrella. Its shade keeps us cool in the hot sun.", build: S("umbrella", { body: ["sway", { origin: "740px 840px" }] }) },
    { title: "Sandcastle", body: "Fill the bucket, pat the sand, tip it out… a sandcastle with towers!", build: S("sandcastle", { body: "still", near: "hop", front: ["wiggle", { delay: 0.35 }] }, { fx: "sparkle", at: [600, 140] }) },
    { title: "Sand Molds", body: "Sand molds make stars, fish and crabs. The little mill spins when you pour sand in the top.", build: S("sand_molds", { body: "hop", near: ["hop", { delay: 0.12 }], front: ["hop", { delay: 0.24 }], top: ["hop", { delay: 0.36 }] }) },
    { title: "Swim Ring", body: "A swim ring is full of air, so it floats. Hold on tight and splash in the waves!", build: S("swim_ring", { body: ["glide", { amp: 0.5 }] }, { dir: -1 }) },
    { title: "Water Park", body: "Out on the sea there is a bouncy water park. Climb up the big slide and whoosh down!", build: S("water_slide", { body: ["bob", { amp: 0.5 }], near: ["bob", { delay: 0.2 }] }, { fx: "ripple", at: [360, 680] }) },
    { title: "Parasailing", body: "A boat pulls a big parachute, and the people underneath fly high above the sea.", build: S("parasailing", { top: ["bob", { amp: 1.6 }], body: "ride" }, { dir: 1, fx: "splash", at: [660, 825] }) },
    { title: "Jet Ski", body: "A jet ski is like a motorbike for the water. It shoots out a jet of water to zoom along.", build: S("jetski", { body: "ride" }, { dir: 1, fx: "splash", at: [150, 900] }) },
    { title: "Banana Boat", body: "Everybody on the banana boat! A speedboat pulls it fast over the waves. Hold on!", build: S("banana_boat", { body: "ride" }, { dir: 1, fx: "splash", at: [300, 640] }) },
    { title: "Water Skiing", body: "On water skis, a boat pulls you along with a rope, and you glide on top of the water.", build: S("water_ski", { body: ["ride", { amp: 0.6 }] }, { fx: "splash", at: [790, 670] }) },
    { title: "Sea Scooter", body: "Under the water, a sea scooter pulls you along like a little fish.", build: S("sea_scooter", { body: "glide" }, { dir: -1, fx: "bubbles", at: [690, 760] }) },
    { title: "Snorkelling", body: "With a mask and a snorkel tube, you can breathe and look under the water. A turtle!", build: S("snorkeling", { body: ["glide", { amp: 0.5 }], near: "bob", front: ["glide", { amp: 0.6, delay: 0.1 }] }, { dir: 1, fx: "bubbles", at: [560, 450] }) },
    { title: "Paddleboard", body: "Stand on a long board and push the water with a paddle. Sit down if it wobbles!", build: S("paddleboard", { body: "bob" }, { fx: "ripple", at: [760, 900] }) },
    { title: "Surfing", body: "A surfer waits for a big wave, jumps up on the board and rides it to the beach.", build: S("surfing", { body: "ride" }, { dir: -1, fx: "splash", at: [1050, 630] }) },
    { title: "Kite and Windsurfing", body: "The wind pulls a kite or a sail, and the board skims over the water.", build: S("kitesurfing", { top: ["sway", { amp: 1.4 }], body: "ride", near: ["ride", { amp: 0.6 }] }, { dir: 1, fx: "splash", at: [370, 710] }) },
    { title: "Beach Volleyball", body: "Hit the ball over the net, but don’t let it touch the sand!", build: S("beach_volleyball", { body: ["hop", { amp: 0.4 }], top: "toss" }, { dir: 1 }) },
    { title: "Seashells", body: "Look what the waves left on the sand: shells! Big ones, small ones, stripy ones.", build: S("seashells", { body: ["hop", { amp: 0.5 }], near: ["hop", { amp: 0.5, delay: 0.12 }], front: ["hop", { amp: 0.5, delay: 0.24 }], top: ["hop", { amp: 0.5, delay: 0.36 }] }, { fx: "sparkle", at: [800, 700] }) },
    { title: "Ice Cream", body: "On a hot day, nothing beats a cold ice cream with sprinkles. Lick it quick before it melts!", build: S("ice_cream", { body: "wiggle" }, { fx: "sparkle", at: [440, 150] }) },
    { title: "Sunset", body: "The sun goes down and the sky turns orange. Goodbye, beach! See you next time.", build: S("sunset", { body: ["sway", { amp: 0.6, origin: "0px 0px" }] }, { fx: "sun", at: [1207, 180], r: 70 }) },
  ];
})();
