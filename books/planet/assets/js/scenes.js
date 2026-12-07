// TAKING CARE OF OUR PLANET: one builder per page, all in the Minicharts look
// (assets/js/minikit.js). Each picture is a 520 x 420 card whose <svg> carries
// its own key (data-pl-<name>) so tapkit.js can keep its tap state on every
// layer copy. Only three pages are "charts drawn as the thing" (bath, meter,
// bin); the rest are plain objects and little scenes with a tap that plays
// the good habit. Depth keys: pl-paper pl-back pl-main pl-fx pl-label.
(function () {
'use strict';
const K = window.PLKIT, D = window.DRAWKIT;
const { INK, RED, LN, PAPER, WASH, f1 } = K;
const PI = Math.PI;
const S = window.PLANET_SCENES = {};

// ---- tune by eye -------------------------------------------------------------
const EARTH_TURN_MS = 2600;    // one tap turns the globe half way round
const WATER_WALK_MS = 4200;    // the bead from cloud to tap
const POWER_MS = 3600;         // turbine spin + wires lighting in turn
const HOP_MS = 900;            // one item hopping into its bin
const BOTTLE_WALK_MS = 3000;   // bottle -> flakes -> new thing
const SEA_MS = 2400;           // bag lifted out, turtle swims on

const uidOf = (svgs, name) => svgs[0].getAttribute('data-pl-' + name);
// a red ring that fits round a one-line label
const labRing = (k, x, y, s, anchor, cls) => {
  const w = s.length * 7.4;
  const cx = anchor === 'middle' ? x : anchor === 'end' ? x - w / 2 : x + w / 2;
  return k.ring(cx, y - 5, w / 2 + 14, 15, cls);
};
const bottlePts = (cx, bottom, h, w) => {
  const hw = w / 2, nw = w * 0.22;
  return [[cx - hw, bottom], [cx + hw, bottom], [cx + hw, bottom - h * 0.6], [cx + nw, bottom - h * 0.8], [cx + nw, bottom - h],
    [cx - nw, bottom - h], [cx - nw, bottom - h * 0.8], [cx - hw, bottom - h * 0.6]];
};
// a soft cloud: a few overlapping puffs, one outline
const cloudPts = (cx, cy, w, h) => [].concat(
  K.arc(cx - w * 0.3, cy, w * 0.22, h * 0.45, PI * 0.5, PI * 1.5, 6),
  K.arc(cx - w * 0.05, cy - h * 0.15, w * 0.24, h * 0.6, PI, PI * 2, 6),
  K.arc(cx + w * 0.28, cy, w * 0.22, h * 0.45, PI * 1.5, PI * 2.5, 6));

// =============================================================================
// 1 One planet: the Earth on a little stand; tap: it turns, clouds drift
// =============================================================================
const EARTH = { CX: 260, CY: 180, R: 108, P: 440 };
// rough continent outlines as [longitude, latitude] (degrees), drawn on the
// globe with an orthographic projection; simplified, but true shapes
const CONTINENTS = [
  // North America
  [[-165,65],[-140,70],[-110,72],[-85,70],[-75,62],[-62,58],[-55,50],[-66,45],[-75,38],[-81,31],[-80,25],[-87,30],[-97,27],[-97,20],[-90,16],[-83,10],[-78,8],[-86,13],[-95,16],[-105,20],[-112,29],[-117,33],[-124,40],[-124,48],[-133,56],[-150,60],[-165,62]],
  // Greenland
  [[-52,60],[-42,60],[-22,70],[-20,80],[-40,83],[-60,80],[-58,72]],
  // South America
  [[-80,9],[-72,12],[-62,10],[-52,5],[-35,-5],[-39,-15],[-41,-22],[-48,-26],[-58,-35],[-65,-41],[-68,-52],[-74,-50],[-73,-40],[-71,-30],[-71,-18],[-77,-12],[-81,-5]],
  // Europe and Asia
  [[-10,36],[-9,43],[-2,44],[-5,48],[2,51],[8,54],[5,58],[10,63],[18,70],[30,71],[45,68],[60,70],[80,73],[105,77],[130,72],[160,70],[180,66],[170,60],[160,58],[142,52],[140,46],[130,42],[122,40],[121,31],[110,20],[106,10],[100,13],[98,8],[93,20],[88,22],[80,15],[77,8],[72,20],[62,25],[56,26],[50,30],[48,28],[56,24],[52,16],[44,12],[38,20],[34,28],[35,36],[27,36],[26,40],[22,37],[18,40],[12,44],[15,38],[8,44],[3,43],[-1,38],[-6,36]],
  // Africa
  [[-17,15],[-17,21],[-10,30],[-6,35],[10,37],[20,32],[32,31],[34,28],[43,12],[51,12],[42,-2],[40,-12],[35,-22],[32,-29],[20,-35],[17,-29],[12,-16],[13,-5],[9,4],[-5,5],[-12,8]],
  // Arabia is joined to Asia above; Madagascar
  [[44,-13],[50,-15],[48,-25],[44,-24]],
  // Australia
  [[114,-22],[122,-18],[130,-12],[137,-12],[142,-11],[146,-19],[153,-26],[150,-37],[141,-38],[135,-35],[130,-32],[115,-34]],
  // Antarctica edge (shows at the bottom)
  [[-180,-70],[-120,-73],[-60,-64],[0,-70],[60,-67],[120,-66],[180,-70],[180,-90],[-180,-90]],
  // Japan, UK, New Zealand, Indonesia (small)
  [[130,31],[136,34],[141,41],[142,45],[140,39],[133,34]],
  [[-5,50],[1,51],[-1,55],[-3,58],[-6,56]],
  [[167,-46],[174,-41],[178,-38],[174,-36],[172,-41]],
  [[95,5],[105,-6],[115,-8],[120,-5],[110,0],[102,2]]
];
const EARTH_LON0 = 10;   // longitude facing the reader at the start (Europe / Africa)
const EARTH_TILT = 18;   // degrees the north pole leans toward the reader
function earthLand(lon0) {
  const { CX, CY, R } = EARTH, rad = Math.PI / 180, t = EARTH_TILT * rad;
  let d = '';
  for (const poly of CONTINENTS) {
    // densify, project, keep the front side (back points pulled to the rim)
    const pts = [];
    for (let i = 0; i < poly.length; i++) {
      const [a0, b0] = poly[i], [a1, b1] = poly[(i + 1) % poly.length];
      const n = Math.max(1, Math.ceil(Math.max(Math.abs(a1 - a0), Math.abs(b1 - b0)) / 4));
      for (let j = 0; j < n; j++) pts.push([a0 + (a1 - a0) * j / n, b0 + (b1 - b0) * j / n]);
    }
    let front = 0;
    const xy = pts.map(([lo, la]) => {
      const l = (lo - lon0) * rad, p = la * rad;
      const x = Math.cos(p) * Math.sin(l), y0 = Math.sin(p), z0 = Math.cos(p) * Math.cos(l);
      const y = y0 * Math.cos(t) - z0 * Math.sin(t), z = y0 * Math.sin(t) + z0 * Math.cos(t);
      if (z > 0) front++;
      const k = z > 0 ? 1 : 1 / Math.max(1e-6, Math.hypot(x, y));
      return [CX + x * R * k, CY - y * R * k];
    });
    if (!front) continue;
    d += 'M' + xy.map(([x, y]) => f1(x) + ' ' + f1(y)).join('L') + 'Z';
  }
  return d;
}

S.earth = function () {
  const k = K.sheet('earth', 3), c = k.c, { CX, CY, R, P } = EARTH;
  k.paper(362, [CX, 90]);
  // the stand: a half ring, a post, a round foot
  k.out('pl-back', k.ink(K.arc(CX, CY, R + 14, R + 14, PI * 0.5, PI * 1.5, 22), 3.2, LN));
  k.out('pl-back', `<circle cx="${CX}" cy="${CY - R - 14}" r="4" fill="${WASH.wood}" stroke="${INK}" stroke-width="1"/>`);
  k.out('pl-back', k.box(K.rect(CX - 6, CY + R + 12, CX + 6, 350), WASH.wood));
  k.out('pl-back', k.shape(K.oval(CX, 352, 62, 10), WASH.wood));
  // the globe: sea, real continents projected onto the sphere (orthographic,
  // redrawn as it turns: see earthLand), ice caps, a soft shade
  k.out('pl-main', `<clipPath id="${c('ca')}"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath>` +
    k.wash(K.oval(CX, CY, R, R, 40), WASH.blue) +
    `<g clip-path="url(#${c('ca')})"><path class="${c('landf')}" d="${earthLand(EARTH_LON0)}" fill="${WASH.moss}" filter="url(#${k.uid}-wash)"/>` +
    `<path class="${c('landl')}" d="${earthLand(EARTH_LON0)}" fill="none" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>` +
    k.wash(K.oval(CX, CY - R + 4, 52, 10), WASH.white) + k.wash(K.oval(CX, CY + R - 3, 60, 12), WASH.white) +
    `<path d="M${CX - R - 2} ${CY - R - 2}h${2 * R + 4}v${2 * R + 4}h${-2 * R - 4}Z M${CX - 26 + R} ${CY - 22}a${R} ${R} 0 1 0 ${-2 * R} 0a${R} ${R} 0 1 0 ${2 * R} 0Z" fill-rule="evenodd" fill="${INK}" opacity="0.08"/></g>` +
    k.lid(K.oval(CX, CY, R, R, 40)));
  // clouds drift faster than the land turns
  const CLOUDS = [[200, 170, 46, 8], [330, 220, 40, 7], [380, 118, 34, 6], [500, 180, 44, 8], [250, 105, 30, 6]];
  let cl = '';
  for (const [x, y, rx, ry] of CLOUDS) {
    const pts = K.oval(x, y, rx, ry, 18);
    for (const off of [0, P]) { const q = K.move(pts, off, 0); cl += `<path d="${D.smoothPath(q, true)}" fill="${WASH.white}" opacity="0.85"/>` + k.ink(q.slice(0, 10), 0.6, LN); }
  }
  k.out('pl-fx', `<clipPath id="${c('cb')}"><circle cx="${CX}" cy="${CY}" r="${R}"/></clipPath><g clip-path="url(#${c('cb')})"><g class="${c('cloud')}">${cl}</g></g>`);
  // labels
  k.out('pl-label', k.T(30, 50, 'Earth, our home planet', 'head'));
  k.out('pl-label', k.leader(392, 296, CX + R * 0.72, CY + R * 0.7) + k.T(400, 301, 'Earth') + labRing(k, 400, 301, 'Earth', 'start', 'r0'));
  return k.svg({ css: k.showRing('[data-step="1"]', 'r0') });
};
(function () {
  let off = 0;
  const place = (svgs, lon, cloudX) => {
    const u = uidOf(svgs, 'earth'), d = earthLand(lon);
    K.q(svgs, `.${u}-landf, .${u}-landl`).forEach(g => g.setAttribute('d', d));
    K.q(svgs, `.${u}-cloud`).forEach(g => g.setAttribute('transform', `translate(${f1(cloudX)} 0)`));
  };
  K.tapPage('data-pl-earth', {
    mount(svgs) { K.stop('earth'); off = EARTH_LON0; K.set(svgs, 'data-step', 0); place(svgs, off, 0); },
    tap(svgs) {
      if (K.busy('earth')) return;
      const P = EARTH.P, from = off;
      K.set(svgs, 'data-step', 1);
      K.animate('earth', EARTH_TURN_MS, t => {
        const e = D.ease(t);
        place(svgs, from + 180 * e, -((P * e) % P));
      }, () => { off = (from + 180) % 360; K.set(svgs, 'data-step', 0); });
    }
  });
})();

// =============================================================================
// 2 Water's journey: cloud -> river -> reservoir -> cleaning -> pipes -> tap
// =============================================================================
const WPATH = [[92, 112], [100, 160], [128, 206], [170, 246], [214, 288], [262, 304], [318, 292], [352, 262], [372, 292], [374, 368], [420, 372], [466, 372], [468, 322]];
const WSTOPS = [
  { name: 'Cloud', i: 0, x: 150, y: 70, a: 'start' },
  { name: 'River', i: 2, x: 84, y: 232, a: 'end' },
  { name: 'Reservoir', i: 5, x: 250, y: 362, a: 'middle' },
  { name: 'Cleaning', i: 7, x: 361, y: 214, a: 'middle' },
  { name: 'Pipes', i: 10, x: 420, y: 396, a: 'middle' },
  { name: 'Tap', i: 12, x: 464, y: 202, a: 'middle' }
];
S.water = function () {
  const k = K.sheet('water', 11), c = k.c;
  k.paper(0);
  // hills and ground
  const GROUND = [[20, 252], [70, 206], [130, 190], [200, 216], [262, 252], [330, 244], [500, 254], [500, 398], [20, 398]];
  k.out('pl-back', k.shape(GROUND, WASH.moss, 1));
  k.out('pl-back', k.shape([[20, 252], [70, 206], [130, 190], [200, 216], [262, 252], [20, 262]], WASH.sage, 0.8));
  // cloud and rain
  const cp = cloudPts(98, 92, 110, 40);
  k.out('pl-main', k.shape(cp, WASH.white));
  for (let i = 0; i < 6; i++) k.out('pl-fx', k.ink([[64 + i * 12, 122 + (i % 2) * 6], [60 + i * 12, 136 + (i % 2) * 6]], 1.2, WASH.blue, c('rain')));
  // river, reservoir with its dam
  const RIV = [[118, 196], [132, 214], [152, 234], [176, 252], [204, 278], [222, 302]];
  k.out('pl-main', k.ink(RIV, 9, INK) + k.ink(RIV, 7, WASH.blue));
  k.out('pl-main', k.shape(K.oval(250, 318, 62, 20), WASH.blue) + k.ink([[214, 318], [236, 316]], 0.6, WASH.white) + k.ink([[258, 324], [282, 322]], 0.6, WASH.white));
  k.out('pl-main', k.box(K.rect(310, 298, 322, 336), WASH.stone));
  // the water works: a little building with two round tanks
  k.out('pl-main', k.box(K.rect(330, 236, 394, 284), WASH.cream) + k.box(K.rect(338, 248, 352, 260), WASH.sky) + k.box(K.rect(372, 248, 386, 260), WASH.sky));
  k.out('pl-main', k.ink([[326, 238], [362, 222], [398, 238]], 1.2));
  k.out('pl-main', k.ink([[404, 222], [404, 234]], 1, WASH.gold) + k.ink([[398, 228], [410, 228]], 1, WASH.gold));
  // pipe under the ground to the house
  const PIPE = [[372, 284], [372, 370], [468, 370], [468, 322]];
  k.out('pl-main', k.ink(PIPE, 9, INK) + k.ink(PIPE, 6.5, WASH.stone));
  // the house with its tap
  k.out('pl-main', k.box(K.rect(424, 250, 506, 340), WASH.cream) + k.shape([[414, 252], [465, 214], [516, 252]], WASH.rose));
  k.out('pl-main', k.box(K.rect(436, 266, 494, 296), WASH.sky) + k.box(K.rect(484, 306, 500, 340), WASH.wood));
  k.out('pl-main', k.ink([[452, 312], [468, 312], [468, 322]], 2.6) + k.ink([[458, 306], [466, 306]], 1.6));
  k.out('pl-fx', `<path class="${c('drip')}" d="M468 325q-3 5 0 7q3 -2 0 -7Z" fill="${WASH.blue}" stroke="${INK}" stroke-width="0.8"/>`);
  // the red path and its bead
  k.out('pl-fx', `<g opacity="0.55">${k.arrow(WPATH, 1.3)}</g>` + k.bead('w', WPATH[0][0], WPATH[0][1]));
  // labels; each station's red ring shows while the bead is there
  WSTOPS.forEach((s, i) => k.out('pl-label', k.T(s.x, s.y, s.name, 'cap', s.a) + labRing(k, s.x, s.y, s.name, s.a, 'r' + i)));
  let css = `.${c('drip')}{opacity:0;transform-box:fill-box}
    svg[data-step="6"] .${c('drip')}{animation:${c('dr')} 1.6s ease-in infinite}
    @keyframes ${c('dr')}{0%{transform:translateY(0);opacity:1}85%{transform:translateY(14px);opacity:1}100%{transform:translateY(16px);opacity:0}}
    .${c('rain')}{animation:${c('rn')} 1.2s linear infinite}
    @keyframes ${c('rn')}{0%{transform:translateY(-4px);opacity:0}30%{opacity:1}100%{transform:translateY(8px);opacity:0}}
    @media (prefers-reduced-motion: reduce){.${c('rain')},.${c('drip')}{animation:none !important}}`;
  WSTOPS.forEach((s, i) => { css += k.showRing(`[data-step="${i + 1}"]`, 'r' + i); });
  return k.svg({ css });
};
K.tapPage('data-pl-water', {
  mount(svgs) { K.stop('water'); K.set(svgs, 'data-step', 0); K.moveBead(svgs, 'w', WPATH, 0, false); },
  tap(svgs) {
    const shares = WSTOPS.map(s => K.shareAt(WPATH, s.i));
    K.animate('water', WATER_WALK_MS, t => {
      const e = D.ease(t);
      K.moveBead(svgs, 'w', WPATH, e, true);
      let st = 0;
      shares.forEach((sh, i) => { if (e >= sh - 0.001) st = i + 1; });
      K.set(svgs, 'data-step', st);
    });
  }
});

// =============================================================================
// 3 Water at home (CHART): the approved bath, water split by use
// =============================================================================
// shares of the water used at home, as buckets out of every 20 (a ratio, not a
// daily amount: homes use different amounts). Rounded, illustrative; recheck.
const BATH_TOTAL = 20;
const BATH = [
  { name: 'Toilet', v: 5, col: WASH.sky, note: 'About a quarter goes down the toilet.' },
  { name: 'Shower and bath', v: 7, col: WASH.blue, note: 'The most! A short shower uses less than a bath.' },
  { name: 'Taps', v: 4, col: WASH.sage, note: 'Hands, teeth, cooking, drinking.' },
  { name: 'Washing clothes', v: 2, col: WASH.stone, note: 'Wait for a full load.' },
  { name: 'Washing dishes', v: 2, col: WASH.tan, note: 'By hand or in the dishwasher.' }
];
const BATH_SAY = 'Every home uses a different amount. For every 20 buckets, about this many go to each job. Tap the water.';
S.bath = function () {
  const k = K.sheet('bath', 21), c = k.c;
  const TX0 = 70, TX1 = 350, RIM = 150, TBOT = 300, INSET = 9, WTOP = 176, WBOT = TBOT - INSET;
  k.paper(TBOT + 34, [(TX0 + TX1) / 2, 160]);
  const outer = [[TX0 - 8, RIM], [TX1 + 8, RIM]].concat(K.arc(TX1 - 40, TBOT - 40, 48, 40, 0, PI / 2, 8)).concat(K.arc(TX0 + 40, TBOT - 40, 48, 40, PI / 2, PI, 8));
  const inner = [[TX0 + 2, RIM + 6], [TX1 - 2, RIM + 6]].concat(K.arc(TX1 - 40, TBOT - 40, 38, 31, 0, PI / 2, 8)).concat(K.arc(TX0 + 40, TBOT - 40, 38, 31, PI / 2, PI, 8));
  for (const x of [TX0 + 20, TX0 + 44, TX1 - 44, TX1 - 20]) {
    const f = [[x - 7, TBOT - 6], [x + 7, TBOT - 6], [x + 5, TBOT + 30], [x - 5, TBOT + 30]];
    k.out('pl-back', k.wash(f, WASH.gold) + k.lid(f));
  }
  k.out('pl-main', k.wash(outer, WASH.white) + `<clipPath id="${c('in')}"><path d="${D.smoothPath(inner, true)}"/></clipPath>`);
  // water bands, bottom up, heights to scale
  const H = WBOT - WTOP;
  let y = WBOT, bands = '';
  BATH.forEach((u, i) => {
    const h = H * u.v / BATH_TOTAL, y0 = y - h;
    const top = i === BATH.length - 1
      ? k.ink(Array.from({ length: 15 }, (_, j) => [TX0 + 4 + j * (TX1 - TX0 - 8) / 14, y0 + Math.sin(j * 1.3) * 1.6]), 1, INK)
      : k.ink([[TX0, y0], [TX1, y0]], 0.7, `${INK}99`);
    bands += `<g data-seg="${i}" class="${c('band')} ${c('b' + i)}" clip-path="url(#${c('in')})"><path d="M${TX0 - 10} ${f1(y)}H${TX1 + 10}V${f1(y0)}H${TX0 - 10}Z" fill="${u.col}" filter="url(#${k.uid}-wash)"/>${top}</g>`;
    u.mid = [TX1 - 70 - i * 8, y - h / 2];
    y = y0;
  });
  k.out('pl-main', bands + k.lid(outer) + k.lid(inner, 0.8));
  // tap with a drip
  const p1 = [[TX0 + 14, RIM - 40], [TX0 + 24, RIM - 40], [TX0 + 24, RIM], [TX0 + 14, RIM]];
  const p2 = [[TX0 + 14, RIM - 40], [TX0 + 60, RIM - 40], [TX0 + 60, RIM - 28], [TX0 + 24, RIM - 28]];
  k.out('pl-main', k.wash(p1, WASH.stone) + k.lid(p1) + k.wash(p2, WASH.stone) + k.lid(p2));
  k.out('pl-main', k.ink([[TX0 + 26, RIM - 48], [TX0 + 40, RIM - 48]], 2) + k.ink([[TX0 + 33, RIM - 48], [TX0 + 33, RIM - 40]], 1.6));
  k.out('pl-fx', `<path class="${c('drip')}" d="M${TX0 + 56} ${RIM - 26}q-3 5 0 7q3 -2 0 -7Z" fill="${WASH.blue}" stroke="${INK}" stroke-width="0.8"/>`);
  // a tiny bucket next to each value: the unit you can see
  const bucket = (x, yy) => `<path d="M${x - 5} ${yy - 4}h10l-1.6 9h-6.8z" fill="${WASH.blue}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M${x - 4} ${yy - 4}q4 -6 8 0" fill="none" stroke="${INK}" stroke-width="0.8"/>`;
  k.out('pl-label', k.T(30, 72, 'For every 20 buckets of water a home uses', 'head') + k.T(30, 90, '\u2026 this is how many go to each job.', 'head'));
  K.chartLabels(k, BATH, { LX: 392, Y0: 128, DY: 46, total: BATH_TOTAL, icon: bucket, rev: true });
  k.out('pl-label', k.T(30, 404, 'Numbers are rounded.', 'foot'));
  const css = K.chartCss(k, BATH) + `
    .${c('drip')}{transform-box:fill-box;animation:${c('dr')} 1.8s ease-in infinite}
    @keyframes ${c('dr')}{0%,30%{transform:translateY(0);opacity:1}85%{transform:translateY(22px);opacity:1}100%{transform:translateY(24px);opacity:0}}
    @media (prefers-reduced-motion: reduce){.${c('drip')}{animation:none}}`;
  return k.svg({ css });
};
K.chartTap('bath', BATH, BATH_TOTAL, 'buckets', BATH_SAY);

// =============================================================================
// 4 Saving water: a running tap; tap: it closes. A toothbrush cup on the rim
// =============================================================================
S.tap = function () {
  const k = K.sheet('tap', 5), c = k.c;
  k.paper(0);
  // tiled wall
  k.out('pl-back', k.box(K.rect(40, 50, 480, 250), WASH.cream, 0.8));
  let tiles = '';
  for (let x = 95; x < 480; x += 55) tiles += k.ink([[x, 52], [x, 248]], 0.5, LN);
  for (let y = 100; y < 250; y += 50) tiles += k.ink([[42, y], [478, y]], 0.5, LN);
  k.out('pl-back', `<g opacity="0.6">${tiles}</g>`);
  // basin on its pedestal
  k.out('pl-back', k.box(K.rect(242, 300, 278, 380), WASH.white));
  k.out('pl-back', `<ellipse cx="260" cy="384" rx="70" ry="7" fill="${INK}" opacity="0.08"/>`);
  const bowl = [[108, 232], [412, 232]].concat(K.arc(260, 232, 152, 82, 0, PI, 14).slice(1, -1));
  k.out('pl-main', k.shape(bowl, WASH.white) + k.shape(K.oval(260, 240, 128, 9), WASH.sky, 0.8));
  // the tap: pillar, spout, lever handle (turns to close)
  k.out('pl-main', k.box(K.rect(296, 156, 312, 234), WASH.stone));
  const SP = [[304, 182], [304, 168], [284, 164], [262, 166], [258, 176]];
  k.out('pl-main', k.ink(SP, 9, INK) + k.ink(SP, 6.5, WASH.stone));
  k.out('pl-main', `<g class="${c('handle')}">${k.ink([[286, 148], [322, 148]], 3.4)}<circle cx="304" cy="148" r="4" fill="${WASH.stone}" stroke="${INK}" stroke-width="1"/></g>`);
  k.out('pl-main', k.ink([[304, 152], [304, 157]], 2));
  // running water (a stream with moving dashes) and its splash
  k.out('pl-fx', `<g class="${c('stream')}">${k.ink([[258, 180], [259, 232], [260, 240]], 5, WASH.blue)}` +
    `<path class="${c('flow')}" d="M258 182L260 238" fill="none" stroke="${WASH.white}" stroke-width="1.4" stroke-dasharray="5 9"/>` +
    k.ink([[242, 240], [250, 236]], 1, WASH.blue) + k.ink([[270, 236], [278, 240]], 1, WASH.blue) + '</g>');
  // toothbrush in a cup on the rim
  const cup = [[372, 196], [398, 196], [396, 232], [374, 232]];
  k.out('pl-main', k.ink([[382, 214], [394, 150]], 3, WASH.rose) + k.box(K.rect(389, 138, 399, 152), WASH.white, 0.9));
  k.out('pl-main', k.box(cup, WASH.sage));
  // labels
  k.out('pl-label', k.leader(214, 130, 286, 148) + k.T(206, 134, 'Tap', 'cap', 'end') + labRing(k, 206, 134, 'Tap', 'end', 'r0'));
  k.out('pl-label', k.leader(440, 126, 396, 146) + k.T(448, 130, 'Toothbrush'));
  k.out('pl-label', `<g class="${c('fade')} ${c('on')}">${k.T(400, 360, 'The water runs\u2026', 'hand', 'middle')}</g>`);
  k.out('pl-label', `<g class="${c('fade')} ${c('off')}">${k.T(400, 362, 'Off! Water saved.', 'big', 'middle')}</g>`);
  const css = `
    .${c('handle')}{transform-box:fill-box;transform-origin:center;transition:transform .45s cubic-bezier(.3,1.4,.5,1)}
    svg[data-step="1"] .${c('handle')}{transform:rotate(90deg)}
    .${c('stream')}{transition:opacity .3s ease}
    svg[data-step="1"] .${c('stream')},svg[data-step="1"] .${c('on')}{opacity:0}
    .${c('off')}{opacity:0} svg[data-step="1"] .${c('off')}{opacity:1}
    .${c('flow')}{animation:${c('fl')} .5s linear infinite}
    @keyframes ${c('fl')}{to{stroke-dashoffset:-14}}
    @media (prefers-reduced-motion: reduce){.${c('flow')}{animation:none}}
    ${k.showRing('[data-step="1"]', 'r0')}`;
  return k.svg({ css });
};
K.tapPage('data-pl-tap', {
  mount(svgs) { K.set(svgs, 'data-step', 0); },
  tap(svgs) { K.set(svgs, 'data-step', svgs[0].getAttribute('data-step') === '1' ? 0 : 1); }
});

// =============================================================================
// 5 Making electricity: sun panels, wind turbine, power station, wires to a home
// =============================================================================
const HUB = [230, 122];
const POLES = [[190, 212], [286, 204], [432, 214]];
S.power = function () {
  const k = K.sheet('power', 8), c = k.c;
  k.paper(330);
  // sun
  k.out('pl-back', k.shape(K.oval(72, 72, 24, 24, 20), WASH.gold));
  for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; k.out('pl-back', k.ink([[72 + Math.cos(a) * 31, 72 + Math.sin(a) * 31], [72 + Math.cos(a) * 40, 72 + Math.sin(a) * 40]], 1, LN)); }
  // solar panels
  for (const x of [36, 104]) {
    const p = [[x + 8, 250], [x + 60, 250], [x + 68, 290], [x, 290]];
    k.out('pl-main', k.ink([[x + 14, 290], [x + 14, 330]], 1.6, LN) + k.ink([[x + 54, 290], [x + 54, 330]], 1.6, LN) + k.box(p, WASH.blue));
    k.out('pl-main', k.ink([[x + 34, 250], [x + 34, 290]], 0.6) + k.ink([[x + 4, 270], [x + 64, 270]], 0.6));
  }
  // wind turbine: tower, hub, three blades (turned by the tap)
  k.out('pl-main', k.box([[226, 128], [234, 128], [240, 330], [220, 330]], WASH.white));
  let blades = '';
  for (let i = 0; i < 3; i++) {
    const a = -PI / 2 + i * PI * 2 / 3, L = 80, w = 7, ca = Math.cos(a), sa = Math.sin(a);
    const P = (u, v) => [HUB[0] + ca * u - sa * v, HUB[1] + sa * u + ca * v];
    blades += k.shape([P(4, 0), P(L * 0.3, -w), P(L, -1), P(L * 0.3, w * 0.6)], WASH.white, 1);
  }
  k.out('pl-main', `<g class="${c('blades')}">${blades}</g><circle cx="${HUB[0]}" cy="${HUB[1]}" r="6" fill="${WASH.stone}" stroke="${INK}" stroke-width="1.1"/>`);
  // power station: building, chimney, cooling tower with steam
  k.out('pl-main', k.box(K.rect(318, 232, 330, 264), WASH.stone) + k.box(K.rect(300, 262, 374, 330), WASH.stone) + k.box(K.rect(312, 280, 326, 294), WASH.sky) + k.box(K.rect(344, 280, 358, 294), WASH.sky));
  k.out('pl-main', k.shape([[380, 330], [387, 292], [382, 254], [420, 254], [415, 292], [422, 330]], WASH.cream));
  for (let i = 0; i < 3; i++) k.out('pl-fx', `<g class="${c('steam')} ${c('loop')}" style="animation-delay:${-i * 1.1}s">${k.shape(K.oval(401, 238, 13, 9, 14), WASH.white, 0.8)}</g>`);
  // poles and wires; each wire has a gold copy that lights in turn
  for (const [x, y] of POLES) k.out('pl-back', k.ink([[x, y], [x, 330]], 2.4, WASH.wood) + k.ink([[x - 9, y + 4], [x + 9, y + 4]], 1.6, INK));
  const ends = [[[150, 252], POLES[0]], [POLES[0], POLES[1]], [POLES[1], POLES[2]], [POLES[2], [452, 266]]];
  ends.forEach(([a, b], i) => {
    const pts = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [D.lerp(a[0], b[0], u), D.lerp(a[1], b[1], u) + Math.sin(PI * u) * 12]; });
    k.out('pl-back', k.ink(pts, 0.9, INK));
    k.out('pl-fx', k.ink(pts, 3.2, WASH.gold, `${c('glow')} ${c('g' + i)}`));
  });
  // home: lit windows when the power arrives
  k.out('pl-main', k.box(K.rect(446, 268, 504, 330), WASH.cream) + k.shape([[438, 270], [475, 238], [512, 270]], WASH.rose));
  k.out('pl-main', k.box(K.rect(456, 282, 472, 298), WASH.sky) + k.box(K.rect(480, 282, 496, 298), WASH.sky));
  k.out('pl-fx', `<g class="${c('win')}">${k.washS(K.rect(456, 282, 472, 298), WASH.gold, 0, 0)}${k.washS(K.rect(480, 282, 496, 298), WASH.gold, 0, 0)}</g>`);
  // labels
  const L = [['Sunshine', 72, 354], ['Wind', 230, 354], ['Power station', 360, 354], ['Home', 475, 354]];
  L.forEach(([s, x, y]) => k.out('pl-label', k.T(x, y, s, 'cap', 'middle')));
  let css = `
    .${c('glow')},.${c('win')}{opacity:0;transition:opacity .3s ease}
    svg[data-step="5"] .${c('win')}{opacity:1}
    .${c('steam')}{transform-box:fill-box;animation:${c('st')} 3.3s ease-out infinite}
    @keyframes ${c('st')}{0%{transform:translate(0,0) scale(.6);opacity:0}25%{opacity:.9}100%{transform:translate(10px,-60px) scale(1.5);opacity:0}}`;
  for (let i = 0; i < 4; i++) for (let s = i + 1; s <= 5; s++) css += `svg[data-step="${s}"] .${c('g' + i)}{opacity:.85}`;
  return k.svg({ css });
};
(function () {
  let angle = 0;
  const turn = (svgs, a) => K.q(svgs, `.${uidOf(svgs, 'power')}-blades`).forEach(g => g.setAttribute('transform', `rotate(${f1(a)} ${HUB[0]} ${HUB[1]})`));
  K.tapPage('data-pl-power', {
    mount(svgs) { K.stop('power'); angle = 0; turn(svgs, 0); K.set(svgs, 'data-step', 0); },
    tap(svgs) {
      const from = angle;
      K.animate('power', POWER_MS, t => {
        turn(svgs, from + 720 * D.ease(t));
        K.set(svgs, 'data-step', Math.min(5, 1 + Math.floor(t * 5)));
      }, () => { angle = (from + 720) % 360; });
    }
  });
})();

