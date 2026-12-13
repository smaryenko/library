// ROCKET CAT: the story, eight comic pages. Every panel is drawn in the portrait
// DESIGN frame of its template (comic.js TEMPLATES; 800 x 1130 page), with the
// backgrounds running BLEED past the frame so the landscape page can fit the
// same drawing into its own, similar frame.
//   1 T5  the ball goes to the Moon (port of the approved preview page)
//   2 T5  the friends build a rocket
//   3 T3  all aboard, 3... 2... 1..., WHOOOOSH!
//   4 T4  through the clouds, a plane, geese, into space
//   5 T5  floating in space, the bone, a satellite, next stop the Moon
//   6 T4  BUMP! on the Moon, helmets, big jumps, the ball in a crater
//   7 T5  home: Earth grows, hot, the parachute, SPLASH!
//   8 T4  BRRR!, ball games, WHERE NEXT?, sunset, THE END
// Motion: a class on a wrapper <g> (never on a <g> that already has a transform:
// a CSS animation replaces the transform attribute).
(function (root) {
'use strict';
const K = root.COMIC;
const { C, INK, BLEED: B, P, f1, brush, line, part, circlePts, rng, place, balloon, caption, sfx, sky, stars,
  ball, cloud, sun, fence, grass, bush, house, burst, smallBird, moon, sparkle, bulb, focusLines, speedLines,
  rocket, flame, smoke, earth, plane, goose, satellite, parachute, splash, drops, bone, moonGround, cat, mouse, dog, bird } = K;

// ---- helpers ------------------------------------------------------------------
const box = f => { const [x, y, w, h] = K.bbox(f); return { x0: x, y0: y, x1: x + w, y1: y + h, cx: x + w / 2, cy: y + h / 2 }; };
// a placed drawing inside a motion wrapper
const at = (x, y, s, inner, cls = '', rot = 0) => cls ? `<g class="${cls}">${place(x, y, s, inner, '', rot)}</g>` : place(x, y, s, inner, '', rot);
const wrap = (cls, inner) => `<g class="${cls}">${inner}</g>`;
const shadow = (cx, cy, rx, col = C.grassD) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${f1(rx * 0.14)}" fill="${col}" opacity="0.7"/>`;
// faces in the rocket's portholes
const face = (who, expr = 'happy', look = [0, 0]) => (x, y) => place(x, y + 3, 0.27, K.face(who, expr, look));
const two = (a, b, expr = 'happy') => (x, y) => place(x - 9, y + 5, 0.19, K.face(a, expr, [0.4, 0])) + place(x + 9, y + 5, 0.19, K.face(b, expr, [-0.4, 0]));
const crew = (expr = 'happy') => [face('cat', expr, [0.2, -0.3]), two('mouse', 'bird', expr), face('dog', expr)];
// the rocket with its flame (local coords: base at 0, 0, nose up)
const fired = (win, o = {}, u = '') => flame(0, 14, 66, o.flameH || 160, u ? `${u}-flick` : '') + rocket(win, o);
// a porthole / round window looking out: frame, clipped view, glint
function view(cx, cy, r, inner) {
  const cid = K.id('v');
  return `<circle cx="${cx}" cy="${cy}" r="${r + 14}" fill="#c9ced6" stroke="${INK}" stroke-width="3.4"/>` +
    brush([[cx - r - 6, cy + 8], [cx - r * 0.4, cy + r + 8]], 4, { fill: '#8b929c' }) +
    `<clipPath id="${cid}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#${cid})">${inner}</g>` +
    `<circle cx="${cx}" cy="${cy}" r="${r}" fill="none" stroke="${INK}" stroke-width="3"/>` +
    brush([[cx - r * 0.62, cy - r * 0.2], [cx - r * 0.3, cy - r * 0.62]], r * 0.12, { fill: '#fff', op: 0.75 }) +
    [0, 1, 2, 3, 4, 5].map(i => { const a = i / 6 * Math.PI * 2; return `<circle cx="${f1(cx + Math.cos(a) * (r + 7))}" cy="${f1(cy + Math.sin(a) * (r + 7))}" r="2.6" fill="${INK}"/>`; }).join('');
}
// the inside of the rocket: painted card, seams, rivets
function cabin(x0, y0, x1, y1) {
  let s = sky(x0, y0, x1, y1, '#3d5592', 'dotsNight');
  for (let x = x0 + 60; x < x1; x += 120) s += line([[x, y0], [x, y1]], 2.4, '#1e2c5a') + line([[x + 4, y0], [x + 4, y1]], 1.4, '#5f78b8');
  for (let y = y0 + 40; y < y1; y += 90) for (let x = x0 + 30; x < x1; x += 60) s += `<circle cx="${x}" cy="${y}" r="2.4" fill="#1e2c5a"/>`;
  return s;
}
function space(x0, y0, x1, y1, seed, n = 40) { return sky(x0, y0, x1, y1, C.space, 'dotsSpace') + stars(x0, y0, x1, y1, n, seed); }
function footprints(pts) {
  return pts.map(([x, y, rot], i) => `<g transform="translate(${x} ${y}) rotate(${rot})"><ellipse cx="${i % 2 ? 6 : -6}" cy="0" rx="7" ry="4" fill="#a9a28c" stroke="${INK}" stroke-width="1.4"/></g>`).join('');
}
function feathers(cx, cy, n, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = cx + (R() - 0.5) * 140, y = cy + (R() - 0.5) * 90, a = R() * 3;
    s += `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(a * 60)})">${part([[-10, 0], [0, -4], [10, 0], [0, 4]], C.goose, C.gooseD, { lw: 1.8, shade: 0.2 })}</g>`;
  }
  return s;
}
function pond(cx, cy, rx, ry) {
  return part(circlePts(cx, cy, rx, ry, 26), C.water, C.waterD, { shade: 0.8, weight: 2.6 }) +
    brush([[cx - rx * 0.5, cy - ry * 0.2], [cx - rx * 0.1, cy - ry * 0.3]], 3, { fill: '#fff', op: 0.8 }) + brush([[cx + rx * 0.2, cy + ry * 0.3], [cx + rx * 0.5, cy + ry * 0.2]], 3, { fill: '#fff', op: 0.8 });
}
// motion lines behind something that moved: arcs
const arcs = (pts, n = 3, col = INK) => Array.from({ length: n }, (_, i) => brush(pts.map(([x, y]) => [x - i * 6, y + i * 12]), 3.4 - i * 0.7, { fill: col })).join('');

// shared extra motion for the story pages
const MOTION = u => {
  const fb = 'transform-box:fill-box;';
  return `
  .cm-on .${u}-flick{${fb}transform-origin:50% 0%;animation:${u}-flick .14s ease-in-out 14 alternate}
  .cm-on .${u}-fly{animation:${u}-fly 1.6s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-dive{animation:${u}-dive 1.6s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-bob{animation:${u}-bob 1.4s ease-in-out 2}
  .cm-on .${u}-sway{${fb}transform-origin:50% 0%;animation:${u}-sway 1.2s ease-in-out 2}
  .cm-on .${u}-wave{${fb}transform-origin:0% 100%;animation:${u}-wave .5s ease-in-out 4}
  .cm-on .${u}-drift{animation:${u}-drift 2s ease-out both}
  .cm-on .${u}-pulse{${fb}transform-origin:50% 50%;animation:${u}-pulse .4s ease-in-out 6 alternate}
  @keyframes ${u}-flick{0%{transform:scaleY(1)}100%{transform:scaleY(.78) scaleX(1.08)}}
  @keyframes ${u}-fly{0%{transform:translate(-220px,190px)}100%{transform:none}}
  @keyframes ${u}-dive{0%{transform:translate(240px,-170px)}100%{transform:none}}
  @keyframes ${u}-bob{0%,100%{transform:none}50%{transform:translate(0,-14px)}}
  @keyframes ${u}-sway{0%,100%{transform:none}25%{transform:rotate(4deg)}75%{transform:rotate(-4deg)}}
  @keyframes ${u}-wave{0%,100%{transform:none}50%{transform:rotate(-16deg)}}
  @keyframes ${u}-drift{0%{transform:translate(0,-120px)}100%{transform:none}}
  @keyframes ${u}-pulse{0%{transform:scale(1);opacity:.75}100%{transform:scale(1.12);opacity:1}}`;
};
const page = (template, alt, panels, css) => K.PAGES.push({ template, alt, panels, css: u => MOTION(u) + (css ? css(u) : '') });

// =====================================================================================
// 1. ONE SUNNY MORNING (T5; the approved preview page)
// =====================================================================================
page('T5', 'Page 1. One sunny morning the cat bats her red ball in the garden. BOING! It flies up, higher and higher, all the way to the Moon. The cat looks up, worried, then gets an idea.', [
  u => {
    let s = sky(28 - B, 28 - B, 772 + B, 240, C.sky, 'dotsSky');
    s += sun(700, 92, 32) + cloud(230, 90, 150) + cloud(520, 64, 120) + cloud(840, 110, 110);
    s += fence(28 - B, 772 + B, 196, 300) + house(28, 150, 120, 300);
    s += bush(230, 296, 120, 3) + bush(690, 300, 150, 9) + bush(-30, 300, 110, 5);
    s += grass(28 - B, 772 + B, 290, 352 + B, 4) + shadow(438, 342, 80);
    s += place(440, 340, 0.9, cat('bat', 'happy', [0.7, -0.6], { armCls: `${u}-arm` }));
    s += `<g class="${u}-kick">` + [[0, 0], [10, 14], [20, 28]].map(([dx, dy], i) => brush([[512 - dx, 216 + dy], [540 - dx, 196 + dy], [566 - dx, 186 + dy]], 3.4 - i * 0.6)).join('') + ball(592, 168, 24) + `</g>`;
    s += caption(['ONE SUNNY MORNING...'], 40, 40, 15, `${u}-bub`);
    return s + balloon(['PLAY TIME!'], 316, 118, 17, [400, 176], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 366 - B, 414 + B, 700 + B, C.sky, 'dotsSky');
    s += wrap(`${u}-burst`, burst(196, 560, 230, 150, 14, 21));
    for (let i = 0; i < 7; i++) { const a = -Math.PI * 0.95 + i * 0.3; s += brush([[196 + Math.cos(a) * 128, 556 + Math.sin(a) * 118], [196 + Math.cos(a) * 158, 556 + Math.sin(a) * 146]], 5); }
    s += place(196, 584, 1.45, cat('bust', 'surprised', [0.75, -0.85], { headCls: `${u}-jolt` }));
    s += `<g class="${u}-up">` + [[0, 0], [-12, 6], [10, 8]].map(([dx, dy], i) => brush([[300 + dx, 520 + dy], [318 + dx, 478 + dy], [334 + dx, 446 + dy]], 3.6 - i * 0.7)).join('') + ball(346, 418, 20) + `</g>`;
    return s + sfx('BOING!', 52, 392, 40, -9, `${u}-sfx`) + balloon(['OH', 'NO!'], 84, 600, 15, [132, 604], `${u}-bub`);
  },
  u => {
    let s = sky(388 - B, 366 - B, 772 + B, 700 + B, C.sky2, 'dotsSky2');
    s += wrap(`${u}-speed`, speedLines(388 - B, 366 - B, 772 + B, 700 + B, 40, 5));
    s += cloud(520, 640, 170, `${u}-drift`) + cloud(712, 520, 110, `${u}-drift`);
    s += smallBird(476, 470, 1.1, `${u}-flap`);
    s += `<g class="${u}-rise">` + brush([[650, 560], [651, 508]], 5, { fill: '#fff' }) + brush([[638, 568], [640, 526]], 3, { fill: '#fff' }) + brush([[662, 566], [662, 528]], 3, { fill: '#fff' }) + ball(650, 480, 16) + `</g>`;
    return s + caption(['HIGHER...', 'AND HIGHER...'], 584, 380, 14, `${u}-bub`) + balloon(['WHAT WAS', 'THAT?'], 500, 410, 12, [478, 456], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 714 - B, 540 + B, 1000, C.sky, 'dotsSky');
    s += cloud(110, 790, 110) + cloud(470, 950, 120) + moon(410, 820, 64);
    s += wrap(`${u}-twinkle`, ball(470, 772, 7) + sparkle(488, 756, 12));
    s += fence(28 - B, 540 + B, 968, 1050) + bush(110, 1046, 120, 13) + bush(470, 1050, 110, 17) + bush(600, 1048, 100, 23);
    s += grass(28 - B, 540 + B, 1040, 1102 + B, 8) + shadow(190, 1094, 70);
    s += place(196, 1096, 0.82, cat('sit', 'worried', [0.8, -1], { headCls: `${u}-look` }));
    s += wrap(`${u}-drop`, part([[268, 902], [276, 920], [272, 930], [262, 930], [258, 920]], '#bfe8ff', '#7cc7ee', { shade: 0.4, lw: 2.2 }));
    return s + balloon(['MY BALL!', "IT'S GOING ALL THE", 'WAY TO THE MOON!'], 186, 770, 15, [208, 900], `${u}-bub`);
  },
  u => {
    let s = sky(554 - B, 714 - B, 772 + B, 1102 + B, C.night, 'dotsNight');
    s += wrap(`${u}-focus`, focusLines(663, 930, 56, 120, 420));
    s += place(663, 950, 1.02, cat('bust', 'determined', [0.2, -0.4]));
    s += bulb(720, 776, 26, `${u}-bulb`);
    return s + balloon(["I'VE GOT", 'AN IDEA!'], 646, 1060, 14, [652, 1000], `${u}-bub`);
  }
], u => {
  const fb = 'transform-box:fill-box;';
  return `
  .cm-on .${u}-arm{${fb}transform-origin:0% 100%;animation:${u}-bat .8s ease-out both}
  .cm-on .${u}-kick{animation:${u}-kick .9s cubic-bezier(.2,.9,.3,1) .25s both}
  .cm-on .${u}-up{animation:${u}-up .9s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-drop{animation:${u}-dropq 1s ease-in .5s both}
  .cm-on .${u}-look{animation:${u}-look 1.6s ease-in-out both}
  .cm-on .${u}-bulb-rays{${fb}transform-origin:50% 100%;animation:${u}-rays .6s ease-out 1.1s both}
  @keyframes ${u}-bat{0%{transform:rotate(38deg)}55%{transform:rotate(-10deg)}100%{transform:rotate(0)}}
  @keyframes ${u}-kick{0%{transform:translate(-70px,40px);opacity:0}25%{opacity:1}100%{transform:none}}
  @keyframes ${u}-up{0%{transform:translate(-140px,150px) scale(1.8)}100%{transform:none}}
  @keyframes ${u}-dropq{0%{transform:translate(0,-14px);opacity:0}30%{opacity:1}100%{transform:translate(0,10px);opacity:1}}
  @keyframes ${u}-look{0%{transform:translate(8px,-150px) rotate(4deg)}40%{transform:translate(8px,-150px) rotate(-24deg)}100%{transform:translate(8px,-150px) rotate(-14deg)}}
  @keyframes ${u}-rays{0%{transform:scale(.3);opacity:0}100%{transform:scale(1);opacity:1}}`;
});

// =====================================================================================
// 2. FRIENDS BUILD A ROCKET (T5)
// =====================================================================================
page('T5', 'Page 2. The cat calls her friends: a mouse, a dog and a bird. The mouse draws a plan: a rocket! The dog drags a big box. The bird paints stars while the cat tapes. The rocket is ready.', [
  u => {
    let s = sky(28 - B, 28 - B, 772 + B, 240, C.sky, 'dotsSky');
    s += sun(90, 80, 28) + cloud(330, 70, 120) + cloud(760, 120, 120);
    s += fence(28 - B, 772 + B, 190, 296) + bush(560, 296, 130, 31) + bush(40, 300, 110, 37);
    s += grass(28 - B, 772 + B, 290, 352 + B, 41);
    s += shadow(400, 338, 60) + place(400, 336, 0.74, cat('wave', 'happy', [-0.6, 0], { armCls: `${u}-wave` }));
    s += shadow(150, 344, 50) + at(150, 342, 0.62, mouse('wave', 'happy', [0.6, 0]), `${u}-slideL`);
    s += shadow(640, 344, 60) + at(640, 342, 0.62, dog('wave', 'happy', [-0.6, 0]), `${u}-slideR`);
    s += at(540, 190, 0.6, bird('float', 'happy', [-0.5, 0.3]), `${u}-fall`);
    s += caption(['SHE CALLED HER FRIENDS.'], 40, 40, 14, `${u}-bub`);
    return s + balloon(['WHO WANTS TO GO', 'TO THE MOON?'], 260, 140, 14, [370, 198], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 366 - B, 414 + B, 700 + B, C.wall, 'dotsDusk');
    s += wrap(`${u}-burst`, burst(220, 560, 210, 140, 12, 7, '#fff3c4', '#ffe27a'));
    s += place(190, 556, 1.0, mouse('bust', 'happy', [0.4, 0.6]));
    // the plan: a sheet of paper with a pencil sketch of a rocket
    const sheet = [[70, 600], [350, 584], [362, 712], [62, 724]];
    let sk = line([[210, 604], [232, 628], [240, 664], [236, 700], [184, 702], [180, 664], [188, 628], [210, 604]], 3, '#3a5fa8') +
      line([[184, 680], [160, 704], [184, 700]], 3, '#3a5fa8') + line([[236, 680], [260, 702], [236, 700]], 3, '#3a5fa8') +
      `<circle cx="210" cy="650" r="10" fill="none" stroke="#3a5fa8" stroke-width="3"/>` + line([[100, 620], [150, 616]], 2.4, '#3a5fa8') + line([[100, 640], [140, 637]], 2.4, '#3a5fa8') +
      line([[280, 620], [330, 616], [322, 640]], 2.4, '#3a5fa8') + line([[250, 680], [280, 660], [300, 664]], 2, '#d8312a');
    s += part(sheet, '#fbf8ef', '#e4dcc6', { d: 'M' + P(sheet) + 'Z', shade: 0.5, inner: sk });
    // paws holding it
    s += part(circlePts(84, 640, 16, 13, 12), C.mouse, C.mouseD) + part(circlePts(346, 628, 16, 13, 12), C.mouse, C.mouseD);
    return s + balloon(['A ROCKET!'], 300, 420, 17, [250, 480], `${u}-bub`);
  },
  u => {
    let s = sky(388 - B, 366 - B, 772 + B, 700 + B, C.sky, 'dotsSky');
    s += cloud(500, 420, 110) + fence(388 - B, 772 + B, 520, 610) + grass(388 - B, 772 + B, 604, 700 + B, 51);
    let g = '';
    // the big cardboard box, dragged along
    g += part([[400, 520], [610, 520], [622, 676], [392, 680]], C.card, C.cardD, { d: `M400 520L610 520L622 676L392 680Z`, weight: 3, inner: `<rect x="380" y="590" width="260" height="22" fill="#e9d9b5"/>` + brush([[420, 548], [470, 546]], 3, { fill: C.cardD }) + brush([[540, 640], [590, 638]], 3, { fill: C.cardD }) });
    g += part([[400, 520], [440, 492], [640, 494], [610, 520]], '#d9a670', C.cardD, { d: 'M400 520L440 492L640 494L610 520Z', shade: 0.4 });
    g += line([[622, 600], [650, 586]], 5) + shadow(700, 684, 56);
    g += at(700, 682, 0.66, dog('float', 'determined', [-1, 0], { tilt: -10 }), `${u}-shake`);
    g += drops(700, 520, 50, 4, 3);
    s += wrap(`${u}-slideL`, g);
    s += arcs([[380, 560], [352, 562]], 3) ;
    return s + sfx('HEAVE!', 420, 392, 26, -7, `${u}-sfx`) + balloon(['SO', 'HEAVY!'], 712, 502, 12, [702, 540], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 714 - B, 540 + B, 1102 + B, C.sky, 'dotsSky');
    s += cloud(450, 780, 110) + fence(28 - B, 540 + B, 960, 1050) + grass(28 - B, 540 + B, 1044, 1102 + B, 61);
    s += shadow(300, 1086, 110) + place(300, 1082, 1.05, rocket([], { col: C.card, colD: C.cardD }));
    // the cat tapes the fin; a roll of tape in her raised paw
    s += shadow(110, 1094, 50) + place(110, 1092, 0.66, cat('wave', 'determined', [1, -0.4], { armCls: `${u}-wave` }));
    s += `<circle cx="152" cy="984" r="14" fill="#e9d9b5" stroke="${INK}" stroke-width="2.6"/><circle cx="152" cy="984" r="6" fill="${C.sky}" stroke="${INK}" stroke-width="2"/>` + line([[164, 990], [196, 1010]], 7, '#e9d9b5');
    s += sfx('RIIIP!', 60, 900, 18, -10, `${u}-sfx`);
    // the bird hovers and paints a star; brush in its beak
    s += at(450, 940, 0.62, bird('float', 'determined', [-1, 0.2]), `${u}-bob`);
    s += line([[422, 880], [372, 862]], 5, C.woodD) + `<polygon points="372,856 352,862 370,870" fill="${C.fin}" stroke="${INK}" stroke-width="2"/>`;
    s += sparkle(336, 846, 14, `${u}-twinkle`) + sparkle(270, 800, 10, `${u}-twinkle`);
    return s + caption(['EVERYONE HELPED.'], 40, 726, 14, `${u}-bub`) + balloon(['PRETTY', 'STARS!'], 470, 800, 12, [458, 858], `${u}-bub`);
  },
  u => {
    let s = sky(554 - B, 714 - B, 772 + B, 1102 + B, C.dusk, 'dotsDusk');
    s += wrap(`${u}-focus`, focusLines(663, 920, 40, 150, 360, '#fff', 23, 0.6));
    s += grass(554 - B, 772 + B, 1060, 1102 + B, 71);
    s += place(663, 1050, 0.74, rocket([]));
    s += sparkle(600, 820, 14, `${u}-twinkle`) + sparkle(736, 880, 11, `${u}-twinkle`);
    // all four in a row at the foot of the rocket
    s += at(592, 1096, 0.33, mouse('jump', 'happy', [0, -0.3]), `${u}-hop`) + at(732, 1096, 0.33, dog('jump', 'happy', [0, -0.3]), `${u}-hop`);
    s += at(638, 1100, 0.36, cat('jump', 'happy', [0, -0.3]), `${u}-hop`) + at(690, 1098, 0.42, bird('jump', 'happy', [0, -0.3]), `${u}-hop`);
    return s + balloon(['READY!'], 663, 760, 17, [640, 1000], `${u}-bub`);
  }
]);

// =====================================================================================
// 3. LIFT-OFF (T3)
// =====================================================================================
page('T3', 'Page 3. Everyone climbs in; their faces look out of the round windows. The cat counts: 3, 2, 1. WHOOOOSH! The rocket blasts off from the garden in fire and smoke.', [
  u => {
    let s = sky(28 - B, 28 - B, 392 + B, 416 + B, C.sky, 'dotsSky');
    s += cloud(80, 90, 100) + fence(28 - B, 392 + B, 300, 380) + grass(28 - B, 392 + B, 374, 416 + B, 81);
    s += shadow(170, 404, 100) + at(170, 400, 1.0, rocket(crew('happy')), `${u}-bob`);
    s += caption(['ALL ABOARD!'], 40, 40, 14, `${u}-bub`);
    return s + balloon(['SEATBELTS ON!'], 305, 150, 12, [200, 176], `${u}-bub`);
  },
  u => {
    let s = cabin(406 - B, 28 - B, 772 + B, 416 + B);
    s += view(690, 120, 52, sky(620, 60, 760, 180, C.sky, 'dotsSky') + cloud(690, 140, 80));
    s += place(560, 300, 1.0, cat('bust', 'determined', [0.4, -0.3], { helmet: true, headCls: `${u}-jolt` }));
    // the control desk with the big red button
    s += part([[380, 360], [800, 340], [820, 460], [370, 470]], '#9aa0a8', '#6f757d', { d: 'M380 360L800 340L820 460L370 470Z', weight: 3 });
    s += [[440, 384, C.iris], [480, 380, C.sun], [520, 378, C.sky]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="9" fill="${c}" stroke="${INK}" stroke-width="2.2"/>`).join('');
    s += wrap(`${u}-pulse`, part(circlePts(690, 384, 34, 18, 18), C.scarf, C.scarfD, { weight: 3 }));
    return s + balloon(['3... 2... 1...'], 515, 84, 24, [548, 196], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 430 - B, 772 + B, 1102 + B, C.sky2, 'dotsSky2');
    s += sun(680, 520, 34) + house(60, 200, 900, 1060) + fence(200, 772 + B, 960, 1050);
    s += wrap(`${u}-speed`, speedLines(28 - B, 430 - B, 772 + B, 1000, 46, 9));
    s += wrap(`${u}-burst`, burst(410, 1050, 260, 160, 16, 33));
    s += at(410, 880, 1.15, fired(crew('surprised'), { flameH: 190 }, u), `${u}-rise`);
    s += wrap(`${u}-drift`, smoke(180, 1060, 300, 1) + smoke(650, 1070, 300, 2) + smoke(410, 1110, 360, 3));
    s += grass(28 - B, 772 + B, 1090, 1102 + B, 91);
    return s + sfx('WHOOOOSH!', 70, 470, 40, -8, `${u}-sfx`) + balloon(['HOLD ON', 'TIGHT!'], 640, 640, 16, [470, 700], `${u}-bub`);
  }
]);

// =====================================================================================
// 4. UP THROUGH THE SKY (T4)
// =====================================================================================
page('T4', 'Page 4. The rocket bursts up through a cloud. It passes a plane full of waving passengers. Some geese get a fright: HONK! Then the sky goes dark and starry, and below is the curve of the Earth.', [
  u => {
    let s = sky(28 - B, 28 - B, 772 + B, 352 + B, C.sky2, 'dotsSky2');
    s += cloud(150, 300, 260) + cloud(680, 290, 300) + cloud(420, 340, 280);
    s += at(330, 330, 0.8, fired(crew('happy'), {}, u), `${u}-fly`, 42);
    s += wrap(`${u}-drift`, cloud(560, 120, 90) + cloud(250, 150, 70));
    s += sfx('POOF!', 560, 220, 26, 8, `${u}-sfx`, ['#fff', '#cfe9f6']);
    return s + caption(['UP, UP THROUGH THE CLOUDS...'], 40, 40, 14, `${u}-bub`) + balloon(['UP WE GO!'], 180, 150, 14, [300, 260], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 366 - B, 392 + B, 700 + B, C.sky, 'dotsSky');
    s += cloud(100, 660, 140) + cloud(330, 420, 100);
    s += wrap(`${u}-slideR`, plane(210, 560, 1.05, ['#f2c59b', '#8d5a3b', '#f2c59b', '#c98d5f', '#f2c59b', '#8d5a3b']));
    s += at(360, 460, 0.28, fired([], {}, u), '', 20);
    return s + balloon(['HELLO,', 'ROCKET!'], 150, 430, 14, [140, 540], `${u}-bub`);
  },
  u => {
    let s = sky(406 - B, 366 - B, 772 + B, 700 + B, C.sky, 'dotsSky');
    s += wrap(`${u}-speed`, speedLines(406 - B, 366 - B, 480, 700 + B, 18, 13));
    s += at(430, 560, 0.3, fired([], {}, u), '', 6);
    s += wrap(`${u}-shake`, goose(560, 500, 1.3, 1, `${u}-flap`) + goose(680, 590, 1.05, 1, `${u}-flap`) + goose(570, 650, 0.9, 1, `${u}-flap`));
    s += wrap(`${u}-drift`, feathers(600, 560, 7, 5));
    return s + sfx('HONK!', 600, 384, 30, 8, `${u}-sfx`) + balloon(['WATCH', 'OUT!'], 690, 656, 12, [612, 636], `${u}-bub`);
  },
  u => {
    let s = space(28 - B, 714 - B, 772 + B, 1102 + B, 101, 70);
    s += `<circle cx="400" cy="1560" r="640" fill="${C.sky2}" opacity="0.35"/><circle cx="400" cy="1560" r="600" fill="${C.sky}" opacity="0.6"/>`;
    s += earth(400, 1560, 570);
    s += at(560, 990, 0.6, fired(crew('surprised'), {}, u), `${u}-rise`, 12);
    s += caption(['...AND INTO SPACE!'], 40, 726, 15, `${u}-bub`);
    return s + balloon(['WOW! STARS!'], 300, 830, 15, [540, 870], `${u}-bub`);
  }
]);

// =====================================================================================
// 5. IN SPACE (T5)
// =====================================================================================
page('T5', 'Page 5. In space everyone floats. The mouse looks out: the Earth! The dog chases a floating bone. A satellite goes BEEP BEEP and the bird waves at it. The cat points: next stop, the Moon!', [
  u => {
    let s = space(28 - B, 28 - B, 772 + B, 352 + B, 111, 60);
    s += earth(150, 230, 150) + moon(720, 80, 28);
    s += at(470, 250, 0.72, fired(crew('happy'), { flameH: 120 }, u), `${u}-bob`, 70);
    return s + caption(['FLOATING IN SPACE...'], 330, 40, 14, `${u}-bub`) + balloon(['WE ARE', 'FLOATING!'], 640, 320, 13, [560, 280], `${u}-bub`);
  },
  u => {
    let s = cabin(28 - B, 366 - B, 414 + B, 700 + B);
    s += view(290, 460, 62, space(220, 390, 360, 530, 7, 12) + earth(300, 470, 46));
    s += at(130, 680, 0.55, mouse('float', 'surprised', [1, -0.8], { tilt: 18 }), `${u}-float`);
    s += at(270, 690, 0.42, cat('float', 'happy', [0.4, -0.8], { tilt: -14 }), `${u}-bob`);
    return s + balloon(['LOOK,', 'THE EARTH!'], 120, 420, 14, [130, 540], `${u}-bub`);
  },
  u => {
    let s = cabin(388 - B, 366 - B, 772 + B, 700 + B);
    s += wrap(`${u}-spin`, bone(520, 460, 1.4, -20));
    s += arcs([[600, 420], [560, 440]], 2, '#fff');
    s += at(640, 690, 0.56, dog('jump', 'happy', [-0.9, -1], { tilt: 22 }), `${u}-float`);
    return s + balloon(['COME BACK,', 'BONE!'], 660, 400, 13, [650, 520], `${u}-bub`);
  },
  u => {
    let s = space(28 - B, 714 - B, 540 + B, 1102 + B, 121, 40);
    s += at(360, 890, 1.6, satellite(0, 0, 1), `${u}-float`);
    // the rocket's side with a porthole; the bird waves through it
    s += part([[-60, 900], [170, 960], [200, 1200], [-60, 1200]], C.rocket, C.rocketD, { d: 'M-60 900Q120 920 170 980L200 1200H-60Z', weight: 4 });
    s += view(70, 1030, 58, `<rect x="0" y="960" width="140" height="140" fill="#3d5592"/>` + place(70, 1100, 0.52, bird('wave', 'happy', [1, -0.6], { armCls: `${u}-wave` })));
    return s + sfx('BEEP BEEP!', 190, 750, 22, -6, `${u}-sfx`, ['#bff3ff', '#3fc8ec']) + balloon(['HELLO,', 'SATELLITE!'], 380, 1040, 12, [170, 1030], `${u}-bub`);
  },
  u => {
    let s = cabin(554 - B, 714 - B, 772 + B, 1102 + B);
    s += view(680, 800, 62, space(600, 720, 760, 880, 3, 10) + moon(690, 800, 34));
    s += place(640, 1000, 0.9, cat('bust', 'determined', [0.6, -0.9], { headCls: `${u}-jolt` }));
    return s + balloon(['NEXT STOP:', 'THE MOON!'], 663, 1070, 12, [652, 1040], `${u}-bub`);
  }
]);

// =====================================================================================
// 6. ON THE MOON (T4)
// =====================================================================================
page('T4', 'Page 6. BUMP! The rocket lands on the Moon. Everyone puts on a space helmet and leaves footprints in the dust. The dog makes big slow jumps: WHEEE! And the bird points at a crater: there is the red ball!', [
  u => {
    let s = space(28 - B, 28 - B, 772 + B, 352 + B, 131, 50) + earth(110, 100, 42);
    s += moonGround(28 - B, 772 + B, 290, 352 + B, 3);
    s += at(420, 300, 0.72, rocket(crew('surprised')), `${u}-shake`);
    s += wrap(`${u}-drift`, smoke(300, 300, 170, 4) + smoke(560, 304, 180, 5));
    return s + sfx('BUMP!', 560, 70, 36, 8, `${u}-sfx`) + balloon(['WE', 'LANDED!'], 170, 200, 13, [330, 220], `${u}-bub`);
  },
  u => {
    let s = space(28 - B, 366 - B, 392 + B, 700 + B, 141, 30);
    s += moonGround(28 - B, 392 + B, 600, 700 + B, 7);
    s += footprints([[380, 650, -8], [350, 664, -6], [322, 656, -10], [292, 670, -6], [264, 660, -4]]);
    s += shadow(130, 680, 46, '#a9a28c') + place(130, 676, 0.52, cat('stand', 'happy', [0.6, -0.2], { helmet: true }));
    s += shadow(250, 684, 40, '#a9a28c') + place(250, 682, 0.48, mouse('wave', 'happy', [-0.6, -0.2], { helmet: true, armCls: `${u}-wave` }));
    return s + caption(['SPACE HELMETS ON!'], 40, 378, 13, `${u}-bub`) + balloon(['ONE SMALL', 'STEP!'], 290, 470, 12, [262, 570], `${u}-bub`);
  },
  u => {
    let s = space(406 - B, 366 - B, 772 + B, 700 + B, 151, 30);
    s += moonGround(406 - B, 772 + B, 620, 700 + B, 11);
    s += shadow(600, 664, 50, '#8c8670');
    s += `<path d="M450 650 Q520 420 600 560" fill="none" stroke="#fff" stroke-width="3" stroke-dasharray="8 10" opacity="0.8"/>`;
    s += at(600, 560, 0.5, dog('jump', 'happy', [0, -0.6], { helmet: true }), `${u}-float`);
    s += at(720, 640, 0.36, bird('jump', 'happy', [-0.6, -0.4], { helmet: true }), `${u}-hop`);
    return s + sfx('WHEEE!', 430, 392, 30, -8, `${u}-sfx`) + balloon(['ME', 'TOO!'], 705, 540, 12, [718, 592], `${u}-bub`);
  },
  u => {
    let s = space(28 - B, 714 - B, 772 + B, 1102 + B, 161, 40) + earth(660, 800, 70);
    s += moonGround(28 - B, 772 + B, 920, 1102 + B, 13);
    // the big crater, and in it the red ball
    s += `<ellipse cx="560" cy="1030" rx="150" ry="40" fill="#a9a28c" stroke="${INK}" stroke-width="3"/><ellipse cx="566" cy="1036" rx="118" ry="26" fill="#8c8670"/>`;
    s += wrap(`${u}-grow`, ball(560, 1018, 22) + sparkle(590, 990, 14) + sparkle(530, 996, 9));
    s += shadow(120, 1086, 44, '#a9a28c') + place(120, 1082, 0.5, cat('stand', 'surprised', [1, 0.4], { helmet: true }));
    s += shadow(220, 1090, 38, '#a9a28c') + place(220, 1088, 0.44, mouse('stand', 'surprised', [1, 0.4], { helmet: true }));
    s += shadow(320, 1088, 46, '#a9a28c') + place(320, 1086, 0.48, dog('stand', 'happy', [1, 0.4], { helmet: true }));
    s += shadow(412, 1084, 30, '#a9a28c') + place(412, 1082, 0.5, bird('wave', 'happy', [1, 0.6], { helmet: true, armCls: `${u}-wave` }));
    return s + balloon(['THERE IT IS!'], 360, 800, 17, [420, 990], `${u}-bub`) + balloon(['MY', 'BALL!'], 130, 900, 13, [140, 968], `${u}-bub`);
  }
]);

// =====================================================================================
// 7. HOME AGAIN (T5)
// =====================================================================================
page('T5', 'Page 7. With the ball safe, the rocket turns for home. The Earth grows bigger and bigger. Going down gets hot! Then the parachute opens: FWUMP! SPLASH! The rocket lands in the garden pond.', [
  u => {
    let s = space(28 - B, 28 - B, 772 + B, 352 + B, 171, 50);
    s += moon(700, 90, 110) + earth(110, 280, 70);
    s += at(420, 160, 0.66, fired([face('cat', 'happy', [-0.6, 0]), two('mouse', 'bird'), face('dog')], { flameH: 120 }, u), `${u}-dive`, -110);
    return s + caption(['TIME TO GO HOME!'], 40, 40, 15, `${u}-bub`) + balloon(['BYE,', 'MOON!'], 600, 290, 13, [480, 230], `${u}-bub`);
  },
  u => {
    let s = space(28 - B, 366 - B, 414 + B, 700 + B, 181, 30);
    s += wrap(`${u}-grow`, earth(200, 600, 170));
    s += at(320, 440, 0.24, fired([], {}, u), '', -150);
    return s + caption(['BIGGER...', 'AND BIGGER...'], 40, 378, 13, `${u}-bub`);
  },
  u => {
    let s = sky(388 - B, 366 - B, 772 + B, 700 + B, C.dusk, 'dotsDusk');
    s += wrap(`${u}-pulse`, burst(590, 600, 190, 120, 14, 17, C.flame, C.flameD));
    s += at(590, 470, 0.7, rocket(crew('worried')), `${u}-shake`, 180);
    return s + balloon(['HOT, HOT, HOT!'], 610, 410, 13, [600, 460], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 714 - B, 540 + B, 1102 + B, C.sky, 'dotsSky');
    s += cloud(90, 1000, 150) + cloud(470, 1060, 160);
    let g = parachute(290, 880, 300);
    [-140, -70, 0, 70, 140].forEach(dx => { g += line([[290 + dx, 886], [290 + dx * 0.15, 948]], 2); });
    g += place(290, 1100, 0.52, rocket(crew('happy')));
    s += wrap(`${u}-fall`, wrap(`${u}-sway`, g));
    return s + sfx('FWUMP!', 50, 740, 28, -8, `${u}-sfx`, ['#fff', '#ffd0c8']) + balloon(['PHEW!'], 440, 980, 14, [330, 1010], `${u}-bub`);
  },
  u => {
    let s = sky(554 - B, 714 - B, 772 + B, 1102 + B, C.sky, 'dotsSky');
    s += fence(554 - B, 772 + B, 900, 990) + bush(600, 990, 110, 7) + grass(554 - B, 772 + B, 980, 1102 + B, 111);
    s += at(670, 1040, 0.5, rocket([face('cat', 'surprised'), two('mouse', 'bird', 'surprised'), face('dog', 'surprised')]), `${u}-fall`, 14);
    s += pond(663, 1062, 130, 34);
    s += wrap(`${u}-grow`, splash(663, 1056, 220, 150));
    return s + sfx('SPLASH!', 566, 740, 19, -8, `${u}-sfx`, ['#bff3ff', '#3f97cf']);
  }
]);

// =====================================================================================
// 8. ALL TOGETHER (T4)
// =====================================================================================
page('T4', 'Page 8. The wet friends shake off: BRRR! Then they play ball together in the garden. The bird asks: where next? And the four friends watch the sunset together. The end.', [
  u => {
    let s = sky(28 - B, 28 - B, 772 + B, 240, C.sky, 'dotsSky');
    s += sun(700, 80, 30) + fence(28 - B, 772 + B, 190, 296) + grass(28 - B, 772 + B, 290, 352 + B, 121);
    s += pond(700, 322, 110, 26) + place(720, 320, 0.36, rocket([]), '', 18);
    [[120, 'cat', 0.6], [270, 'mouse', 0.56], [430, 'dog', 0.58], [570, 'bird', 0.64]].forEach(([x, who, k], i) => {
      const fig = { cat, mouse, dog, bird }[who]('float', 'happy', [0, 0]);
      s += shadow(x, 344, 44) + at(x, 342, k, fig, `${u}-shake`) + drops(x, 250, 70, 6, 11 + i);
    });
    return s + sfx('BRRR!', 300, 60, 34, -6, `${u}-sfx`, ['#bff3ff', '#3fc8ec']) + balloon(['SO', 'WET!'], 560, 130, 13, [450, 200], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 366 - B, 392 + B, 700 + B, C.sky, 'dotsSky');
    s += cloud(320, 420, 100) + bush(60, 610, 120, 9) + grass(28 - B, 392 + B, 604, 700 + B, 131);
    s += shadow(120, 686, 60) + place(120, 684, 0.6, cat('bat', 'happy', [1, -0.8], { armCls: `${u}-wave` }));
    s += arcs([[200, 520], [240, 470], [270, 450]], 3) + wrap(`${u}-twinkle`, ball(290, 440, 20));
    s += shadow(320, 690, 44) + at(320, 650, 0.5, dog('jump', 'happy', [-0.8, -1]), `${u}-hop`);
    return s + caption(['THE BALL WAS BACK!'], 40, 378, 13, `${u}-bub`) + balloon(['CATCH!'], 130, 470, 14, [140, 545], `${u}-bub`);
  },
  u => {
    let s = sky(406 - B, 366 - B, 772 + B, 700 + B, C.sky2, 'dotsSky2');
    s += wrap(`${u}-burst`, burst(590, 560, 200, 130, 12, 41, '#fff3c4', C.caption));
    s += place(590, 690, 1.3, bird('wave', 'happy', [0.6, -0.8], { armCls: `${u}-wave` }));
    s += sparkle(470, 440, 16, `${u}-twinkle`) + sparkle(720, 470, 12, `${u}-twinkle`) + moon(690, 420, 24);
    return s + balloon(['WHERE NEXT?'], 560, 410, 16, [580, 480], `${u}-bub`);
  },
  u => {
    let s = sky(28 - B, 714 - B, 772 + B, 1102 + B, C.dusk, 'dotsDusk');
    s += sun(560, 960, 70) + cloud(180, 800, 150, '', '#ffe3c2', '#f2b98a') + moon(690, 790, 22);
    s += fence(28 - B, 772 + B, 940, 1030) + grass(28 - B, 772 + B, 1030, 1102 + B, 141);
    s += pond(680, 1066, 110, 24) + place(690, 1062, 0.34, rocket([]), '', 18);
    s += shadow(280, 1096, 190);
    s += place(150, 1096, 0.56, mouse('wave', 'happy', [0.5, -0.4], { armCls: `${u}-wave` })) + place(250, 1098, 0.6, cat('stand', 'happy', [0.4, -0.4]));
    s += place(360, 1098, 0.58, dog('wave', 'happy', [-0.4, -0.4], { armCls: `${u}-wave` })) + place(450, 1094, 0.62, bird('wave', 'happy', [-0.5, -0.4]));
    s += ball(310, 1088, 12);
    return s + caption(['THE END'], 300, 740, 26, `${u}-bub`) + balloon(['BEST DAY', 'EVER!'], 330, 880, 13, [262, 960], `${u}-bub`);
  }
]);
})(typeof window !== 'undefined' ? window : globalThis);
