// WHO? WHAT? WHERE?: the twelve felt-board scenes. Each is one page with
// its own run of question stations (see the station format at the top of
// felt.js). Coordinates are in the 400 x 300 board; the red tag sits at the
// bottom left (y 260-288), so auto-placed answer words stay above y 250.
// `to: [x, y, angle]` = where the red arrow's tip touches (angle 90 = pointing
// down, 0 = pointing right, 180 = pointing left).
(function () {
'use strict';

// ---- shared colours ------------------------------------------------------------
const SKIN = { one: "#f2c2a0",  light: '#f2c2a0', tan: '#d9a074', brown: '#a8714a', deep: '#8a5636', dark: '#7a4b2e' };
const HAIR = { brown: '#6b3d22', dark: '#2a1a12', black: '#2e2420', blond: '#e0a040', ginger: '#c8642a', grey: '#e8e4dc', choc: '#3a2418' };
const COL = {
  red: '#e0322e', orange: '#f28c28', yellow: '#ffd23f', green: '#3a9b5c', blue: '#2f7fe0', sky: '#2f9fd0',
  purple: '#8b5bd6', pink: '#ff6fa8', navy: '#3d4a8a', cream: '#fbf7ec', wood: '#c98a4e', woodD: '#b0773f',
  grass: '#5f9e4f', grassFar: '#86bf7f', sand: '#f0d28a', sandD: '#e2b866'
};

window.QSCENES = {

// 1 ---- the park: the approved preview page, ported -------------------------------
park: {
  seed: 11,
  stations: [
    { q: 'Who?', ans: 'a girl', arrow: [166, 104, 35] },
    { q: 'What is she doing?', ans: 'flying a kite', arrow: [244, 48, 20] },
    { q: 'Where?', ans: 'on the hill', arrow: [120, 186, 30] },
    { q: 'When?', ans: 'in the morning', at: { sun: [0, -70] }, arrow: [114, 106, 180] },
    { q: 'With what?', ans: 'a long string', arrow: [226, 96, 60] },
    { q: 'How?', ans: 'running', at: { girl: [34, 0], kite: [34, -6], string: [34, 0] }, arrow: [196, 158, 0] },
    { q: 'Why does it fly?', ans: 'the wind', arrow: [112, 96, 180] },
    { q: 'Who else?', ans: 'her dog', arrow: [96, 196, 90] },
    { q: 'What does he chase?', ans: 'a ball', arrow: [164, 214, 120] },
    { q: 'What colour is the ball?', ans: 'red', arrow: [168, 224, 150] }
  ],
  draw(k) {
    const { out, piece, pc, disc, fp, soft, straight, shade, stitchD, inset, flat, cls } = k;
    k.board('#9fcbe4');
    // sun low behind the far hill; rises on "When?"
    piece('fb-far', 'sun', k.sun(70, 176, 21));
    out('fb-far', fp(soft([[-10, 200], [60, 160], [150, 172], [230, 150], [320, 136], [410, 156], [410, 300], [-10, 300]]), '#a7cfa0'));
    k.land('fb-far', [[-10, 230], [40, 178], [110, 158], [180, 172], [260, 150], [340, 158], [410, 184], [410, 300], [-10, 300]], '#7fb77a');
    out('fb-far', k.cloud(300, 46, 1) + k.cloud(64, 34, 0.75));
    // the hill the girl stands on, grass tufts, the tree
    k.land('fb-mid', [[60, 300], [110, 214], [190, 170], [270, 190], [330, 250], [350, 300]], COL.grass);
    for (const [x, y] of [[132, 206], [246, 186], [290, 214], [160, 236]]) out('fb-mid', k.tuft(x, y, shade(COL.grass, 0.8)));
    out('fb-mid', k.tree(344, 252, 1, true));
    // near meadow with flowers
    k.land('fb-near', [[-10, 262], [60, 252], [150, 266], [260, 258], [410, 248], [410, 310], [-10, 310]], '#4f8a43');
    for (const [x, y, c] of [[30, 278, COL.pink], [190, 286, '#ffffff'], [232, 276, COL.pink], [376, 282, '#ffffff'], [120, 292, COL.yellow]]) out('fb-near', k.flower(x, y, c, '#37612f'));
    // the girl on the hilltop
    const girl = k.person('girl', { x: 190, y: 170, top: COL.orange, hair: 'bob', hairCol: HAIR.brown, bow: COL.red, arms: { l: [-11, -27], r: [19, -33] } });
    // kite: four stitched felt panels, a bow tail
    const KX = 268, KY = 62;
    let tail = `<path d="M${KX} ${KY + 26}C${KX - 10} ${KY + 40} ${KX + 8} ${KY + 52} ${KX - 6} ${KY + 66}" fill="none" stroke="#f6f1e4" stroke-width="2"/>`;
    for (const [x, y, c] of [[KX - 3, KY + 38, COL.yellow], [KX + 1, KY + 52, COL.pink], [KX - 5, KY + 64, COL.yellow]])
      tail += pc([[x - 7, y - 4], [x, y], [x - 7, y + 4]], c, null, flat) + pc([[x + 7, y - 4], [x, y], [x + 7, y + 4]], c, null, flat) + `<circle cx="${x}" cy="${y}" r="1.8" fill="${shade(c, 0.7)}"/>`;
    const kp = (pts, c) => fp(straight(pts), c) + stitchD(straight(inset(pts, 2.6)), '#fff3e0', 1);
    piece('fb-pieces', 'kite', `<g class="${cls('sway')}">` + fp(straight([[KX + 0.8, KY - 25], [KX + 19, KY + 1.2], [KX + 0.8, KY + 27], [KX - 17, KY + 1.2]]), shade(COL.purple, 0.7)) +
      kp([[KX, KY - 26], [KX + 18, KY], [KX, KY]], COL.purple) + kp([[KX, KY], [KX - 18, KY], [KX, KY - 26]], COL.pink) +
      kp([[KX, KY], [KX + 18, KY], [KX, KY + 26]], COL.pink) + kp([[KX, KY + 26], [KX - 18, KY], [KX, KY]], COL.purple) + tail + '</g>');
    const [hx, hy] = girl.r;
    piece('fb-pieces', 'string', `<path d="M${hx} ${hy}C${hx + 21} ${hy - 37} ${KX - 30} ${KY + 50} ${KX} ${KY + 26}" fill="none" stroke="#f6f1e4" stroke-width="1.8" stroke-linecap="round" stroke-dasharray="5 1.2"/>`);
    // wind: three white felt strips that swirl in from the left
    let wind = '';
    for (const [x, y, w] of [[20, 70, 70], [36, 96, 56], [14, 122, 64]]) {
      const d = `M${x} ${y}c${w * 0.3} -8 ${w * 0.6} 8 ${w} 0c8 -2 8 -12 0 -12`;
      wind += `<path d="${d}" fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#c7d6e2" stroke-width="1" stroke-dasharray="2.6 2.4"/>`;
    }
    piece('fb-pieces', 'wind', `<g class="${cls('blow')}">${wind}</g>`);
    // her dog and his red ball
    k.dog('dog', { x: 96, y: 252 });
    piece('fb-pieces', 'ball', `<g class="${cls('roll')}">` + disc(144, 244, 8, COL.red, '#fff3e0') + `<path d="M136 243q8 5 16 0" fill="none" stroke="#fff3e0" stroke-width="2.4"/></g>`);
  }
},

// 2 ---- the beach: a boy builds a sandcastle ---------------------------------------
beach: {
  seed: 21,
  start: ['sun', 'castle', 'bucket', 'spade', 'boy'],
  stations: [
    { q: 'Who?', ans: 'a boy', to: [136, 176, 0] },
    { q: 'What is he doing?', ans: 'building a castle', to: [280, 200, 90] },
    { q: 'Where?', ans: 'on the beach', to: [60, 252, 90] },
    { q: 'When?', ans: 'a sunny day', to: [298, 54, 0] },
    { q: 'With what?', ans: 'bucket and spade', to: [104, 208, 90], ansAt: [84, 146] },
    { q: 'What colour is his bucket?', ans: 'yellow', to: [104, 208, 90], ansAt: [80, 176] },
    { q: 'How?', ans: 'tips it over', on: ['boyTip', 'bucketTip'], off: ['boy', 'bucket'], to: [190, 212, 80], ansAt: [205, 140] },
    { q: 'Why?', ans: 'for a flag', on: ['boy', 'bucket', 'tower2', 'flag'], off: ['boyTip', 'bucketTip'], to: [206, 195, 180], ansAt: [300, 178] }
  ],
  draw(k) {
    const { out, piece, pc, fp, shade, stitchD, flat, line } = k;
    k.board('#a9d8f0');
    piece('fb-far', 'sun', k.sun(330, 50, 22));
    out('fb-far', k.cloud(90, 40, 0.9));
    // the sea: deep band with stitched wave lines, lighter shallows
    k.land('fb-far', [[-10, 150], [100, 146], [200, 152], [300, 145], [410, 150], [410, 200], [-10, 200]], '#3f8fc9');
    let waves = '';
    for (const y of [160, 172]) { let d = `M-10 ${y}`; for (let i = 0; i < 11; i++) d += 'q20 -6 40 0'; waves += stitchD(d, '#e6f3fb', 1.4); }
    out('fb-far', waves);
    k.land('fb-far', [[-10, 182], [120, 178], [260, 186], [410, 180], [410, 210], [-10, 210]], '#6fb4dc');
    // sand, shells, a starfish
    k.land('fb-mid', [[-10, 196], [90, 190], [200, 198], [310, 190], [410, 196], [410, 310], [-10, 310]], COL.sand);
    const shell = (x, y, c) => pc([[x - 7, y], [x - 6, y - 5], [x, y - 8], [x + 6, y - 5], [x + 7, y]], c, shade(c, 0.6), { d: 2 });
    out('fb-near', shell(30, 276, '#ffb3a6') + shell(372, 282, '#fbf7ec') + k.star(336, 272, 9, COL.orange));
    // the castle with crenels and a door
    const cas = [[250, 240], [252, 204], [260, 204], [260, 210], [268, 210], [268, 204], [276, 204], [276, 210], [284, 210], [284, 204], [292, 204], [292, 210], [300, 210], [300, 204], [308, 204], [310, 240]];
    piece('fb-pieces', 'castle', pc(cas, COL.sandD, shade(COL.sandD, 0.62), { sharp: true }) + fp('M272 240v-12a8 8 0 0 1 16 0v12z', '#b98b44') +
      fp('M258 222h6v6h-6zM296 222h6v6h-6z', '#b98b44'));
    // the yellow bucket and the spade stuck in the sand
    const bucket = (x, up) => {
      const body = up ? [[x - 12, 214], [x + 12, 214], [x + 9, 238], [x - 9, 238]] : [[x - 11, 240], [x + 11, 240], [x + 8, 216], [x - 8, 216]];
      const rim = up ? [[x - 14, 212], [x + 14, 212], [x + 14, 217], [x - 14, 217]] : [[x - 13, 236], [x + 13, 236], [x + 13, 241], [x - 13, 241]];
      return pc(body, COL.yellow, '#c98a12', { sharp: true }) + pc(rim, shade(COL.yellow, 0.88), null, { line: false, sharp: true }) +
        (up ? `<path d="M${x - 11} 214Q${x} 196 ${x + 11} 214" fill="none" stroke="#c98a12" stroke-width="1.6"/>` : '');
    };
    piece('fb-pieces', 'bucket', bucket(104, true));
    piece('fb-pieces', 'spade', k.limb([166, 202], [172, 230], 3.4, '#8a5a34') + pc([[165, 228], [179, 228], [180, 240], [172, 246], [164, 240]], COL.green, null, { sharp: true, d: 2 }));
    // the boy: standing with a hand on the spade / reaching to tip the bucket
    const boy = { x: 150, y: 236, hair: 'short', hairCol: HAIR.black, top: COL.sky, kind: 'shorts', low: COL.navy, shoe: '#e0522e' };
    k.person('boy', Object.assign({}, boy, { arms: { l: [-12, -27], r: [16, -32] } }));
    k.person('boyTip', Object.assign({}, boy, { arms: { l: [20, -26], r: [28, -24] } }));
    // tipped bucket -> the new tower it leaves -> a flag on top
    piece('fb-pieces', 'bucketTip', bucket(187, false));
    piece('fb-pieces', 'tower2', pc([[176, 240], [198, 240], [195, 216], [179, 216]], COL.sandD, shade(COL.sandD, 0.62), { sharp: true }));
    piece('fb-pieces', 'flag', line([[187, 216], [187, 188]], '#8a5a34', 1.8) + pc([[187, 189], [205, 195], [187, 201]], COL.pink, null, { line: false, sharp: true }), { pivot: [187, 216] });
  }
},

// 3 ---- a picnic: a boy and a girl together ------------------------------------------
picnic: {
  seed: 31,
  stations: [
    { q: 'Who?', ans: 'a boy and a girl', to: [200, 176, 90] },
    { q: 'What are they doing?', ans: 'having a picnic', to: [200, 222, 90], ansAt: [200, 140] },
    { q: 'Where?', ans: 'under a tree', to: [298, 104, 0] },
    { q: 'How many apples?', ans: 'three', to: [174, 250, 90], ansAt: [176, 204] },
    { q: 'Who has the cup?', ans: 'the boy', to: [253, 196, 90] },
    { q: 'Whose hat is it?', ans: 'the girl\u2019s', to: [86, 246, 90], ansAt: [70, 198] },
    { q: 'Who is smiling?', ans: 'both', to: [200, 176, 90] },
    { q: 'Who else?', ans: 'a bird', to: [316, 42, 0] }
  ],
  draw(k) {
    const { out, piece, pc, disc, ell, fp, straight, shade, flat, line } = k;
    k.board('#a8d4ea');
    out('fb-far', k.sun(60, 56, 18) + k.cloud(200, 40, 0.8));
    k.land('fb-far', [[-10, 190], [80, 160], [180, 176], [280, 150], [410, 170], [410, 300], [-10, 300]], COL.grassFar);
    k.land('fb-mid', [[-10, 214], [100, 204], [220, 210], [330, 200], [410, 206], [410, 310], [-10, 310]], COL.grass);
    out('fb-mid', k.tree(330, 212, 1.1, false));
    for (const [x, y] of [[40, 222], [370, 230], [24, 290]]) out('fb-mid', k.tuft(x, y, shade(COL.grass, 0.8)));
    // blue blanket with cream strips
    out('fb-near', pc([[80, 232], [310, 228], [330, 266], [62, 270]], '#5a8fd6', '#f6efe0'));
    for (const t of [0.3, 0.65]) {
      const y0 = 232 + t * 36;
      out('fb-near', fp(straight([[80 - t * 18, y0 - 2], [310 + t * 20, y0 - 4], [312 + t * 20, y0 + 3], [78 - t * 18, y0 + 5]]), '#fbf7ec', 'opacity=".35"'));
    }
    // the girl and the boy standing on it
    k.person('girl', { x: 130, y: 258, top: COL.pink, hair: 'pony', hairCol: HAIR.blond, arms: { l: [-12, -30], r: [12, -32] } });
    const boy = k.person('boy', { x: 272, y: 258, flip: true, top: COL.green, kind: 'shorts', low: COL.navy, hair: 'curly', hairCol: HAIR.dark, arms: { l: [-10, -30], r: [18, -36] } });
    // his blue cup
    const [cx, cy] = boy.r;
    piece('fb-pieces', 'cup', pc([[cx - 6, cy - 10], [cx + 6, cy - 10], [cx + 5, cy + 4], [cx - 5, cy + 4]], COL.blue, null, { sharp: true, d: 2 }) +
      `<path d="M${cx - 6} ${cy - 7}q-5 0 -5 4t5 4" fill="none" stroke="${COL.blue}" stroke-width="1.8"/>`);
    // the basket with bread
    piece('fb-pieces', 'basket', ell(200, 222, 13, 6, '#e8b86a', null, flat) +
      pc([[180, 224], [220, 224], [216, 248], [184, 248]], COL.wood, '#7d5128', { sharp: true }) +
      line([[183, 232], [217, 232]], '#7d5128', 1) + line([[184, 240], [216, 240]], '#7d5128', 1) +
      `<path d="M184 224Q200 202 216 224" fill="none" stroke="#7d5128" stroke-width="2.4"/>`);
    // three red apples
    let apples = '';
    for (const [x, y] of [[160, 256], [174, 260], [188, 256]]) apples += disc(x, y, 5.5, COL.red, null, flat) + ell(x + 2, y - 6, 2.4, 1.2, COL.green, null, flat);
    piece('fb-pieces', 'apples', apples);
    // her sun hat with a pink ribbon, lying on the blanket
    piece('fb-pieces', 'hat', ell(86, 256, 20, 4.4, '#f3d27a', null, flat) +
      pc([[75, 256], [77, 247], [86, 244], [95, 247], [97, 256]], '#f3d27a', '#b98b44', { d: 2 }) + pc([[75, 253], [97, 253], [97, 256], [75, 256]], COL.pink, null, flat));
    // a robin lands on the tree
    k.robin('bird', { x: 330, y: 52, s: 1.1, flip: true });
  }
},

// 4 ---- the garden: a boy and grandpa ---------------------------------------------------
garden: {
  seed: 41,
  stations: [
    { q: 'Who?', ans: 'a boy', to: [104, 176, 0] },
    { q: 'What is he doing?', ans: 'watering', on: ['water'], to: [184, 196, 90] },
    { q: 'With what?', ans: 'a watering can', to: [146, 190, 90] },
    { q: 'Who else?', ans: 'grandpa', to: [282, 154, 0] },
    { q: 'What does grandpa hold?', ans: 'a spade', to: [330, 214, 180], ansAt: [355, 272] },
    { q: 'Where?', ans: 'in the garden', to: [40, 150, 90] },
    { q: 'Why?', ans: 'so they grow', on: ['flowers'], off: ['sprouts'], to: [220, 192, 90] },
    { q: 'Which one is tallest?', ans: 'the sunflower', to: [68, 140, 180] }
  ],
  draw(k) {
    const { out, piece, pc, disc, ell, shade, flat, line, cls } = k;
    k.board('#b4dcef');
    out('fb-far', k.sun(340, 50, 18) + k.cloud(120, 44, 0.8));
    // wooden fence
    let fence = '';
    for (let x = 0; x < 400; x += 22) fence += pc([[x, 200], [x, 140], [x + 8, 134], [x + 16, 140], [x + 16, 200]], '#e8d9b0', '#a99a78', { sharp: true, d: 2.4 });
    out('fb-far', pc([[-10, 154], [410, 152], [410, 160], [-10, 162]], '#d6c595', null, { line: false, sharp: true }) + fence);
    k.land('fb-mid', [[-10, 196], [410, 192], [410, 310], [-10, 310]], COL.grass);
    // the flower bed
    out('fb-mid', pc([[168, 218], [268, 216], [272, 236], [164, 240]], '#8a5a34', '#5e3a1f'));
    // the tall sunflower
    let sf = k.limb([50, 238], [50, 146], 4, '#3f7a37') + ell(42, 196, 8, 3.4, '#3f8a3c', null, flat) + ell(58, 178, 8, 3.4, '#3f8a3c', null, flat);
    for (let i = 0; i < 14; i++) { const t = i / 14 * 6.283; sf += ell(50 + Math.cos(t) * 12, 140 + Math.sin(t) * 12, 5, 5, COL.yellow, null, flat); }
    out('fb-mid', sf + disc(50, 140, 8, '#7d5128', '#4a2e18'));
    for (const [x, y] of [[100, 270], [360, 280], [20, 250]]) out('fb-near', k.tuft(x, y, shade(COL.grass, 0.8)));
    // sprouts now, flowers after "Why?"
    let sprouts = '', flowers = '';
    for (const [x, c] of [[190, COL.pink], [220, '#ffffff'], [250, COL.purple]]) {
      sprouts += line([[x, 228], [x, 218]], '#3f7a37', 1.8) + ell(x - 4, 217, 4, 2.2, '#56a24a', null, flat) + ell(x + 4, 216, 4, 2.2, '#56a24a', null, flat);
      flowers += line([[x, 228], [x, 202]], '#3f7a37', 1.8) + ell(x - 5, 216, 5, 2.4, '#56a24a', null, flat) + ell(x + 5, 212, 5, 2.4, '#56a24a', null, flat) + k.flower(x, 198, c, '#3f7a37');
    }
    piece('fb-pieces', 'sprouts', sprouts, { pivot: [220, 228] });
    piece('fb-pieces', 'flowers', flowers, { pivot: [220, 228] });
    // the boy with his watering can
    k.person('boy', { x: 120, y: 238, top: COL.yellow, kind: 'shorts', low: COL.green, hair: 'curly', hairCol: HAIR.dark, arms: { l: [-12, -27], r: [24, -40] } });
    piece('fb-pieces', 'can', pc([[134, 202], [158, 202], [158, 226], [134, 226]], COL.blue, '#1d4f9a', { sharp: true }) +
      `<path d="M137 202Q146 188 155 202" fill="none" stroke="#1d4f9a" stroke-width="2.4"/>` +
      k.limb([156, 212], [178, 198], 3.2, COL.blue) + disc(180, 197, 3.6, '#1d4f9a', null, flat));
    let drops = '';
    for (const [x, y] of [[183, 202], [188, 208], [184, 214], [191, 218], [186, 224]]) drops += `<path d="M${x} ${y}q-1.6 2.6 0 3.6q1.6 -1 0 -3.6z" fill="#cfe8f6"/>`;
    piece('fb-pieces', 'water', `<g class="${cls('rain')}">${drops}</g>`);
    // grandpa with a spade
    k.person('grandpa', { x: 300, y: 238, s: 1.3, kind: 'trousers', low: '#6b5a44', top: '#4f7fb8', hair: 'grandpa', hairCol: HAIR.grey, hat: { type: 'flatcap', col: '#7a6a52' }, glasses: true, arms: { l: [-12, -28], r: [16, -30] } });
    piece('fb-pieces', 'gspade', k.limb([321, 194], [326, 236], 4, '#8a5a34') + pc([[318, 232], [334, 232], [335, 248], [326, 254], [317, 248]], '#9aa7b0', null, { sharp: true, d: 2 }));
  }
},

// 5 ---- the kitchen: a girl bakes with her mum ------------------------------------------
kitchen: {
  seed: 51,
  stations: [
    { q: 'Who?', ans: 'a girl', to: [126, 170, 0] },
    { q: 'Who else?', ans: 'her mum', to: [288, 170, 180] },
    { q: 'What are they doing?', ans: 'baking', to: [190, 190, 90] },
    { q: 'With what?', ans: 'a bowl and spoon', to: [206, 212, -135], ansAt: [300, 258] },
    { q: 'How?', ans: 'she stirs', play: { spoon: 'wiggle' }, to: [182, 182, 90], ansAt: [200, 122] },
    { q: 'How many eggs?', ans: 'two', to: [106, 198, 90], ansAt: [72, 160] },
    { q: 'What will they make?', ans: 'a cake', to: [340, 168, 90] },
    { q: 'What colour is the cake?', ans: 'pink', to: [340, 218, -90], ansAt: [340, 262] }
  ],
  draw(k) {
    const { out, piece, pc, disc, ell, shade, flat, line } = k;
    k.board('#f6e3b0');
    // window with sky and curtains; a shelf with jars
    out('fb-far', pc([[30, 40], [130, 40], [130, 120], [30, 120]], COL.cream, '#c9b98f', { sharp: true }) +
      pc([[38, 48], [122, 48], [122, 112], [38, 112]], '#a9d8f0', null, { line: false, sharp: true }) + k.cloud(70, 72, 0.5) +
      k.limb([80, 48], [80, 112], 3, COL.cream) + k.limb([38, 80], [122, 80], 3, COL.cream) +
      pc([[24, 36], [44, 36], [40, 126], [22, 126]], COL.pink, shade(COL.pink, 0.6)) + pc([[116, 36], [136, 36], [138, 126], [120, 126]], COL.pink, shade(COL.pink, 0.6)));
    out('fb-far', pc([[296, 92], [384, 92], [384, 98], [296, 98]], COL.woodD, null, { line: false, sharp: true }) +
      pc([[306, 92], [326, 92], [326, 66], [306, 66]], '#cfe8f6', '#7fa6c9', { sharp: true, d: 2 }) + pc([[340, 92], [366, 92], [366, 72], [340, 72]], '#ffd9a6', '#c98a4e', { sharp: true, d: 2 }));
    // mum and the girl stand on the floor BEHIND the counter (the girl on a
    // little step); the cupboard hides their legs
    k.person('mum', { x: 270, y: 252, s: 1.3, kind: 'trousers', top: '#d96aa0', apron: COL.cream, hair: 'long', hairCol: HAIR.dark, arms: { l: [-12, -26], r: [12, -26] } });
    k.person('girl', { x: 140, y: 232, top: COL.purple, hair: 'puffs', hairCol: HAIR.dark, arms: { l: [-11, -27], r: [30, -30] } });
    // the table and cupboard (drawn over their legs)
    out('fb-pieces', pc([[20, 226], [380, 226], [380, 300], [20, 300]], COL.woodD, '#7d5128', { sharp: true }) +
      pc([[10, 212], [390, 212], [390, 226], [10, 226]], COL.wood, '#7d5128', { sharp: true, d: 2.4 }) +
      line([[200, 230], [200, 300]], '#7d5128', 1.2) + disc(190, 250, 2.6, '#7d5128', null, flat) + disc(210, 250, 2.6, '#7d5128', null, flat));
    // flour bag and two eggs
    out('fb-pieces', pc([[50, 214], [78, 214], [76, 186], [70, 180], [58, 180], [52, 186]], '#e8d9b0', '#a99a78', { d: 2.4 }));
    piece('fb-pieces', 'eggs', ell(100, 206, 5, 7, COL.cream, '#c9b98f', { d: 1.6 }) + ell(113, 206, 5, 7, '#f3e3c8', '#c9b98f', { d: 1.6 }));
    // the bowl and the spoon (stirs on "How?")
    piece('fb-pieces', 'bowl', pc([[166, 194], [214, 194], [210, 206], [200, 213], [180, 213], [170, 206]], COL.cream, '#5a8fd6') +
      ell(190, 194, 24, 3.6, '#e9e1cf', null, flat) + ell(190, 194, 20, 2.6, '#f3d9a0', null, flat));
    piece('fb-pieces', 'spoon', k.limb([170, 184], [194, 199], 3.4, COL.wood) + ell(195, 199, 3.6, 2.4, COL.wood, null, flat), { pivot: [192, 198] });
    // the cake they make
    piece('fb-pieces', 'cake', ell(340, 212, 28, 3.4, COL.cream, null, flat) +
      pc([[318, 210], [362, 210], [362, 186], [318, 186]], '#f6c99a', '#c98a4e', { sharp: true }) +
      pc([[316, 188], [364, 188], [364, 180], [352, 177], [340, 176], [328, 177], [316, 180]], '#ff9fbf', '#d95f8a') +
      ell(324, 192, 3, 4.4, '#ff9fbf', null, flat) + ell(344, 193, 3, 5, '#ff9fbf', null, flat) + ell(358, 191, 2.6, 3.6, '#ff9fbf', null, flat) +
      disc(340, 172, 4, COL.red, null, flat), { pivot: [340, 212] });
  }
},

// 6 ---- the rainy street: a boy and his umbrella -----------------------------------------
rain: {
  seed: 61,
  stations: [
    { q: 'Who?', ans: 'a boy', to: [154, 184, 0] },
    { q: 'What is he doing?', ans: 'splashing', on: ['splash'], play: { boy: 'jump' }, to: [128, 246, 30], ansAt: [62, 222] },
    { q: 'Where?', ans: 'in the street', to: [290, 236, 90] },
    { q: 'When?', ans: 'a rainy day', to: [320, 72, 90] },
    { q: 'What does he hold?', ans: 'an umbrella', to: [240, 122, 180] },
    { q: 'Why the umbrella?', ans: 'to stay dry', to: [184, 100, 90] },
    { q: 'What colour are his boots?', ans: 'green', to: [184, 240, 180] },
    { q: 'Who else?', ans: 'a snail', to: [314, 220, 0] }
  ],
  draw(k) {
    const { out, piece, pc, ell, shade, flat, line, stitchD } = k;
    k.board('#9fb4c8');
    // two houses with warm windows
    const win = (x, y, w, h) => pc([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], '#ffe39a', '#c9a24a', { sharp: true, d: 2 });
    out('fb-far', pc([[10, 214], [130, 214], [130, 110], [10, 110]], '#d98c5f', '#9a5a38', { sharp: true }) +
      pc([[0, 112], [70, 66], [140, 112]], '#7a3e2e', '#4f281e', { sharp: true }) +
      win(26, 128, 30, 28) + win(84, 128, 30, 28) + pc([[56, 214], [84, 214], [84, 176], [56, 176]], '#5a3a2a', null, { sharp: true, d: 2 }));
    out('fb-far', pc([[230, 214], [390, 214], [390, 96], [230, 96]], '#c9b07a', '#8a7650', { sharp: true }) +
      pc([[222, 98], [398, 98], [398, 88], [222, 88]], '#6b5a44', null, { line: false, sharp: true }) +
      win(246, 112, 30, 28) + win(296, 112, 30, 28) + win(346, 112, 30, 28) + win(246, 160, 30, 28) + win(346, 160, 30, 28) +
      pc([[296, 214], [326, 214], [326, 166], [296, 166]], '#3d6fb0', null, { sharp: true, d: 2 }));
    // pavement and kerb
    k.land('fb-mid', [[-10, 212], [410, 210], [410, 310], [-10, 310]], '#a3a5aa');
    out('fb-mid', stitchD('M0 226L400 224', '#ececec', 1.2) + stitchD('M90 228L80 300M220 226L216 300M340 225L344 300', '#c7c9cd', 1));
    // puddles and the falling rain
    out('fb-near', ell(170, 250, 42, 9, '#6f9fd0', '#cfe3f5') + ell(320, 270, 30, 7, '#6f9fd0', '#cfe3f5') + k.fall(0, 0, 400, 252, 24, false));
    // the boy: orange raincoat, green boots, a yellow umbrella over his head
    let umb = `<path d="M14 -106V-48q0 6 -5 6" fill="none" stroke="#5a3a2a" stroke-width="2.4" stroke-linecap="round"/>` +
      pc([[-30, -104], [-24, -124], [-8, -138], [14, -142], [36, -138], [52, -124], [58, -104], [47, -108], [36, -104], [25, -108], [14, -104], [3, -108], [-8, -104], [-19, -108]], COL.yellow, '#c98a12');
    for (const x of [-8, 14, 36]) umb += line([[14, -141], [x, -105]], '#e0b020', 1);
    k.person('boy', { x: 170, y: 246, kind: 'trousers', low: COL.navy, top: COL.orange, hair: 'short', hairCol: HAIR.ginger, boots: COL.green, arms: { l: [-12, -27], r: [14, -52] }, after: umb });
    // the splash round his boots
    let sp = '';
    for (const [x, y, r] of [[140, 236, 3], [148, 226, 2.4], [196, 228, 2.6], [204, 238, 3], [170, 222, 2]]) sp += ell(x, y, r, r * 1.3, '#cfe3f5', null, flat);
    piece('fb-near', 'splash', sp + `<path d="M132 248q6 -10 12 -2M196 246q6 -8 12 2" fill="none" stroke="#cfe3f5" stroke-width="2.4" stroke-linecap="round"/>`, { pivot: [170, 248] });
    k.snail('snail', { x: 330, y: 228 });
  }
},

// 7 ---- the farm: a girl feeds the hens ----------------------------------------------------
farm: {
  seed: 71,
  stations: [
    { q: 'Who?', ans: 'a girl', to: [186, 162, 0] },
    { q: 'What is she doing?', ans: 'feeding the hens', to: [250, 214, 90], ansAt: [290, 128] },
    { q: 'What does she throw?', ans: 'corn', to: [246, 204, 90] },
    { q: 'How many hens?', ans: 'four', to: [318, 224, 90] },
    { q: 'Which one is smallest?', ans: 'the chick', to: [282, 240, 90] },
    { q: 'Where?', ans: 'on the farm', to: [70, 100, 90] },
    { q: 'Who else?', ans: 'a cow', to: [352, 144, 90] },
    { q: 'What colour is the barn?', ans: 'red', to: [96, 120, 90] }
  ],
  draw(k) {
    const { out, piece, pc, ell, shade, line } = k;
    k.board('#b6dcf0');
    out('fb-far', k.sun(360, 48, 18) + k.cloud(220, 40, 0.8));
    k.land('fb-far', [[-10, 190], [90, 168], [200, 180], [300, 160], [410, 176], [410, 300], [-10, 300]], '#a7cfa0');
    // red barn with a white X door
    out('fb-far', pc([[20, 200], [120, 200], [120, 130], [70, 104], [20, 130]], '#b8432f', '#f6efe0', { sharp: true }) +
      pc([[50, 200], [90, 200], [90, 160], [50, 160]], '#8a2e22', null, { line: false, sharp: true }) +
      line([[50, 160], [90, 200]], '#f6efe0', 2.4) + line([[90, 160], [50, 200]], '#f6efe0', 2.4) +
      pc([[60, 140], [80, 140], [80, 124], [60, 124]], '#f6efe0', null, { line: false, sharp: true }));
    // the yard, the cow behind the fence
    k.land('fb-mid', [[-10, 206], [410, 200], [410, 310], [-10, 310]], '#c9a86a');
    k.cow('cow', { x: 320, y: 206, part: 'fb-mid' });
    let fence = pc([[240, 176], [400, 174], [400, 182], [240, 184]], '#e8d9b0', '#a99a78', { sharp: true, d: 2 }) + pc([[240, 192], [400, 190], [400, 198], [240, 200]], '#e8d9b0', '#a99a78', { sharp: true, d: 2 });
    for (let x = 244; x < 400; x += 40) fence += pc([[x, 206], [x + 8, 206], [x + 8, 168], [x + 4, 164], [x, 168]], '#d6c595', null, { line: false, sharp: true });
    out('fb-mid', fence);
    for (const [x, y] of [[30, 230], [120, 286], [380, 290], [200, 296]]) out('fb-near', k.tuft(x, y, '#6f9e4f'));
    // the girl in blue overalls throwing corn
    k.person('girl', { x: 200, y: 226, kind: 'trousers', low: '#3d6fb0', apron: '#3d6fb0', top: COL.yellow, hair: 'pony', hairCol: HAIR.blond, arms: { l: [-12, -27], r: [20, -42] } });
    let corn = '';
    for (const [x, y] of [[228, 190], [236, 200], [244, 212], [252, 222], [262, 230], [272, 236], [240, 232], [256, 238], [232, 222]]) corn += ell(x, y, 2.2, 1.6, COL.yellow, null, { line: false });
    piece('fb-pieces', 'corn', corn);
    // four hens and a chick
    k.hen('hen1', { x: 140, y: 244 });
    k.hen('hen2', { x: 250, y: 240, col: COL.woodD, flip: true });
    k.hen('hen3', { x: 318, y: 246, flip: true });
    k.hen('hen4', { x: 362, y: 236, col: COL.woodD, flip: true });
    k.chick('chick', { x: 282, y: 254, flip: true });
  }
},

// 8 ---- the pond: a girl and the ducks --------------------------------------------------------
pond: {
  seed: 81,
  stations: [
    { q: 'Who?', ans: 'a girl', to: [84, 158, 180] },
    { q: 'Where?', ans: 'at the pond', to: [160, 252, 90], ansAt: [150, 206] },
    { q: 'What does she see?', ans: 'ducks', to: [232, 218, 90] },
    { q: 'How many ducks?', ans: 'three', to: [276, 232, 90] },
    { q: 'Which one is the mum?', ans: 'the big one', to: [236, 218, 90] },
    { q: 'Who else?', ans: 'a frog', play: { frog: 'hop' }, to: [340, 228, 90] },
    { q: 'What colour is the frog?', ans: 'green', to: [340, 228, 90] }
  ],
  draw(k) {
    const { out, pc, ell, shade, flat, line, stitchD } = k;
    k.board('#a9d6ee');
    out('fb-far', k.sun(70, 50, 18) + k.cloud(300, 44, 0.9));
    k.land('fb-far', [[-10, 190], [120, 170], [260, 180], [410, 166], [410, 300], [-10, 300]], COL.grassFar);
    out('fb-far', k.tree(340, 184, 0.6, false) + k.tree(382, 188, 0.5, false));
    k.land('fb-mid', [[-10, 196], [410, 190], [410, 310], [-10, 310]], COL.grass);
    // the pond with ripples and a lily pad
    out('fb-mid', pc(k.inset([[86, 240], [120, 216], [236, 208], [352, 214], [390, 240], [352, 266], [236, 272], [120, 266]], 0), '#4f9bd0', '#cfe3f5'));
    out('fb-mid', stitchD('M150 230q10 -4 20 0M300 256q10 -4 20 0M190 262q10 -4 20 0', '#cfe3f5', 1.2));
    const lily = [];
    for (let i = 0; i <= 12; i++) { const t = 0.35 + i / 12 * 5.6; lily.push([340 + Math.cos(t) * 24, 252 + Math.sin(t) * 7]); }
    lily.push([340, 252]);
    out('fb-mid', pc(lily, '#3f8a3c', '#2a5e28', { d: 2 }));
    // reeds
    let reeds = '';
    for (const [x, h] of [[92, 40], [100, 52], [108, 36], [384, 46], [392, 34]]) reeds += k.limb([x, 246], [x + 2, 246 - h], 2.4, '#3f7a37') + ell(x + 2, 246 - h + 6, 2.6, 7, '#7d5128', null, flat);
    out('fb-near', reeds);
    // the girl on the bank
    k.person('girl', { x: 56, y: 226, top: COL.sky, hair: 'bob', hairCol: HAIR.choc, bow: COL.yellow });
    // mum duck and two ducklings, the frog on the lily pad
    k.duck('mum', { x: 230, y: 240, s: 1.3, col: '#a0784a', flip: true });
    k.duck('duck1', { x: 276, y: 244, s: 0.6, col: COL.yellow, flip: true });
    k.duck('duck2', { x: 302, y: 242, s: 0.6, col: COL.yellow, flip: true });
    k.frog('frog', { x: 340, y: 249 });
  }
},

// 9 ---- the bus stop: a boy and his mum -------------------------------------------------------
bus: {
  seed: 91,
  stations: [
    { q: 'Who?', ans: 'a boy', to: [96, 184, 0] },
    { q: 'Who else?', ans: 'his mum', to: [170, 166, 180] },
    { q: 'Where?', ans: 'at the bus stop', to: [44, 122, 180] },
    { q: 'What are they waiting for?', ans: 'the bus', at: { bus: [0, 0] }, to: [270, 134, 90] },
    { q: 'What colour is the bus?', ans: 'green', to: [300, 134, 90] },
    { q: 'Who drives it?', ans: 'a lady', to: [188, 148, 90] },
    { q: 'Whose bag is it?', ans: 'the boy\u2019s', to: [66, 216, 90], ansAt: [52, 164] },
    { q: 'How will they go?', ans: 'by bus', to: [330, 134, 90] }
  ],
  draw(k) {
    const { out, piece, pc, disc, shade, flat, stitchD } = k;
    k.board('#bfe0f2');
    out('fb-far', k.cloud(80, 40, 0.8) + k.cloud(300, 30, 0.7));
    // the town behind
    const block = (x0, x1, top, c) => {
      let s = pc([[x0, 180], [x1, 180], [x1, top], [x0, top]], c, shade(c, 0.7), { sharp: true });
      for (let y = top + 10; y < 170; y += 18) for (let x = x0 + 8; x < x1 - 10; x += 16) s += `<rect x="${x}" y="${y}" width="8" height="10" fill="#e6eef6" opacity=".8"/>`;
      return s;
    };
    out('fb-far', block(0, 60, 110, '#a9b8cf') + block(150, 200, 90, '#9fb0c8') + block(205, 260, 60, '#b7c3d6') + block(265, 330, 100, '#93a4be') + block(335, 400, 76, '#a9b8cf'));
    // road and pavement
    out('fb-mid', pc([[-10, 178], [410, 178], [410, 222], [-10, 222]], '#6b6e74', null, { line: false, sharp: true }) + stitchD('M0 200H400', '#f6efe0', 2));
    k.land('fb-mid', [[-10, 220], [410, 218], [410, 310], [-10, 310]], '#c2c4c8');
    // the green bus with a lady driver; slides in from the right
    let bus = pc([[176, 208], [388, 208], [392, 196], [392, 146], [384, 136], [184, 136], [172, 150], [170, 196]], COL.green, '#e6f3e0');
    bus += pc([[176, 146], [200, 146], [200, 176], [174, 176]], '#cfe8f6', null, { line: false, sharp: true });
    for (let x = 212; x < 380; x += 34) bus += pc([[x, 146], [x + 26, 146], [x + 26, 172], [x, 172]], '#cfe8f6', null, { line: false, sharp: true });
    bus += pc([[172, 182], [392, 182], [392, 188], [172, 188]], COL.yellow, null, { line: false, sharp: true }) + disc(176, 196, 3, '#ffe39a', null, flat);
    // the driver in the windscreen (head and hair only)
    bus += disc(188, 159, 10, HAIR.choc, null, flat) + disc(188, 161, 8.5, SKIN.one, null, flat) + pc([[179, 158], [181, 152], [188, 149], [195, 152], [197, 158], [192, 155], [184, 155]], HAIR.choc, null, flat) +
      pc([[180, 176], [196, 176], [194, 170], [182, 170]], '#4f7fb8', null, flat);
    for (const x of [214, 350]) bus += disc(x, 210, 13, '#2a2420', null, flat) + disc(x, 210, 5, '#bfc4c9', null, flat);
    piece('fb-mid', 'bus', bus);
    piece('fb-face', 'bus', k.face(188, 161, 0.66));
    // bus stop sign
    out('fb-near', k.limb([30, 248], [30, 130], 4, '#8d8f94') + disc(30, 122, 12, COL.blue, '#fbf7ec') +
      pc([[23, 118], [37, 118], [37, 127], [23, 127]], '#fbf7ec', null, { line: false, sharp: true }));
    // the boy, his bag, his mum
    piece('fb-pieces', 'bag', pc([[54, 248], [78, 248], [78, 224], [74, 220], [58, 220], [54, 224]], COL.orange, '#a85a14') +
      pc([[54, 230], [78, 230], [76, 222], [56, 222]], shade(COL.orange, 0.85), null, flat) + `<path d="M60 220q6 -10 12 0" fill="none" stroke="#a85a14" stroke-width="2"/>`);
    k.person('boy', { x: 110, y: 248, kind: 'trousers', low: '#6b5a44', top: '#5a8fd6', hair: 'short', hairCol: HAIR.ginger });
    k.person('mum', { x: 152, y: 248, s: 1.3, kind: 'trousers', low: '#2d3a5a', top: '#2fa59a', hair: 'bun', hairCol: HAIR.ginger });
  }
},

// 10 ---- a birthday party: the girl turns four --------------------------------------------------
party: {
  seed: 101,
  stations: [
    { q: 'Who?', ans: 'a girl', to: [136, 158, 0] },
    { q: 'What is on the table?', ans: 'a cake', to: [170, 200, 0] },
    { q: 'How many candles?', ans: 'four', to: [200, 156, 90] },
    { q: 'Whose birthday is it?', ans: 'the girl\u2019s', to: [136, 158, 0] },
    { q: 'How old is she?', ans: 'four', to: [200, 156, 90] },
    { q: 'Who else?', ans: 'a boy', to: [304, 158, 180] },
    { q: 'What does he bring?', ans: 'a present', to: [306, 196, 180], ansAt: [345, 234] },
    { q: 'What colour is her balloon?', ans: 'blue', to: [117, 90, 180] }
  ],
  draw(k) {
    const { out, piece, pc, disc, ell, shade, flat, line, cls } = k;
    k.board('#ffe1ec');
    // bunting across the top
    let bunt = `<path d="M-10 18Q200 44 410 18" fill="none" stroke="#f6efe0" stroke-width="1.6"/>`;
    const bc = [COL.yellow, COL.blue, COL.green, COL.orange, COL.purple];
    for (let i = 0; i < 12; i++) { const x = 10 + i * 34, y = 18 + Math.sin(i / 11 * Math.PI) * 12; bunt += pc([[x - 10, y], [x + 10, y + 1], [x, y + 18]], bc[i % 5], null, { line: false, sharp: true }); }
    out('fb-far', bunt);
    // balloons; the blue one is tied to the girl's hand
    const balloon = (x, y, c) => ell(x, y, 15, 19, c, shade(c, 0.65)) + pc([[x - 3, y + 21], [x + 3, y + 21], [x, y + 18]], c, null, { line: false, sharp: true }) +
      `<ellipse cx="${x - 5}" cy="${y - 7}" rx="3" ry="5" fill="#ffffff" opacity=".35"/>`;
    out('fb-far', balloon(60, 70, COL.yellow) + line([[60, 91], [66, 130], [58, 170], [64, 212]], '#f6efe0', 1.2) +
      balloon(340, 64, COL.green) + line([[340, 85], [334, 130], [342, 170], [336, 212]], '#f6efe0', 1.2));
    const girl = k.person('girl', { x: 150, y: 222, top: COL.orange, hair: 'long', hairCol: HAIR.brown, hat: { type: 'party', col: COL.blue }, arms: { l: [-18, -40], r: [12, -27] } });
    out('fb-far', balloon(100, 88, COL.blue));
    out('fb-pieces', line([[100, 109], [112, 140], [girl.l[0] - 2, 160], girl.l], '#f6efe0', 1.2));
    k.person('boy', { x: 290, y: 222, top: COL.green, kind: 'shorts', hair: 'curly', hairCol: HAIR.dark, hat: { type: 'party', col: COL.yellow }, arms: { l: [-12, -30], r: [12, -30] } });
    piece('fb-pieces', 'present', pc([[276, 208], [304, 208], [304, 184], [276, 184]], COL.purple, '#5a3a9a', { sharp: true }) +
      pc([[288, 208], [292, 208], [292, 184], [288, 184]], COL.yellow, null, { line: false, sharp: true }) +
      ell(285, 181, 5, 3, COL.yellow, null, flat) + ell(295, 181, 5, 3, COL.yellow, null, flat), { pivot: [290, 208] });
    // the tablecloth (over their legs)
    out('fb-pieces', pc([[30, 212], [370, 212], [374, 262], [26, 262]], COL.cream, '#ff9fbf') +
      ell(96, 222, 16, 3.6, '#e9e1cf', null, flat) + ell(304, 222, 16, 3.6, '#e9e1cf', null, flat));
    // the cake with four candles
    let cake = ell(200, 214, 34, 4, '#e9e1cf', null, flat) +
      pc([[172, 212], [228, 212], [228, 186], [172, 186]], '#f6c99a', '#c98a4e', { sharp: true }) +
      pc([[170, 189], [230, 189], [230, 182], [200, 180], [170, 182]], '#ff9fbf', '#d95f8a') +
      ell(180, 193, 3, 4.4, '#ff9fbf', null, flat) + ell(204, 194, 3, 5, '#ff9fbf', null, flat) + ell(222, 192, 2.6, 3.6, '#ff9fbf', null, flat);
    [182, 194, 206, 218].forEach((x, i) => {
      cake += pc([[x - 2, 183], [x + 2, 183], [x + 2, 170], [x - 2, 170]], i % 2 ? COL.blue : COL.yellow, null, { line: false, sharp: true }) +
        `<g class="${cls('flick')}">${ell(x, 165, 2.6, 4.6, '#ffb43a', null, flat)}${ell(x, 166, 1.2, 2.4, '#fff3b0', null, flat)}</g>`;
    });
    piece('fb-pieces', 'cake', cake);
  }
},

// 11 ---- snow: a boy builds a snowman --------------------------------------------------------------
snow: {
  seed: 111,
  stations: [
    { q: 'Who?', ans: 'a boy', to: [126, 178, 0] },
    { q: 'What is he making?', ans: 'a snowman', to: [282, 136, 180] },
    { q: 'When?', ans: 'in winter', to: [60, 90, 90] },
    { q: 'What is the nose?', ans: 'a carrot', to: [282, 140, 180] },
    { q: 'How many buttons?', ans: 'three', to: [266, 172, 180] },
    { q: 'What colour is the scarf?', ans: 'blue', to: [280, 157, 180] },
    { q: 'Who else?', ans: 'a robin', to: [262, 102, 90] },
    { q: 'How does he feel?', ans: 'happy', to: [126, 178, 0] }
  ],
  draw(k) {
    const { out, piece, pc, disc, fp, straight, shade, line } = k;
    k.board('#c9dcef');
    out('fb-far', k.pine(40, 204, 1.1, true) + k.pine(90, 198, 0.8, true) + k.pine(366, 204, 1, true));
    k.land('fb-far', [[-10, 200], [100, 184], [220, 194], [330, 180], [410, 192], [410, 300], [-10, 300]], '#e9eef5');
    k.land('fb-mid', [[-10, 226], [120, 216], [260, 224], [410, 214], [410, 310], [-10, 310]], '#f6f8fb');
    out('fb-near', k.fall(0, 0, 400, 244, 30, true));
    // the snowman: three balls, twig arms, a blue scarf; friendly face
    const sw = '#fbfcfe', st = '#b9c8d8';
    piece('fb-pieces', 'snowman', disc(260, 214, 30, sw, st) + disc(260, 172, 22, sw, st) +
      line([[242, 170], [216, 152]], '#7d5128', 2.2) + line([[224, 158], [218, 148]], '#7d5128', 1.6) +
      line([[278, 170], [304, 150]], '#7d5128', 2.2) + line([[296, 156], [304, 146]], '#7d5128', 1.6) +
      disc(260, 138, 16, sw, st) +
      pc([[244, 152], [276, 152], [278, 160], [242, 160]], COL.blue, '#fbf7ec', { d: 2 }) + pc([[266, 158], [274, 158], [278, 182], [270, 182]], COL.blue, '#fbf7ec', { d: 2 }));
    piece('fb-face', 'snowman', `<g transform="translate(260 138)"><path d="M-8 -4q2.6 -2.8 5.2 0M2.8 -4q2.6 -2.8 5.2 0" fill="none" stroke="#3a3430" stroke-width="1.6" stroke-linecap="round"/>` +
      `<circle cx="-9" cy="3" r="2.6" fill="#f4a0a0" opacity=".45"/><circle cx="9" cy="3" r="2.6" fill="#f4a0a0" opacity=".45"/>` +
      `<path d="M-4 8q4 3 8 0" fill="none" stroke="#3a3430" stroke-width="1.4" stroke-linecap="round"/></g>`);
    piece('fb-pieces', 'carrot', fp(straight([[259, 137], [280, 140], [259, 143]]), COL.orange) + line([[264, 138], [264, 142]], '#c96a1a', 0.8), { pivot: [260, 140] });
    piece('fb-pieces', 'buttons', [162, 172, 182].map(y => disc(258, y, 2.6, '#3a3430', null, { line: false })).join(''), { pivot: [258, 172] });
    k.robin('robin', { x: 260, y: 123, flip: true });
    // the boy in a woolly hat and boots
    k.person('boy', { x: 140, y: 240, kind: 'trousers', low: COL.navy, top: COL.green, hair: 'short', hairCol: HAIR.brown, hat: { type: 'woolly', col: COL.purple }, boots: '#7a2e2a', arms: { l: [-12, -27], r: [22, -36] } });
  }
},

// 12 ---- bedtime: dad reads a story --------------------------------------------------------------
bedtime: {
  seed: 121,
  stations: [
    { q: 'Who?', ans: 'a girl', to: [244, 170, 90] },
    { q: 'Where is she?', ans: 'in bed', to: [320, 210, 90] },
    { q: 'When?', ans: 'at night', at: { moon: [0, -34] }, to: [136, 70, 180] },
    { q: 'What does she hug?', ans: 'a teddy', to: [270, 184, 90] },
    { q: 'Who else?', ans: 'her dad', to: [130, 150, 0], ansAt: [56, 166] },
    { q: 'What is he doing?', ans: 'reading a story', to: [180, 180, 90], ansAt: [262, 122] },
    { q: 'How many stars?', ans: 'five', to: [162, 100, 180] },
    { q: 'What colour is her duvet?', ans: 'pink', to: [340, 200, 90] }
  ],
  draw(k) {
    const { out, piece, pc, ell, shade, flat, line, cls } = k;
    k.board('#5d6aa6');
    // the window: frame, night sky, the moon low (rises on "When?"), stars
    out('fb-far', pc([[34, 34], [166, 34], [166, 144], [34, 144]], '#e8d9b0', '#a99a78', { sharp: true }) +
      pc([[42, 42], [158, 42], [158, 136], [42, 136]], '#1f2c5a', null, { line: false, sharp: true }));
    piece('fb-far', 'moon', k.moon(118, 104, 15), { pivot: [118, 104] });
    piece('fb-far', 'stars', `<g class="${cls('twinkle')}">` + [[58, 58], [86, 84], [148, 58], [62, 118], [146, 122]].map(([x, y]) => k.star(x, y, 5.5)).join('') + '</g>');
    out('fb-far', pc([[38, 136], [162, 136], [164, 146], [36, 146]], '#d6c595', null, { line: false, sharp: true }) +
      pc([[26, 30], [46, 30], [42, 150], [24, 150]], '#8b5bd6', '#5a3a9a') + pc([[154, 30], [174, 30], [176, 150], [158, 150]], '#8b5bd6', '#5a3a9a'));
    // floor, rug, chair, bed
    k.land('fb-mid', [[-10, 250], [410, 246], [410, 310], [-10, 310]], '#8a6a4e');
    out('fb-mid', ell(150, 278, 90, 14, '#e0a040', '#fff3d0'));
    out('fb-mid', pc([[122, 234], [130, 234], [130, 168], [122, 168]], '#8a5a34', null, { sharp: true, d: 2 }) +
      pc([[124, 226], [176, 226], [176, 234], [124, 234]], '#8a5a34', null, { sharp: true, d: 2 }) +
      k.limb([128, 234], [128, 252], 3, '#6b4528') + k.limb([172, 234], [172, 252], 3, '#6b4528'));
    out('fb-mid', pc([[214, 250], [384, 250], [384, 222], [214, 222]], '#e8d9b0', '#a99a78', { sharp: true }) +
      pc([[196, 252], [220, 252], [220, 150], [208, 140], [196, 150]], COL.wood, '#7d5128') +
      pc([[376, 252], [392, 252], [392, 196], [376, 196]], COL.wood, '#7d5128', { sharp: true, d: 2 }) +
      ell(246, 200, 26, 11, COL.cream, '#c9b98f'));
    // the girl lying on her pillow (head and hair), her duvet, her teddy
    const fringe = [[-13, -60], [-13, -70], [-6, -76], [4, -77], [11, -73], [13, -64], [8, -67], [2, -66], [-3, -68], [-8, -65]].map(([x, y]) => [x + 244, y + 250]);
    piece('fb-pieces', 'girl', pc(k.inset([[226, 186], [232, 172], [246, 168], [260, 174], [264, 190], [256, 198], [232, 198]], 0), HAIR.choc, null, flat) +
      pc([[231.5, 188], [234, 179], [244, 175.5], [254, 179], [256.5, 188], [254, 197], [244, 200.5], [234, 197]], SKIN.one, null, flat) +
      pc(fringe, HAIR.choc, shade(HAIR.choc, 0.6), { d: 2 }));
    piece('fb-face', 'girl', k.face(244, 188, 1, { mouth: '#b0503a' }));
    out('fb-pieces', pc([[226, 202], [384, 196], [388, 248], [222, 250]], '#ff9fbf', '#fbf7ec'));
    for (const [x, y] of [[290, 222], [340, 214], [360, 236]]) out('fb-pieces', `<path d="M${x} ${y + 4}l-5 -5a3 3 0 0 1 5 -3a3 3 0 0 1 5 3z" fill="#fbf7ec" opacity=".8"/>`);
    out('fb-pieces', k.teddy(270, 198, 1.1) + line([[262, 206], [278, 206]], '#7d5128', 2.6));
    // dad on the chair with a book
    k.person('dad', { x: 148, y: 230, s: 1.3, sit: true, kind: 'trousers', low: COL.navy, top: COL.grass, hair: 'short', hairCol: HAIR.dark, arms: { l: [18, -32], r: [24, -34] } });
    piece('fb-pieces', 'book', pc([[166, 182], [182, 186], [182, 202], [166, 198]], COL.blue, null, { line: false, sharp: true }) +
      pc([[168, 184], [180, 188], [180, 200], [168, 196]], COL.cream, null, { line: false, sharp: true }) +
      pc([[180, 188], [192, 184], [192, 196], [180, 200]], COL.cream, null, { line: false, sharp: true }) +
      line([[170, 189], [178, 191]], '#a99a78', 0.8) + line([[182, 191], [190, 189]], '#a99a78', 0.8));
  }
}
};

// page order (pages.js uses these ids)
window.QSCENE_ORDER = ['park', 'beach', 'picnic', 'garden', 'kitchen', 'rain', 'farm', 'pond', 'bus', 'party', 'snow', 'bedtime'];
})();