// =============================================================================
// 6 Saving electricity (CHART): the meter's dial is a pie split by use
// =============================================================================
// shares of a home's electricity, as units out of every 10 (a ratio; homes
// differ a lot, e.g. electric heating). Rounded, illustrative; recheck.
const METER_TOTAL = 10;
const METER = [
  { name: 'Fridge and cooking', v: 3, col: WASH.tan, note: 'The fridge is on day and night. Close its door quickly!' },
  { name: 'Heating, hot water', v: 2, col: WASH.rose, note: 'A jumper keeps you warm too.' },
  { name: 'Washing', v: 2, col: WASH.sky, note: 'Clothes and dishes. Full loads save power.' },
  { name: 'Screens', v: 2, col: WASH.plum, note: 'TVs, computers, chargers. Switch off at the button.' },
  { name: 'Lights', v: 1, col: WASH.gold, note: 'Only a little. Still, switch off when you leave!' }
];
const METER_SAY = 'Homes use different amounts. For every 10 units of electricity, about this many go to each job. Tap the dial.';
S.meter = function () {
  const k = K.sheet('meter', 17), c = k.c;
  const CX = 175, CY = 238, RP = 80;
  k.paper(0);
  k.out('pl-back', `<ellipse cx="${CX + 6}" cy="${CY + 6}" rx="118" ry="150" fill="${INK}" opacity="0.06"/>`);
  // the meter box, a little window, the dial ring
  k.out('pl-back', k.box(K.rrect(70, 100, 210, 290, 18), WASH.cream));
  k.out('pl-back', k.box(K.rrect(125, 114, 100, 26, 6), WASH.white) + k.T(175, 132, 'meter', 'cap', 'middle'));
  k.out('pl-back', k.shape(K.oval(CX, CY, RP + 10, RP + 10, 40), WASH.white));
  k.out('pl-back', k.box(K.rect(96, 374, 110, 392), WASH.stone) + k.box(K.rect(240, 374, 254, 392), WASH.stone));
  // pie slices, clockwise from the top
  let a = -PI / 2, slices = '';
  METER.forEach((u, i) => {
    const a1 = a + u.v / METER_TOTAL * PI * 2, mid = (a + a1) / 2;
    const pts = [[CX, CY]].concat(K.arc(CX, CY, RP, RP, a, a1, Math.max(3, u.v * 5)));
    slices += `<g data-seg="${i}" class="${c('band')} ${c('b' + i)}">${k.wash(pts, u.col, 0.6, 0.6)}${k.lid(pts, 1)}</g>`;
    u.mid = [CX + Math.cos(mid) * RP * 0.62, CY + Math.sin(mid) * RP * 0.62];
    u.lift = [Math.cos(mid) * K.LIFT * 1.3, Math.sin(mid) * K.LIFT * 1.3];
    a = a1;
  });
  k.out('pl-main', slices + `<circle cx="${CX}" cy="${CY}" r="3" fill="${INK}"/>`);
  // a little lightning bolt next to each value: the unit
  const bolt = (x, y) => `<path d="M${x + 1} ${y - 7}l-5 8h4l-2 6l7 -9h-4l2 -5z" fill="${WASH.gold}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/>`;
  k.out('pl-label', k.T(30, 50, 'For every 10 units of electricity a home uses', 'head') + k.T(30, 68, '\u2026 this is how many go to each job.', 'head'));
  K.chartLabels(k, METER, { LX: 322, Y0: 124, DY: 54, total: METER_TOTAL, icon: bolt });
  k.out('pl-label', k.T(30, 404, 'Numbers are rounded.', 'foot'));
  return k.svg({ css: K.chartCss(k, METER) });
};
K.chartTap('meter', METER, METER_TOTAL, 'units', METER_SAY);

// =============================================================================
// 7 Switch it off: a room; tap the lamp, the TV standby light, the ceiling light
// =============================================================================
S.room = function () {
  const k = K.sheet('room', 9), c = k.c;
  k.paper(0);
  k.out('pl-back', k.box(K.rect(20, 34, 500, 322), WASH.cream, 0.8) + k.box(K.rect(20, 322, 500, 392), WASH.tan, 0.8));
  k.out('pl-back', k.box(K.rect(176, 84, 236, 132), WASH.white, 1) + k.shape([[184, 126], [200, 104], [212, 116], [220, 108], [230, 126]], WASH.sage, 0.7));
  // light pools (washes, not glows): lamp, ceiling light
  k.out('pl-fx', `<g class="${c('lit')} ${c('lit0')}">${k.wash(K.oval(100, 160, 62, 70, 20), WASH.gold, 0, 0)}${k.wash(K.oval(100, 336, 60, 9, 16), WASH.gold, 0, 0)}</g>`);
  k.out('pl-fx', `<g class="${c('lit')} ${c('lit2')}">${k.wash([[416, 122], [444, 122], [496, 320], [364, 320]], WASH.gold, 0, 0)}</g>`);
  k.out('pl-fx', `<rect class="${c('dim')}" x="20" y="34" width="480" height="358" fill="${INK}"/>`);
  // floor lamp (seg 0)
  k.out('pl-main', `<g data-seg="0">${k.shape(K.oval(100, 322, 26, 6, 16), WASH.stone)}${k.ink([[100, 320], [100, 170]], 2.2)}` +
    `${k.shape([[70, 172], [130, 172], [118, 124], [82, 124]], WASH.tan)}<g class="${c('lit')} ${c('lit0')}">${k.wash([[71, 171], [129, 171], [117, 125], [83, 125]], '#f3d488', 0, 0)}${k.lid([[70, 172], [130, 172], [118, 124], [82, 124]])}</g></g>`);
  // TV on its cabinet, with the red standby light (seg 1)
  k.out('pl-main', `<g data-seg="1">${k.box(K.rect(200, 272, 380, 322), WASH.wood)}${k.ink([[290, 276], [290, 318]], 0.6)}` +
    `${k.box(K.rect(214, 160, 366, 262), '#6f7680')}${k.box(K.rect(224, 170, 356, 246), '#8f97a1', 0.8)}${k.box(K.rect(282, 262, 298, 272), WASH.stone, 0.9)}` +
    `<circle cx="352" cy="254" r="3.6" fill="${WASH.stone}" stroke="${INK}" stroke-width="0.7"/><circle class="${c('lit')} ${c('lit1')}" cx="352" cy="254" r="3.6" fill="${RED}"/></g>`);
  // ceiling light (seg 2)
  k.out('pl-main', `<g data-seg="2">${k.ink([[430, 34], [430, 100]], 1)}<circle cx="430" cy="120" r="7" fill="${WASH.white}" stroke="${INK}" stroke-width="0.8"/>` +
    `<circle class="${c('lit')} ${c('lit2')}" cx="430" cy="120" r="7" fill="${WASH.gold}"/>${k.shape([[400, 118], [460, 118]].concat(K.arc(430, 118, 30, 20, 0, -PI, 10).slice(1, -1)), WASH.sage)}</g>`);
  // labels with a red tick when that light is off
  const tick = (x, y, i) => `<path class="${c('tick')} ${c('t' + i)}" d="M${x} ${y}l5 6l10 -13" fill="none" stroke="${RED}" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>`;
  k.out('pl-label', `<g data-seg="0">${k.leader(140, 70, 112, 128)}${k.T(148, 75, 'Lamp')}${tick(190, 72, 0)}</g>`);
  k.out('pl-label', `<g data-seg="1">${k.leader(292, 352, 350, 258)}${k.T(284, 357, 'Standby light', 'cap', 'end')}${tick(296, 356, 1)}</g>`);
  k.out('pl-label', `<g data-seg="2">${k.leader(380, 66, 418, 106)}${k.T(372, 71, 'Ceiling light', 'cap', 'end')}${tick(384, 70, 2)}</g>`);
  // "All off!" on a paper card in the middle of the darkened room
  k.out('pl-label', `<g class="${c('fade')} ${c('all')}">${k.box(K.rect(170, 176, 350, 228), PAPER, 1.4)}` +
    `<text x="260" y="212" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="600" font-size="30" fill="${RED}">All off!</text></g>`);
  let css = `
    .${c('lit')}{transition:opacity .35s ease}
    .${c('dim')}{opacity:0;transition:opacity .5s ease} svg[data-all="1"] .${c('dim')}{opacity:.45}
    .${c('all')}{opacity:0;transition:opacity .4s ease .2s} svg[data-all="1"] .${c('all')}{opacity:1}
    .${c('tick')}{stroke-dasharray:30;stroke-dashoffset:30;transition:stroke-dashoffset .4s ease}`;
  for (let i = 0; i < 3; i++) css += `svg[data-off${i}="1"] .${c('lit' + i)}{opacity:0} svg[data-off${i}="1"] .${c('t' + i)}{stroke-dashoffset:0}`;
  return k.svg({ css, attrs: 'data-off0="0" data-off1="0" data-off2="0" data-all="0"' });
};
(function () {
  let off = [0, 0, 0];
  const show = svgs => { off.forEach((v, i) => K.set(svgs, 'data-off' + i, v)); K.set(svgs, 'data-all', off.every(v => v) ? 1 : 0); };
  K.tapPage('data-pl-room', {
    mount(svgs) { off = [0, 0, 0]; show(svgs); },
    tap(svgs, host, e) {
      const hit = K.hit(e, host);
      if (hit >= 0) off[hit] = off[hit] ? 0 : 1;
      else if (off.every(v => v)) off = [0, 0, 0];
      else off[off.indexOf(0)] = 1;
      show(svgs);
    }
  });
})();

// =============================================================================
// 8 Rubbish (CHART): a wheelie bin cut open, layers by what is inside
// =============================================================================
// what a home's rubbish is made of, as bags out of every 10 (a ratio, by
// weight, very rough). Rounded, illustrative; recheck.
const BIN_TOTAL = 10;
const BIN = [
  { name: 'Food', v: 3, col: WASH.moss, note: 'Peels and leftovers. They can go on a compost heap.' },
  { name: 'Paper and card', v: 2, col: WASH.tan, note: 'Boxes and newspapers can become new paper.' },
  { name: 'Plastic', v: 2, col: WASH.sky, note: 'Bottles, pots and wrappers. Some can be recycled.' },
  { name: 'Glass', v: 1, col: WASH.sage, note: 'Jars and bottles can be melted again and again.' },
  { name: 'Metal', v: 1, col: WASH.stone, note: 'Cans and foil can become new cans.' },
  { name: 'Other things', v: 1, col: WASH.plum, note: 'Things that cannot be recycled yet.' }
];
const BIN_SAY = 'Every home throws away a different amount. For every 10 bags, about this much is each kind. Tap the bin.';
S.bin = function () {
  const k = K.sheet('bin', 13), c = k.c;
  const TOP = 136, BOT = 340, WTOP = 156, WBOT = 332;
  k.paper(362, [190, 110]);
  const body = [[84, TOP], [296, TOP], [282, BOT], [98, BOT]];
  const inner = [[94, TOP + 8], [286, TOP + 8], [274, WBOT], [106, WBOT]];
  k.out('pl-back', k.shape(K.oval(112, 348, 13, 13, 16), WASH.stone) + k.shape(K.oval(268, 348, 13, 13, 16), WASH.stone));
  k.out('pl-main', k.box(body, WASH.sage) + `<clipPath id="${c('in')}"><path d="${D.straight(inner)}"/></clipPath>` + k.washS(inner, WASH.white, 0, 0));
  // layers, bottom up, heights to scale, each with a few tiny things drawn in
  const H = WBOT - WTOP, X0 = 80, X1 = 300;
  const doodle = [
    (y) => k.ink(K.oval(140, y, 5, 4, 10), 0.7) + k.ink([[200, y + 3], [210, y - 3], [218, y + 2]], 0.8) + k.ink(K.oval(246, y - 1, 4, 5, 10), 0.7),
    (y) => k.ink([[128, y - 2], [152, y - 4]], 0.7) + k.ink([[130, y + 3], [150, y + 1]], 0.7) + k.ink(K.rect(196, y - 5, 222, y + 5).concat([[196, y - 5]]), 0.7),
    (y) => k.ink(bottlePts(150, y + 6, 13, 7).concat([bottlePts(150, y + 6, 13, 7)[0]]), 0.7) + k.ink(K.rect(214, y - 3, 236, y + 5).concat([[214, y - 3]]), 0.7),
    (y) => k.ink(K.rrect(170, y - 5, 10, 10, 2).concat([[178, y - 5]]), 0.6),
    (y) => k.ink(K.rect(214, y - 4, 224, y + 4).concat([[214, y - 4]]), 0.6),
    (y) => k.ink([[132, y], [138, y - 3], [144, y + 2], [150, y - 2]], 0.7)
  ];
  let y = WBOT, bands = '';
  BIN.forEach((u, i) => {
    const h = H * u.v / BIN_TOTAL, y0 = y - h;
    bands += `<g data-seg="${i}" class="${c('band')} ${c('b' + i)}" clip-path="url(#${c('in')})"><path d="M${X0} ${f1(y)}H${X1}V${f1(y0)}H${X0}Z" fill="${u.col}" filter="url(#${k.uid}-wash)"/>` +
      k.ink([[X0, y0], [X1, y0]], 0.7, `${INK}99`) + doodle[i](y - h / 2) + '</g>';
    u.mid = [248 - i * 6, y - h / 2];
    y = y0;
  });
  k.out('pl-main', bands + k.lid(inner, 0.8));
  // lid and handle
  k.out('pl-main', k.box([[74, 120], [306, 120], [308, 136], [72, 136]], WASH.sage) + k.ink([[298, 128], [316, 128], [316, 146]], 2.4));
  k.out('pl-main', k.ink([[180, 126], [200, 126]], 1.4));
  // a tiny bag next to each value: the unit
  const bag = (x, yy) => `<path d="M${x - 5} ${yy - 2}q0 -4 5 -4q5 0 5 4l1 7q-6 3 -12 0z" fill="${WASH.stone}" stroke="${INK}" stroke-width="0.8" stroke-linejoin="round"/><path d="M${x - 2} ${yy - 6}l2 -3l2 3" fill="none" stroke="${INK}" stroke-width="0.8"/>`;
  k.out('pl-label', k.T(30, 50, 'For every 10 bags of rubbish a home throws away', 'head') + k.T(30, 68, '\u2026 this much is each kind.', 'head'));
  K.chartLabels(k, BIN, { LX: 352, Y0: 112, DY: 46, total: BIN_TOTAL, icon: bag, rev: true });
  k.out('pl-label', k.T(30, 404, 'Numbers are rounded.', 'foot'));
  return k.svg({ css: K.chartCss(k, BIN) });
};
K.chartTap('bin', BIN, BIN_TOTAL, 'bags', BIN_SAY);

// =============================================================================
// 9 Sort it: four bins; tap: a bottle, a newspaper, a jar, a can hop in
// =============================================================================
const BINS = [
  { name: 'Paper', x: 85, col: WASH.blue },
  { name: 'Plastic', x: 205, col: WASH.gold },
  { name: 'Metal', x: 325, col: WASH.stone },
  { name: 'Glass', x: 445, col: WASH.sage }
];
const ITEMS = [
  { name: 'bottle', x: 90, bin: 1 },
  { name: 'newspaper', x: 200, bin: 0 },
  { name: 'jar', x: 320, bin: 3 },
  { name: 'can', x: 440, bin: 2 }
];
const ITEM_Y = 170, MOUTH_Y = 250;
S.sort = function () {
  const k = K.sheet('sort', 4), c = k.c;
  k.paper(372);
  k.out('pl-back', k.box(K.rect(40, 190, 480, 198), WASH.wood, 1));
  BINS.forEach((b, i) => {
    const cx = b.x;
    k.out('pl-main', k.box([[cx - 42, 262], [cx + 42, 262], [cx + 36, 368], [cx - 36, 368]], b.col) + k.box(K.rect(cx - 47, 250, cx + 47, 262), b.col));
    k.out('pl-main', k.ink([[cx - 10, 256], [cx + 10, 256]], 1.6));
    k.out('pl-label', k.T(cx, 320, b.name, 'cap', 'middle') + labRing(k, cx, 320, b.name, 'middle', 'r' + i));
  });
  const draw = {
    bottle: x => k.shape(bottlePts(x, 190, 52, 20), WASH.sky) + k.box(K.rect(x - 5, 134, x + 5, 140), WASH.gold, 0.9) + k.ink([[x - 9, 172], [x + 9, 172]], 0.7),
    newspaper: x => k.box(K.rect(x - 26, 164, x + 26, 190), WASH.white) + k.ink([[x - 20, 171], [x + 4, 171]], 1.4) + k.ink([[x - 20, 178], [x + 20, 178]], 0.6, LN) + k.ink([[x - 20, 184], [x + 16, 184]], 0.6, LN),
    jar: x => k.shape(K.rrect(x - 14, 152, 28, 38, 6), WASH.sage) + k.box(K.rect(x - 12, 145, x + 12, 153), WASH.gold, 0.9),
    can: x => k.box(K.rect(x - 11, 156, x + 11, 190), WASH.stone) + k.box(K.rect(x - 11, 166, x + 11, 180), WASH.rose, 0.8) + k.ink(K.oval(x, 156, 11, 3, 12).concat([[x + 11, 156]]), 0.8)
  };
  ITEMS.forEach((it, i) => {
    k.out('pl-fx', `<g class="${c('it')} ${c('it' + i)}">${draw[it.name](it.x)}</g>`);
    k.out('pl-label', k.T(it.x, 218, it.name, 'hand', 'middle'));
  });
  k.out('pl-label', `<g class="${c('fade')} ${c('done')}">${k.T(260, 90, 'All sorted. Well done!', 'big', 'middle')}</g>`);
  let css = `.${c('done')}{opacity:0} svg[data-step="4"] .${c('done')}{opacity:1}`;
  BINS.forEach((b, i) => { css += k.showRing(`[data-last="${i}"]`, 'r' + i); });
  return k.svg({ css, attrs: 'data-last="-1"' });
};
(function () {
  let n = 0;
  const pose = (svgs, i, dx, dy, s, op) => {
    const it = ITEMS[i], u = uidOf(svgs, 'sort');
    K.q(svgs, `.${u}-it${i}`).forEach(g => {
      g.setAttribute('transform', `translate(${f1(it.x + dx)} ${f1(ITEM_Y + dy)}) scale(${f1(s * 100) / 100}) translate(${-it.x} ${-ITEM_Y})`);
      g.setAttribute('opacity', f1(op * 100) / 100);
    });
  };
  const reset = svgs => { n = 0; ITEMS.forEach((_, i) => pose(svgs, i, 0, 0, 1, 1)); K.set(svgs, 'data-step', 0); K.set(svgs, 'data-last', -1); };
  K.tapPage('data-pl-sort', {
    mount(svgs) { K.stop('sort'); reset(svgs); },
    tap(svgs) {
      if (K.busy('sort')) return;
      if (n >= ITEMS.length) { reset(svgs); return; }
      const i = n, it = ITEMS[i], dx = BINS[it.bin].x - it.x, dy = MOUTH_Y - ITEM_Y;
      K.animate('sort', HOP_MS, t => {
        const e = D.ease(t);
        pose(svgs, i, dx * e, dy * e - 80 * Math.sin(PI * e), 1 - 0.35 * e, t > 0.8 ? (1 - t) / 0.2 : 1);
      }, () => { n = i + 1; K.set(svgs, 'data-last', it.bin); K.set(svgs, 'data-step', n); });
    }
  });
})();

// =============================================================================
// 10 A second life: old bottle -> flakes -> new bottle or a fleece
// =============================================================================
const ROUTES = [
  [[80, 206], [112, 215], [180, 216], [215, 226], [250, 212], [300, 170], [368, 140], [404, 140]],
  [[80, 206], [112, 215], [180, 216], [215, 226], [250, 240], [300, 280], [360, 298], [404, 300]]
];
S.bottle = function () {
  const k = K.sheet('bottle', 19), c = k.c;
  k.paper(0);
  k.out('pl-back', `<ellipse cx="80" cy="252" rx="34" ry="6" fill="${INK}" opacity="0.07"/><ellipse cx="215" cy="252" rx="44" ry="6" fill="${INK}" opacity="0.07"/>`);
  // old bottle (a little squashed)
  const old = bottlePts(80, 250, 84, 36).map(([x, y], i) => [x + (i === 2 ? -3 : i === 7 ? 3 : 0), y]);
  k.out('pl-main', k.shape(old, WASH.sky) + k.box(K.rect(72, 158, 88, 167), WASH.gold, 0.9) + k.ink([[64, 214], [96, 212]], 0.7) + k.ink([[66, 222], [94, 224]], 0.7));
  // flakes: little chips in a pile
  const R = k.R, cols = [WASH.sky, WASH.blue, WASH.sage, WASH.sky];
  for (let i = 0; i < 26; i++) {
    const a = R() * PI, r = Math.sqrt(R());
    const x = 215 + Math.cos(a) * 38 * r * (R() < 0.5 ? -1 : 1), y = 250 - Math.sin(a) * 26 * r;
    const s = 4 + R() * 3, rot = R() * PI;
    const q = [0, 1, 2, 3].map(j => [x + Math.cos(rot + j * PI / 2 + R() * 0.4) * s, y + Math.sin(rot + j * PI / 2 + R() * 0.4) * s * 0.7]);
    k.out('pl-main', k.washS(q, cols[i % 4], 0.5, 0.5) + k.lid(q, 0.6));
  }
  // new bottle and a fleece jumper
  k.out('pl-main', k.shape(bottlePts(426, 176, 80, 32), WASH.sky) + k.box(K.rect(419, 89, 433, 97), WASH.gold, 0.9) + k.ink([[412, 146], [440, 146]], 0.7));
  const jumper = [[396, 270], [410, 262], [442, 262], [456, 270], [478, 292], [468, 304], [456, 296], [456, 340], [396, 340], [396, 296], [384, 304], [374, 292]];
  k.out('pl-main', k.box(jumper, WASH.rose) + k.ink([[414, 263], [426, 272], [438, 263]], 1) + k.ink([[398, 330], [454, 330]], 0.7));
  // red arrows and the bead
  k.out('pl-fx', k.arrow([[112, 215], [150, 213], [178, 216]]) + k.arrow([[252, 210], [300, 172], [366, 142]]) + k.arrow([[252, 242], [300, 280], [362, 298]]));
  k.out('pl-fx', k.bead('b', 80, 206));
  // labels
  const L = [['Old bottle', 80, 284], ['Washed and chopped', 215, 284], ['New bottle', 426, 200], ['Warm fleece', 426, 368]];
  L.forEach(([s, x, y], i) => k.out('pl-label', k.T(x, y, s, 'cap', 'middle') + labRing(k, x, y, s, 'middle', 'r' + i)));
  k.out('pl-label', k.T(30, 50, 'Old plastic bottles can be made into new things.', 'head'));
  const css = k.showRing('[data-step="1"]', 'r0') + k.showRing('[data-step="2"]', 'r1') +
    k.showRing('[data-step="3"][data-route="0"]', 'r2') + k.showRing('[data-step="3"][data-route="1"]', 'r3');
  return k.svg({ css, attrs: 'data-route="0"' });
};
(function () {
  let route = 0;
  K.tapPage('data-pl-bottle', {
    mount(svgs) { K.stop('bottle'); route = 0; K.set(svgs, 'data-step', 0); K.set(svgs, 'data-route', 0); K.moveBead(svgs, 'b', ROUTES[0], 0, false); },
    tap(svgs) {
      const r = route, pts = ROUTES[r], mid = K.shareAt(pts, 3);
      route = 1 - route;
      K.set(svgs, 'data-route', r);
      K.animate('bottle', BOTTLE_WALK_MS, t => {
        const e = D.ease(t);
        K.moveBead(svgs, 'b', pts, e, true);
        K.set(svgs, 'data-step', e >= 0.999 ? 3 : e >= mid ? 2 : 1);
      });
    }
  });
})();

// =============================================================================
// 11 Keep seas clean: a turtle and a plastic bag; tap: the bag is lifted out,
// a cloth bag shows instead, the turtle swims on
// =============================================================================
const TURTLE = [200, 272];
S.sea = function () {
  const k = K.sheet('sea', 23), c = k.c;
  k.paper(0);
  k.out('pl-back', k.shape(K.oval(446, 62, 20, 20, 18), WASH.gold));
  const top = Array.from({ length: 13 }, (_, i) => [20 + i * 40, 118 + Math.sin(i * 1.6) * 4]);
  k.out('pl-back', k.shape(top.concat([[500, 396], [20, 396]]), WASH.sky, 1));
  k.out('pl-back', k.wash([[20, 300], [500, 286], [500, 396], [20, 396]], WASH.blue));
  // seaweed that sways, a sandy floor, two little fish
  k.out('pl-back', k.wash([[20, 372], [140, 362], [300, 370], [500, 360], [500, 396], [20, 396]], WASH.tan));
  for (const [x, h] of [[60, 70], [80, 50], [420, 80], [446, 56]])
    k.out('pl-back', `<g class="${c('weed')} ${c('loop')}">${k.ink([[x, 372], [x - 6, 372 - h * 0.35], [x + 5, 372 - h * 0.7], [x - 2, 372 - h]], 2.4, WASH.moss)}</g>`);
  for (const [x, y] of [[380, 180], [110, 160]])
    k.out('pl-back', k.shape([[x, y], [x + 10, y - 6], [x + 20, y], [x + 10, y + 6]], WASH.gold, 0.9) + k.shape([[x + 19, y], [x + 27, y - 5], [x + 27, y + 5]], WASH.gold, 0.9));
  // the turtle
  const [tx, ty] = TURTLE;
  let t = k.shape([[tx + 18, ty + 20], [tx + 44, ty + 34], [tx + 26, ty + 24]], WASH.moss) +
    k.shape([[tx - 30, ty + 18], [tx - 52, ty + 30], [tx - 38, ty + 16]], WASH.moss) +
    k.shape([[tx + 16, ty - 22], [tx + 42, ty - 40], [tx + 26, ty - 20]], WASH.moss) +
    k.shape(K.oval(tx + 58, ty - 6, 15, 10, 16), WASH.moss) + `<circle cx="${tx + 64}" cy="${ty - 9}" r="1.8" fill="${INK}"/>` +
    k.shape(K.oval(tx, ty, 48, 30, 28), WASH.sage) + k.lid(K.oval(tx, ty, 28, 17, 16), 0.7) +
    k.ink([[tx - 28, ty], [tx - 46, ty]], 0.7) + k.ink([[tx + 28, ty], [tx + 46, ty]], 0.7) + k.ink([[tx, ty - 17], [tx, ty - 29]], 0.7) + k.ink([[tx, ty + 17], [tx, ty + 29]], 0.7);
  k.out('pl-main', `<g class="${c('turtle')}">${t}</g>`);
  // the plastic bag, drifting
  k.out('pl-main', `<g class="${c('bag')}"><g class="${c('drift')} ${c('loop')}"><g opacity="0.8">${k.shape([[300, 224], [340, 224], [348, 276], [292, 276]], WASH.white, 1)}</g>` +
    k.ink(K.arc(310, 224, 6, 10, PI, PI * 2, 6), 1) + k.ink(K.arc(330, 224, 6, 10, PI, PI * 2, 6), 1) + '</g></g>');
  // the cloth bag that takes its place
  k.out('pl-label', `<g class="${c('fade')} ${c('cloth')}">${k.box([[52, 52], [96, 52], [100, 100], [48, 100]], WASH.cream)}` +
    k.ink(K.arc(74, 52, 13, 16, PI, PI * 2, 8), 2, WASH.wood) + k.ink([[62, 78], [70, 70], [78, 80], [86, 72]], 0.9, WASH.sage) +
    k.T(112, 72, 'Cloth bag', 'cap') + k.T(112, 92, 'use it again and again', 'hand') + labRing(k, 112, 72, 'Cloth bag', 'start', 'r0') + '</g>');
  k.out('pl-label', `<g class="${c('fade')} ${c('labs')}">${k.leader(380, 212, 344, 238)}${k.T(388, 216, 'Plastic bag')}${k.leader(110, 348, 170, 296)}${k.T(102, 352, 'Turtle', 'cap', 'end')}</g>`);
  const css = `
    .${c('cloth')}{opacity:0} svg[data-step="1"] .${c('cloth')}{opacity:1}
    svg[data-step="1"] .${c('labs')}{opacity:0}
    ${k.showRing('[data-step="1"]', 'r0')}
    .${c('drift')}{animation:${c('dt')} 4s ease-in-out infinite}
    @keyframes ${c('dt')}{0%,100%{transform:translate(0,0) rotate(0deg)}50%{transform:translate(-5px,4px) rotate(-3deg)}}
    .${c('weed')}{transform-box:fill-box;transform-origin:50% 100%;animation:${c('wd')} 3.2s ease-in-out infinite}
    @keyframes ${c('wd')}{0%,100%{transform:rotate(-4deg)}50%{transform:rotate(4deg)}}`;
  return k.svg({ css });
};
(function () {
  const pose = (svgs, swim, lift) => {
    const u = uidOf(svgs, 'sea');
    K.q(svgs, `.${u}-turtle`).forEach(g => g.setAttribute('transform', `translate(${f1(swim * 150)} ${f1(Math.sin(swim * PI * 3) * 6)})`));
    K.q(svgs, `.${u}-bag`).forEach(g => { g.setAttribute('transform', `translate(0 ${f1(-lift * 190)})`); g.setAttribute('opacity', f1((1 - lift) * 100) / 100); });
  };
  K.tapPage('data-pl-sea', {
    mount(svgs) { K.stop('sea'); K.set(svgs, 'data-step', 0); pose(svgs, 0, 0); },
    tap(svgs) {
      if (K.busy('sea')) return;
      if (svgs[0].getAttribute('data-step') === '1') { K.set(svgs, 'data-step', 0); pose(svgs, 0, 0); return; }
      K.animate('sea', SEA_MS, t => {
        pose(svgs, D.ease(D.sub(t, 0.3, 1)), D.ease(D.sub(t, 0, 0.45)));
        if (t > 0.4) K.set(svgs, 'data-step', 1);
      });
    }
  });
})();

// =============================================================================
// 12 What can I do? A checklist; taps tick each line in red pen
// =============================================================================
const TODO = ['Turn off the tap', 'Switch off the lights', 'Sort the rubbish', 'Carry my own bottle', 'Walk or cycle'];
S.list = function () {
  const k = K.sheet('list', 29), c = k.c;
  k.paper(0);
  k.out('pl-back', `<rect x="88" y="56" width="350" height="330" rx="14" fill="${INK}" opacity="0.07"/>`);
  k.out('pl-back', `<g transform="rotate(-24 470 300)">${k.box(K.rect(440, 294, 500, 306), RED, 1)}${k.shape([[500, 294], [516, 300], [500, 306]], WASH.tan, 1)}</g>`);
  k.out('pl-main', k.box(K.rrect(80, 48, 350, 330, 14), WASH.white));
  k.out('pl-main', k.T(255, 92, 'What can I do today?', 'head', 'middle') + k.ink([[150, 102], [360, 102]], 0.6, LN));
  const icon = [
    (x, y) => `<path d="M${x} ${y - 9}q-7 9 -7 13a7 7 0 0 0 14 0q0 -4 -7 -13z" fill="${WASH.blue}" stroke="${INK}" stroke-width="0.9"/>`,
    (x, y) => `<circle cx="${x}" cy="${y - 3}" r="7" fill="${WASH.gold}" stroke="${INK}" stroke-width="0.9"/><path d="M${x - 3} ${y + 5}h6v4h-6z" fill="${WASH.stone}" stroke="${INK}" stroke-width="0.8"/>`,
    (x, y) => `<path d="M${x - 7} ${y - 6}h14l-2 15h-10z" fill="${WASH.sage}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/><path d="M${x - 9} ${y - 8}h18" stroke="${INK}" stroke-width="1.2"/>`,
    (x, y) => `<path d="${D.straight(bottlePts(x, y + 9, 20, 10))}" fill="${WASH.sky}" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`,
    (x, y) => `<circle cx="${x - 7}" cy="${y + 4}" r="5" fill="none" stroke="${INK}" stroke-width="1"/><circle cx="${x + 7}" cy="${y + 4}" r="5" fill="none" stroke="${INK}" stroke-width="1"/><path d="M${x - 7} ${y + 4}l5 -9h7l2 9m-9 -9l-2 -3" fill="none" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
  ];
  let css = `.${c('tick')}{stroke-dasharray:40;stroke-dashoffset:40;transition:stroke-dashoffset .45s ease}
    .${c('done')}{opacity:0} svg[data-all="1"] .${c('done')}{opacity:1}`;
  TODO.forEach((s, i) => {
    const y = 140 + i * 48;
    k.out('pl-label', `<g data-seg="${i}"><rect x="104" y="${y - 22}" width="318" height="40" fill="${PAPER}" opacity="0"/>` +
      k.lid(K.rect(112, y - 14, 132, y + 6), 1.1) + icon[i](162, y - 4) + k.T(190, y + 1, s, 'cap') +
      `<path class="${c('tick')} ${c('t' + i)}" d="M110 ${y - 6}l8 10l18 -22" fill="none" stroke="${RED}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></g>`);
    css += `svg[data-t${i}="1"] .${c('t' + i)}{stroke-dashoffset:0}`;
  });
  k.out('pl-label', `<g class="${c('fade')} ${c('done')}">${k.T(255, 406, 'Well done!', 'big', 'middle')}</g>`);
  return k.svg({ css, attrs: TODO.map((_, i) => `data-t${i}="0"`).join(' ') + ' data-all="0"' });
};
(function () {
  let on = TODO.map(() => 0);
  const show = svgs => { on.forEach((v, i) => K.set(svgs, 'data-t' + i, v)); K.set(svgs, 'data-all', on.every(v => v) ? 1 : 0); };
  K.tapPage('data-pl-list', {
    mount(svgs) { on = TODO.map(() => 0); show(svgs); },
    tap(svgs, host, e) {
      const hit = K.hit(e, host);
      if (hit >= 0) on[hit] = on[hit] ? 0 : 1;
      else if (on.every(v => v)) on = TODO.map(() => 0);
      else on[on.indexOf(0)] = 1;
      show(svgs);
    }
  });
})();
})();
