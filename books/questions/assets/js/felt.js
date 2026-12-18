// WHO? WHAT? WHERE?: the felt-board kit and the station engine (extended
// from the approved preview, books/preview/assets/js/felt.js).
//
// Soft felt pieces with ragged fibre edges, a running stitch just inside the
// edge, a darker cut-thickness under-edge and a soft shadow are pressed onto a
// felt board. Faces sit on their own UNFILTERED `fb-face` layer (closed
// smiling eyes, soft cheeks, a small smile) so the fibre filter cannot warp
// them.
//
// Each page is one scene (assets/js/scenes.js, window.QSCENES[id]) with its
// own run of question STATIONS. A tap goes to the next station: the red felt
// tag at the bottom shows the question, the red felt arrow points at the
// answer and the answer appears beside it as a white felt word. After the
// last station the board goes back to the empty start (data-st="-1").
//
//   window.buildFeltScene(id) -> '<svg data-felt="uid" data-st="-1" ...>'
//
// A scene is { seed, start?, at0?, stations, draw(k) } (at0: poses on the
// empty board, same form as a station's `at`). draw() gets the kit `k`
// below; it lays static felt with k.out(part, markup) and named pieces with
// k.piece(part, name, markup, { pivot }) (or the builders k.person, k.dog,
// ...). A station is
//   { q, ans,                      question on the tag, answer word
//     to: [x, y, angle]            the arrow's TIP touches (x, y), angle in deg
//       (or arrow: [x, y, angle]   raw arrow position, as in the preview)
//     ansAt: [cx, cy]              optional: put the answer word here
//     on: [...], off: [...]        pieces pressed on / peeled off (they stay)
//     at: { name: [dx, dy, rot, scale] }  poses from here on (slide / turn)
//     play: { name: 'wiggle' | 'jump' | 'pat' | 'hop' | 'nod' } } this station only
// Pieces whose first event is not an `on` are on the board from the start
// (or list them in `start`).
(function () {
'use strict';
const K = window.QKIT;
const { rng, blob, smoothPath, straight, f1 } = K;

// ---- tune by eye -------------------------------------------------------------
const PRESS_T = 0.45;      // s, a piece being pressed on / peeled off
const MOVE_T = 0.9;        // s, a piece sliding to its new place
const TEXT_AT = 0.25;      // s after the tap the question / answer change
const FUZZ = 2.6;          // fibre edge raggedness (displacement px)
const SHADOW = 0.38;       // felt drop shadow opacity
const TAG_START = 'Questions'; // tag text on the empty board
const TAG_CHAR = 8.6;      // px per character on the tag (font 16)
const TAG_MIN = 150;       // px, narrowest tag
const ANS_CHAR = 8.6;      // px per character of an answer word (font 15)
const ANS_MAX_Y = 250;     // (unused now: answers sit at the top)
const ANS_TOP_Y = 274;     // y of the answer card's centre, bottom of the picture (question tag is at the top)
const ANS_CHAR_TOP = 10.6; // px per character of the answer word (font 19)
const ARROW_TIP = 13;      // px from the arrow's origin to its tip
const RED = '#c8231e';
const C = {
  thread: '#f6efe0', tag: RED, tagText: '#fff7ea', word: '#fbf7ec', wordText: '#2d2a26',
  skin: '#f2c2a0', hair: '#6b3d22', dress: '#f28c28', legs: '#3d4a8a', shoe: '#7a2e2a',
  eye: '#3a2a22', mouth: '#b0503a', cheek: '#f4a0a0',
  sun: '#ffd23f', sunRim: '#f3a72b', cloud: '#fbfaf4', cloudUnder: '#d9dde0', cloudStitch: '#c7d6e2',
  trunk: '#8a5a34', crown: '#3f8a3c', crown2: '#56a24a', apple: '#e0322e',
  dog: '#b0773f', dogD: '#7d5128', muzzle: '#e7c8a0', collar: '#e0322e',
  beak: '#f3a72b', comb: '#e0322e', moon: '#f6efc8', star: '#ffd23f', dark: '#2a2420'
};

// a darker (k < 1) version of a hex colour
const shade = (hex, k) => '#' + [1, 3, 5].map(i => Math.min(255, Math.round(parseInt(hex.slice(i, i + 2), 16) * k)).toString(16).padStart(2, '0')).join('');
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');

// ---- the kit: felt helpers + builders for one picture --------------------------
function kit(uid, seed) {
  const R = rng(seed);
  const parts = {}, names = [], pivots = {};
  const out = (part, s) => { parts[part] = (parts[part] || '') + s; };
  const fp = (d, c, extra = '') => `<path d="${d}" fill="${c}" ${extra}/>`;
  const felt = (part, d, c, extra = '') => out(part, fp(d, c, extra));
  const soft = pts => smoothPath(pts, true);
  const cls = name => `${uid}-${name}`;
  // a piece is a group with its own class, so CSS can press it on / move it;
  // the same name may be used on several layers (body + face): they move as one
  const piece = (part, name, inner, o = {}) => {
    if (!names.includes(name)) names.push(name);
    if (o.pivot) pivots[name] = o.pivot;
    out(part, `<g class="${uid}-p ${uid}-${name}"><g class="${uid}-in-${name}">${inner}</g></g>`);
  };
  const tf = (x, y, s = 1, flip = false) => `translate(${f1(x)} ${f1(y)}) scale(${flip ? -s : s} ${s})`;

  // running stitch just inside a piece's edge (points pulled toward the centre)
  const centre = pts => { let x = 0, y = 0; pts.forEach(p => { x += p[0]; y += p[1]; }); return [x / pts.length, y / pts.length]; };
  const inset = (pts, d) => { const [cx, cy] = centre(pts); return pts.map(([x, y]) => { const L = Math.hypot(cx - x, cy - y) || 1; return [x + (cx - x) / L * d, y + (cy - y) / L * d]; }); };
  const stitchD = (d, col = C.thread, w = 1.1) => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-dasharray="3.2 2.6" stroke-linecap="round" opacity="0.9"/>`;
  // a felt piece: fill, a slightly darker under-edge (cut thickness), stitches
  // o.line = false: no stitch; o.d: stitch inset; o.sharp: straight edges
  const pc = (pts, col, thread, o = {}) => {
    const path = o.sharp ? (p => straight(p)) : soft, d = o.d || 3.2;
    return fp(path(pts.map(([x, y]) => [x + 0.6, y + 1.2])), shade(col, 0.78)) + fp(path(pts), col) +
      (o.line === false ? '' : stitchD(path(inset(pts, d)), thread || shade(col, 0.6)));
  };
  const disc = (cx, cy, r, col, thread, o = {}) => pc(blob(cx, cy, r, r, R, 18, 0.025), col, thread, Object.assign({ d: Math.min(3.2, r * 0.28) }, o));
  const ell = (cx, cy, rx, ry, col, thread, o) => pc(blob(cx, cy, rx, ry, R, 18, 0.025), col, thread, o);
  const flat = { line: false };
  // a felt strip from a to b, w wide (arms, handles, poles)
  const limb = (a, b, w, col) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * w / 2, ny = dx / L * w / 2;
    return pc([[a[0] + nx, a[1] + ny], [b[0] + nx * 0.9, b[1] + ny * 0.9], [b[0] - nx * 0.9, b[1] - ny * 0.9], [a[0] - nx, a[1] - ny]], col, null, { line: false, sharp: true });
  };
  const line = (pts, col, w = 1.6, extra = '') => `<path d="M${pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L')}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

  // ---- scenery ----------------------------------------------------------------
  const board = col => felt('fb-board', straight([[0, 0], [400, 0], [400, 300], [0, 300]]), col);
  const land = (part, pts, col) => out(part, pc(pts, col, shade(col, 0.62)));
  const sun = (x, y, r = 21) => {
    let s = '';
    for (let i = 0; i < 12; i++) { const t = i / 12 * 6.283, rr = r * 1.24; s += fp(soft(blob(x + Math.cos(t) * rr, y + Math.sin(t) * rr, r * 0.31, r * 0.31, R, 8, 0.02)), C.sunRim); }
    return s + disc(x, y, r, C.sun, C.sunRim) + `<circle cx="${f1(x - r * 0.38)}" cy="${f1(y - r * 0.29)}" r="${f1(r * 0.19)}" fill="#fff3b0" opacity=".55"/>`;
  };
  const moon = (x, y, r = 16) => disc(x, y, r, C.moon, shade(C.moon, 0.7)) +
    ell(x - r * 0.3, y - r * 0.2, r * 0.22, r * 0.18, shade(C.moon, 0.88), null, flat) + ell(x + r * 0.32, y + r * 0.3, r * 0.16, r * 0.13, shade(C.moon, 0.88), null, flat);
  const star = (x, y, r = 6, col = C.star) => {
    const pts = [];
    for (let i = 0; i < 10; i++) { const t = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(t) * rr, y + Math.sin(t) * rr]); }
    return pc(pts, col, null, { line: false, sharp: true });
  };
  // overlapping felt circles on a flat base, stitched as one piece
  const cloud = (x, y, k = 1, col = C.cloud) => {
    const bumps = [[-24, 2, 11], [-9, -6, 15], [9, -9, 17], [26, -1, 12]];
    let under = '', top = '', st = '';
    for (const [dx, dy, r] of bumps) {
      const cx = x + dx * k, cy = y + dy * k, rr = r * k;
      under += `<circle cx="${f1(cx + 0.6)}" cy="${f1(cy + 1.2)}" r="${f1(rr)}" fill="${shade(col, 0.87)}"/>`;
      top += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(rr)}" fill="${col}"/>`;
      st += stitchD(`M${f1(cx - rr + 3)} ${f1(cy)}A${f1(rr - 3)} ${f1(rr - 3)} 0 0 1 ${f1(cx + rr - 3)} ${f1(cy)}`, C.cloudStitch);
    }
    const base = `M${f1(x - 34 * k)} ${f1(y + 2 * k)}H${f1(x + 37 * k)}A${f1(8 * k)} ${f1(8 * k)} 0 0 1 ${f1(x + 37 * k)} ${f1(y + 12 * k)}H${f1(x - 34 * k)}A${f1(5 * k)} ${f1(5 * k)} 0 0 1 ${f1(x - 34 * k)} ${f1(y + 2 * k)}Z`;
    return under + top + `<path d="${base}" fill="${col}"/>` + st;
  };
  const tuft = (x, y, col) => fp(`M${x - 6} ${y}Q${x - 5} ${y - 7} ${x - 3} ${y - 9}Q${x - 2} ${y - 4} ${x} ${y - 11}Q${x + 2} ${y - 4} ${x + 4} ${y - 8}Q${x + 5} ${y - 3} ${x + 6} ${y}Z`, col);
  // round tree: trunk bottom at (x, y); crown of stitched circles in two greens
  const tree = (x, y, s = 1, apples = true) => {
    let t = pc([[-8, 0], [8, 0], [6, -52], [12, -68], [4, -66], [0, -82], [-4, -66], [-12, -70], [-6, -52]], C.trunk, '#5e3a1f', { d: 2.2 });
    for (const [cx, cy, r, c] of [[-20, -96, 22, C.crown], [20, -100, 22, C.crown], [0, -124, 26, C.crown2], [0, -90, 20, C.crown2]]) t += disc(cx, cy, r, c, shade(c, 0.62));
    if (apples) for (const [ax, ay] of [[-12, -118], [12, -106], [-4, -88]]) t += `<circle cx="${ax}" cy="${ay}" r="3.6" fill="${C.apple}"/><circle cx="${ax - 1}" cy="${ay - 1}" r="1" fill="#ffb3a6"/>`;
    return `<g transform="${tf(x, y, s)}">${t}</g>`;
  };
  // pine with optional snow caps, base at (x, y)
  const pine = (x, y, s = 1, snow = false) => {
    let t = pc([[-4, 0], [4, 0], [4, -12], [-4, -12]], C.trunk, null, flat);
    for (const [w, y0, h] of [[26, -10, 30], [21, -30, 28], [15, -50, 26]]) {
      t += pc([[-w, y0], [0, y0 - h], [w, y0]], '#2f6e46', '#1f4a30', { sharp: true, d: 3 });
      if (snow) t += pc([[-w * 0.45, y0 - h * 0.55], [0, y0 - h], [w * 0.45, y0 - h * 0.55], [w * 0.15, y0 - h * 0.5], [0, y0 - h * 0.6], [-w * 0.2, y0 - h * 0.48]], '#f6f8fb', null, { line: false, sharp: true });
    }
    return `<g transform="${tf(x, y, s)}">${t}</g>`;
  };
  // felt flower: five petals round a button centre, stem below
  const flower = (x, y, c, stem = '#3f7a37') => {
    let fl = `<path d="M${x} ${y + 4}V${y + 12}" stroke="${stem}" stroke-width="1.6"/>`;
    for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283, px = f1(x + Math.cos(t) * 4.2), py = f1(y + Math.sin(t) * 4.2); fl += `<ellipse cx="${px}" cy="${py}" rx="3.4" ry="2.6" transform="rotate(${f1(t * 57.3)} ${px} ${py})" fill="${c}"/>`; }
    return fl + `<circle cx="${x}" cy="${y}" r="2.4" fill="#ffd23f" stroke="#c98a12" stroke-width=".6"/>`;
  };
  // falling rain / snow: a tiled group that slides down one tile and repeats
  const fall = (x0, y0, x1, y1, step, snow) => {
    let s = '';
    for (let y = y0 - step; y < y1; y += step) for (let x = x0, i = 0; x < x1; x += step * 0.9, i++) {
      const xx = x + ((Math.round(y / step) % 2) ? step * 0.45 : 0) + (R() - 0.5) * 6, yy = y + (R() - 0.5) * 6;
      s += snow ? `<circle cx="${f1(xx)}" cy="${f1(yy)}" r="${f1(1.8 + R() * 1.4)}" fill="#ffffff" opacity=".9"/>`
        : `<path d="M${f1(xx)} ${f1(yy)}l-2 7" stroke="#e6f0fa" stroke-width="2" stroke-linecap="round" opacity=".8"/>`;
    }
    return `<g class="${uid}-${snow ? 'snow' : 'rain'}">${s}</g>`;
  };

  // ---- faces (fb-face, unfiltered) ---------------------------------------------
  // centred on the head; closed smiling eyes, soft cheeks, small smile
  const faceLocal = (o = {}) =>
    `<path d="M-7 1q2.4 -2.6 4.8 0M2.4 1q2.4 -2.6 4.8 0" fill="none" stroke="${C.eye}" stroke-width="1.4" stroke-linecap="round"/>` +
    `<circle cx="-7" cy="5.5" r="2.4" fill="${C.cheek}" opacity="${o.cheeks || 0.45}"/><circle cx="7.5" cy="5.5" r="2.4" fill="${C.cheek}" opacity="${o.cheeks || 0.45}"/>` +
    `<path d="M-2.6 6q2.6 2.4 5.2 0" fill="none" stroke="${o.mouth || C.mouth}" stroke-width="1.3" stroke-linecap="round"/>` +
    (o.glasses ? `<circle cx="-4.6" cy="0.6" r="4.4" fill="none" stroke="${C.eye}" stroke-width="1"/><circle cx="4.8" cy="0.6" r="4.4" fill="none" stroke="${C.eye}" stroke-width="1"/><path d="M-0.2 0.2h0.6" stroke="${C.eye}" stroke-width="1"/>` : '');
  const face = (x, y, s = 1, o) => `<g transform="${tf(x, y, s)}">${faceLocal(o)}</g>`;

  // ---- people --------------------------------------------------------------------
  // Feet at (x, y), about 77 px tall at s = 1, facing the reader.
  //   kind: 'dress' | 'trousers' | 'shorts'; top, low (trousers / shorts), skin,
  //   hair: 'bob' | 'long' | 'pony' | 'bun' | 'short' | 'curly' | 'puffs' | 'grandpa',
  //   hairCol, bow (colour), hat: { type: 'party' | 'woolly' | 'flatcap' | 'sunhat', col },
  //   apron (colour), boots (colour), glasses, sit (legs forward to +x), flip,
  //   arms: { l: [x, y], r: [x, y] } hand positions (local: shoulders at y -46),
  //   before / after: extra local markup under / over the body.
  // Returns absolute hand and head points to hang strings, spoons, cups on.
  function person(name, o = {}) {
    const x = o.x, y = o.y, s = o.s || 1, flip = !!o.flip;
    const skin = o.skin || C.skin, hc = o.hairCol || C.hair, top = o.top || C.dress, low = o.low || C.legs, shoe = o.shoe || C.shoe;
    const kind = o.kind || 'dress', arms = o.arms || { l: [-11, -27], r: [11, -27] }, part = o.part || 'fb-pieces';
    let b = o.before || '';
    // legs and shoes
    if (o.sit) {
      b += pc([[-9, -26], [7, -26], [9, -15], [22, -15], [22, -4], [-9, -4]], kind === 'trousers' ? low : skin, null, flat);
      if (kind === 'shorts') b += pc([[-10, -28], [8, -28], [13, -15], [-10, -12]], low, null, flat);
      b += ell(24, -9, 3.6, 5.6, o.boots || shoe, null, flat);
    } else {
      const legL = [[-8, -26], [-1, -26], [-3, -4], [-8, -4]], legR = [[1, -26], [8, -26], [8, -4], [3, -4]];
      const kidL = [[-8, -22], [-3, -22], [-4, -4], [-8, -4]], kidR = [[2, -22], [7, -22], [8, -4], [4, -4]];
      if (kind === 'trousers') b += pc(legL, low, null, flat) + pc(legR, low, null, flat);
      else b += pc(kidL, skin, null, flat) + pc(kidR, skin, null, flat);
      if (kind === 'shorts') b += pc([[-9, -28], [9, -28], [10, -15], [1, -15], [0, -19], [-1, -15], [-10, -15]], low, null, flat);
      if (o.boots) b += pc([[-11, -14], [-2, -14], [-1, 0], [-13, 0]], o.boots, null, { d: 2 }) + pc([[2, -14], [11, -14], [13, 0], [1, 0]], o.boots, null, { d: 2 });
      else b += ell(-7, -2, 6, 3.4, shoe, null, flat) + ell(7, -2, 6, 3.4, shoe, null, flat);
    }
    // body
    if (kind === 'dress') {
      b += pc([[-6, -50], [6, -50], [17, -18], [10, -15], [0, -14], [-10, -15], [-17, -18]], top, shade(top, 0.8)) +
        stitchD('M-15 -20Q0 -16 15 -20', '#fff3e0');
    } else {
      b += pc([[-7, -50], [7, -50], [11, -40], [11, -23], [-11, -23], [-11, -40]], top, shade(top, 0.7));
    }
    if (o.apron) b += pc([[-6, -42], [6, -42], [8, -18], [-8, -18]], o.apron, shade(o.apron, 0.75), { d: 2 });
    // arms (sleeves) and hands
    b += limb([-5, -46], arms.l, 6.4, top) + limb([5, -46], arms.r, 6.4, top) +
      disc(arms.l[0], arms.l[1], 3.2, skin, null, flat) + disc(arms.r[0], arms.r[1], 3.2, skin, null, flat);
    // head and hair
    const fringe = [[-13, -60], [-13, -70], [-6, -76], [4, -77], [11, -73], [13, -64], [8, -67], [2, -66], [-3, -68], [-8, -65]];
    const cap = [[-13, -62], [-13, -70], [-7, -76], [2, -78], [10, -75], [13, -68], [13, -62], [9, -68], [2, -70], [-5, -69], [-10, -67]];
    const hair = o.hair || 'bob';
    if (hair === 'bob') b += pc(blob(-9, -64, 5, 10, R, 12, 0.03), hc, null, flat) + pc(blob(9, -64, 5, 10, R, 12, 0.03), hc, null, flat);
    // long hair: two side panels down to the shoulders, never under the chin
    if (hair === 'long') b += pc(blob(-11, -58, 6.5, 15, R, 14, 0.03), hc, null, flat) + pc(blob(11, -58, 6.5, 15, R, 14, 0.03), hc, null, flat);
    if (hair === 'puffs') b += disc(-13, -71, 6.5, hc, null, flat) + disc(13, -71, 6.5, hc, null, flat);
    if (hair === 'curly') for (let i = 0; i <= 8; i++) { const t = Math.PI * (1.05 + i * 0.1125); b += disc(Math.cos(t) * 11.5, -62 + Math.sin(t) * 11.5, 5.2, hc, null, flat); }
    b += pc(blob(0, -62, 12.5, 12.5, R, 18, 0.02), skin, null, flat);
    if (hair === 'bob' || hair === 'long' || hair === 'pony' || hair === 'bun') b += pc(fringe, hc, shade(hc, 0.6), { d: 2 });
    if (hair === 'pony') b += pc(blob(16, -68, 5, 9, R, 12, 0.03), hc, null, flat);
    if (hair === 'bun') b += disc(0, -80, 6.5, hc, shade(hc, 0.6));
    if (hair === 'short' || hair === 'puffs') b += pc(cap, hc, shade(hc, 0.6), { d: 2 });
    if (hair === 'grandpa') b += ell(-12, -60, 3.6, 6, hc, null, flat) + ell(12, -60, 3.6, 6, hc, null, flat);
    if (o.bow) b += ell(9, -75, 5, 3.4, o.bow, null, flat) + ell(15, -72, 4.2, 3, o.bow, null, flat);
    const h = o.hat;
    if (h && h.type === 'party') b += pc([[-7, -72], [0, -97], [7, -72]], h.col, '#fff3e0', { sharp: true, d: 2 }) + disc(0, -97, 3.4, '#fff7ea', null, flat);
    if (h && h.type === 'woolly') b += pc([[-14, -64], [-12, -74], [-5, -79], [5, -79], [12, -74], [14, -64]], h.col, shade(h.col, 0.65)) + ell(0, -65, 14.5, 3.6, shade(h.col, 0.82), null, flat) + disc(0, -81, 4.2, '#fbf7ec', null, flat);
    if (h && h.type === 'flatcap') b += pc([[-14, -66], [-12, -74], [-2, -78], [10, -76], [15, -70], [22, -68], [14, -65]], h.col, shade(h.col, 0.65), { d: 2 });
    if (h && h.type === 'sunhat') b += ell(0, -71, 21, 4.4, h.col, null, flat) + pc([[-11, -71], [-9, -79], [0, -82], [9, -79], [11, -71]], h.col, shade(h.col, 0.7), { d: 2 }) + pc([[-11, -74], [11, -74], [11, -71], [-11, -71]], h.band || '#ff6fa8', null, flat);
    b += o.after || '';
    piece(part, name, `<g transform="${tf(x, y, s, flip)}">${b}</g>`, { pivot: o.pivot || [x, y] });
    piece('fb-face', name, `<g transform="${tf(x, y, s, flip)}"><g transform="translate(0 -62)">${faceLocal(o)}</g></g>`);
    const abs = p => [x + (flip ? -1 : 1) * p[0] * s, y + p[1] * s];
    return { l: abs(arms.l), r: abs(arms.r), head: abs([0, -62]), abs };
  }

  // ---- animals (local origin = where the feet / waterline meet the ground) -------
  const wrap = (x, y, s, flip, inner, anim) => `<g transform="${tf(x, y, s, flip)}">${anim ? `<g class="${uid}-${anim}">` : '<g>'}${inner}</g></g>`;
  const eyeDot = (x, y, r = 1.6) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.dark}"/><circle cx="${x - r * 0.35}" cy="${y - r * 0.35}" r="${f1(r * 0.35)}" fill="#ffffff" opacity=".7"/>`;
  // dog: round body, big head, floppy ear, a patch, a collar (the preview dog)
  function dog(name, o = {}) {
    const col = o.col || C.dog, dk = o.dark || C.dogD;
    const d = pc([[-17, -18], [-30, -30], [-26, -32], [-14, -22]], dk, null, flat) +
      [-12, -5, 6, 13].map(x => ell(x, -5, 3.6, 6, dk, null, flat)).join('') +
      ell(0, -15, 19, 10, col, dk) + ell(-6, -17, 7, 5, dk, null, flat) +
      pc([[11, -24], [19, -22], [17, -16], [10, -18]], o.collar || C.collar, null, flat) +
      disc(20, -28, 10, col, dk) + ell(28, -24, 5.5, 4.4, C.muzzle, null, flat) +
      pc([[13, -36], [9, -22], [14, -19], [19, -33]], dk, null, flat) +
      `<circle cx="22" cy="-31" r="1.6" fill="${C.dark}"/><circle cx="32" cy="-25" r="2.2" fill="${C.dark}"/>`;
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim === undefined ? 'dhop' : o.anim), { pivot: [o.x, o.y] });
  }
  function hen(name, o = {}) {
    const col = o.col || '#fbf7ec', dk = shade(col, 0.72);
    const d = line([[-3, -6], [-3, 0]], C.beak, 1.6) + line([[3, -6], [3, 0]], C.beak, 1.6) +
      pc([[-9, -16], [-19, -30], [-14, -31], [-6, -20]], dk, null, flat) +
      ell(0, -13, 13, 9.5, col, dk) + ell(-2, -13, 7, 4.6, dk, null, flat) +
      disc(10, -24, 6.5, col, null, flat) + disc(8, -31, 2.6, C.comb, null, flat) + disc(11.5, -31.5, 2.6, C.comb, null, flat) +
      fp(straight([[16, -25.5], [21, -23.5], [16, -21.5]]), C.beak) + ell(15.5, -19.5, 1.6, 2.4, C.comb, null, flat) + eyeDot(12, -25, 1.3);
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim || 'peck'), { pivot: [o.x, o.y] });
  }
  function chick(name, o = {}) {
    const d = line([[-2, -3], [-2, 0]], C.beak, 1.2) + line([[2, -3], [2, 0]], C.beak, 1.2) +
      disc(0, -7, 6.5, '#ffd23f', null, flat) + disc(5, -14, 4.5, '#ffd23f', null, flat) + ell(-1, -7, 3.6, 2.4, '#f3b72b', null, flat) +
      fp(straight([[9, -15], [12.5, -14], [9, -12.5]]), C.beak) + eyeDot(6, -15, 1);
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim || 'peck'), { pivot: [o.x, o.y] });
  }
  function duck(name, o = {}) {
    const col = o.col || '#fbf7ec', dk = shade(col, 0.75);
    const d = pc([[-12, -10], [-21, -16], [-14, -5]], dk, null, { line: false, sharp: true }) +
      ell(0, -7, 15, 8, col, dk) + ell(-2, -8, 8, 4.4, dk, null, flat) +
      disc(11, -19, 6.5, o.head || col, null, flat) + ell(19, -18, 5, 2.4, C.beak, null, flat) + eyeDot(12.5, -21, 1.3);
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim || 'bob'), { pivot: [o.x, o.y] });
  }
  function frog(name, o = {}) {
    const g = o.col || '#4fae4a', dk = shade(g, 0.65);
    const d = ell(-9, -3, 6, 3.5, dk, null, flat) + ell(9, -3, 6, 3.5, dk, null, flat) +
      ell(0, -8, 10, 7.5, g, dk) + ell(0, -5, 5, 3.4, '#a9dc8a', null, flat) +
      disc(-5, -15, 3.6, g, null, flat) + disc(5, -15, 3.6, g, null, flat) + eyeDot(-5, -15.5, 1.4) + eyeDot(5, -15.5, 1.4) +
      `<path d="M-4 -9q4 3 8 0" fill="none" stroke="${C.dark}" stroke-width="1" stroke-linecap="round"/>`;
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim), { pivot: [o.x, o.y] });
  }
  function snail(name, o = {}) {
    const d = pc([[-14, 0], [14, 0], [18, -4], [20, -12], [17, -14], [14, -6], [-12, -2]], '#c9a27a', null, flat) +
      line([[18, -12], [16, -22]], '#a07a54', 1.2) + line([[19, -12], [22, -21]], '#a07a54', 1.2) +
      `<circle cx="16" cy="-22" r="1.4" fill="${C.dark}"/><circle cx="22" cy="-21" r="1.4" fill="${C.dark}"/>` +
      disc(0, -11, 10, '#d9873a', '#8a4f1a') +
      `<path d="M0 -11m-6 0a6 6 0 1 1 6 6a3.5 3.5 0 1 1 -3 -4" fill="none" stroke="#8a4f1a" stroke-width="1.2"/>`;
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim || 'creep'), { pivot: [o.x, o.y] });
  }
  function robin(name, o = {}) {
    const br = '#8a5a34';
    const d = line([[-2, -2], [-2, 1]], C.dark, 1) + line([[2, -2], [2, 1]], C.dark, 1) +
      fp(straight([[-6, -8], [-16, -12], [-14, -5]]), br) + ell(0, -7, 9, 7, br, null, flat) +
      ell(4, -6, 5, 4.6, '#e8642c', null, flat) + disc(6, -13, 5, br, null, flat) +
      fp(straight([[10.5, -14], [14.5, -13], [10.5, -11.5]]), C.dark) + eyeDot(7.5, -14.5, 1);
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip, d, o.anim || 'peck'), { pivot: [o.x, o.y] });
  }
  function cow(name, o = {}) {
    const w = '#fbf7ec', bl = '#3a3430';
    piece(o.part || 'fb-pieces', name, wrap(o.x, o.y, o.s || 1, o.flip,
      [[-20], [-10], [8], [18]].map(([lx]) => pc([[lx, -22], [lx + 6, -22], [lx + 6, 0], [lx, 0]], w, null, flat) + pc([[lx, -4], [lx + 6, -4], [lx + 6, 0], [lx, 0]], bl, null, flat)).join('') +
      line([[-26, -36], [-31, -22]], '#d9d2c6', 2.4) +
      ell(0, -34, 27, 14, w, '#a9a39a') + ell(-8, -37, 8, 5.4, bl, null, flat) + ell(12, -29, 5.4, 4.2, bl, null, flat) +
      ell(22, -52, 5, 2.6, w, null, flat) + ell(42, -52, 5, 2.6, w, null, flat) +
      fp(straight([[27, -56], [25, -63], [30, -57]]), '#e8d9b0') + fp(straight([[37, -56], [39, -63], [34, -57]]), '#e8d9b0') +
      disc(32, -46, 11, w, '#a9a39a') + ell(33, -38, 8, 5.2, '#f4b6b0', null, flat) +
      `<circle cx="30.5" cy="-38" r="1.1" fill="#b86e66"/><circle cx="35.5" cy="-38" r="1.1" fill="#b86e66"/>` + eyeDot(28, -48, 1.5) + eyeDot(36, -48, 1.5), o.anim || 'nodc'), { pivot: [o.x, o.y] });
  }
  // a teddy bear head, peeking out
  const teddy = (x, y, s = 1) => `<g transform="${tf(x, y, s)}">` + disc(-6, -6, 3.6, '#b0773f', null, flat) + disc(6, -6, 3.6, '#b0773f', null, flat) +
    disc(0, 0, 8, '#b0773f', '#7d5128') + ell(0, 3, 3.6, 2.6, C.muzzle, null, flat) + eyeDot(-3, -1.5, 1.1) + eyeDot(3, -1.5, 1.1) + `<circle cx="0" cy="2" r="1.2" fill="${C.dark}"/></g>`;

  return {
    uid, R, C, parts, names, pivots, out, felt, fp, soft, straight, f1, shade, cls, piece, tf,
    inset, stitchD, pc, disc, ell, flat, limb, line,
    board, land, sun, moon, star, cloud, tuft, tree, pine, flower, fall,
    faceLocal, face, person, dog, hen, chick, duck, frog, snail, robin, cow, teddy, eyeDot
  };
}

// ---- per piece: on which stations it is on the board, and its pose there ---------
function plan(stations, pieces, start, at0) {
  const on = {}, pose = {};
  pieces.forEach(p => { on[p] = []; pose[p] = []; });
  const cur = new Set(start);
  let at = Object.assign({}, at0 || {});
  for (let s = -1; s < stations.length; s++) {
    const st = stations[s];
    if (st) {
      (st.on || []).forEach(p => cur.add(p));
      (st.off || []).forEach(p => cur.delete(p));
      at = Object.assign({}, at, st.at || {});
    }
    pieces.forEach(p => { if (cur.has(p)) on[p].push(s); pose[p][s + 1] = at[p] || null; });
  }
  return { on, pose };
}

// keyframes for `play` (this station only) and for the gentle decor loops
const PLAYS = {
  wiggle: ['0.9s', '0%,100%{transform:rotate(-12deg)}50%{transform:rotate(12deg)}'],
  jump: ['1.1s', '0%,60%,100%{transform:none}30%{transform:translateY(-16px)}'],
  pat: ['0.5s', '0%,100%{transform:none}50%{transform:translateY(3px)}'],
  hop: ['1.2s', '0%,55%,100%{transform:none}75%{transform:translateY(-10px)}'],
  nod: ['1.6s', '0%,100%{transform:rotate(-5deg)}50%{transform:rotate(5deg)}']
};

const REG = {};   // uid -> { qs: [questions] }
let seq = 0;

window.buildFeltScene = function (id) {
  const S = window.QSCENES[id];
  const uid = 'qs' + (++seq);
  const k = kit(uid, S.seed || 11);
  S.draw(k);
  const ST = S.stations;
  const pieces = k.names.slice();
  // on the board from the start: pieces whose first event is not a press-on
  const first = {};
  ST.forEach(s => {
    (s.off || []).forEach(p => { if (!first[p]) first[p] = 'off'; });
    (s.on || []).forEach(p => { if (!first[p]) first[p] = 'on'; });
  });
  const start = S.start || pieces.filter(p => first[p] !== 'on');
  REG[uid] = { qs: ST.map(s => s.q) };

  // the red felt arrow (tip at +12 px along its angle)
  const { fp, soft, straight: sl, f1: r1, out } = k;
  out('fb-pieces', `<g class="${uid}-arrow"><g class="${uid}-in-arrow">${fp(sl([[-22, -4], [0, -4], [0, -10], [12, 0], [0, 10], [0, 4], [-22, 4]]), RED)}</g></g>`);
  // where the arrow sits per station
  const arrows = ST.map(st => {
    if (st.arrow) return st.arrow;
    if (!st.to) return null;
    const [tx, ty, a] = st.to, r = a * Math.PI / 180;
    return [tx - Math.cos(r) * ARROW_TIP, ty - Math.sin(r) * ARROW_TIP, a];
  });
  // the red question tag, as wide as the longest question of this scene
  const longest = Math.max(TAG_START.length, ...ST.map(s => s.q.length));
  const tw = Math.min(380, Math.max(TAG_MIN, longest * TAG_CHAR + 30));
  out('fb-face', `<g class="${uid}-tag"><path d="${soft([[200 - tw / 2, 12], [200 + tw / 2 - 4, 10], [200 + tw / 2, 36], [200 - tw / 2 - 2, 38]])}" fill="${C.tag}"/>` +
    `<text data-felt-q="1" x="200" y="30" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="600" font-size="16" fill="${C.tagText}">${esc(TAG_START)}</text></g>`);

  // the answer words: one white felt card at the BOTTOM of the picture, on the
  // top layer (over every piece), so it is always clear; the arrow still
  // points at the answer in the scene
  ST.forEach((st, i) => {
    const w = String(st.ans).length * ANS_CHAR_TOP + 28, h = 30, cx = 200, cy = ANS_TOP_Y;
    out('fb-face', `<g class="${uid}-ans ${uid}-ans${i}"><path d="${soft([[cx - w / 2, cy - h / 2], [cx + w / 2, cy - h / 2 - 1], [cx + w / 2 + 1, cy + h / 2], [cx - w / 2, cy + h / 2 + 1]])}" fill="${C.word}" stroke="${C.tag}" stroke-width="2"/>` +
      `<text x="${r1(cx)}" y="${r1(cy + 6.5)}" text-anchor="middle" font-family="Fredoka, Nunito, sans-serif" font-weight="700" font-size="19" fill="${C.wordText}">${esc(st.ans)}</text></g>`);
  });
  // ---- CSS: each piece's look per station (data-st="-1" = the empty board) ----
  const { on, pose } = plan(ST, pieces, start, S.at0);
  let css = '';
  pieces.forEach(p => {
    const [px, py] = k.pivots[p] || [200, 150];
    css += `.${uid}-${p}{transform-box:view-box;transform-origin:${r1(px)}px ${r1(py)}px;opacity:0;transform:translate(0,-6px) scale(1.06);transition:opacity ${PRESS_T}s ease, transform ${PRESS_T}s cubic-bezier(.3,1.6,.5,1)}` +
      `.${uid}-in-${p}{transform-box:view-box;transform-origin:${r1(px)}px ${r1(py)}px;transition:transform ${MOVE_T}s cubic-bezier(.45,0,.3,1)}`;
    const sel = on[p].map(s => `svg[data-st="${s}"] .${uid}-${p}`).join(',');
    if (sel) css += `${sel}{opacity:1;transform:none}`;
    pose[p].forEach((ps, i) => {
      if (!ps) return;
      const [x = 0, y = 0, rot = 0, sc = 1] = ps;
      if (x || y || rot || sc !== 1) css += `svg[data-st="${i - 1}"] .${uid}-in-${p}{transform:translate(${x}px,${y}px) rotate(${rot}deg) scale(${sc})}`;
    });
  });
  ST.forEach((s, i) => {
    for (const p in (s.play || {})) {
      const kind = s.play[p];
      if (PLAYS[kind]) css += `svg[data-st="${i}"] .${uid}-in-${p}{animation:${uid}-pl-${kind} ${PLAYS[kind][0]} ease-in-out infinite}`;
    }
  });
  for (const kind in PLAYS) css += `@keyframes ${uid}-pl-${kind}{${PLAYS[kind][1]}}`;
  css += `.${uid}-arrow{opacity:0;transition:opacity ${PRESS_T}s ease}` +
    `.${uid}-in-arrow{transform:translate(200px,150px);transition:transform ${MOVE_T}s cubic-bezier(.45,0,.3,1)}`;
  // the answer word only fades in: scaling it (with an overshoot) re-drew the
  // text at the start and the end of the move, so it blinked twice on phones
  // shown / hidden in one step (no fade), at the moment the question changes:
  // a fading text is re-drawn at the start and the end of the fade (a blink)
  css += `.${uid}-ans{opacity:0;transition:opacity 0s linear ${TEXT_AT}s}`;
  ST.forEach((s, i) => { css += `svg[data-st="${i}"] .${uid}-ans${i}{opacity:1}`; });
  arrows.forEach((ar, i) => {
    if (!ar) return;
    const [x, y, a] = ar;
    css += `svg[data-st="${i}"] .${uid}-arrow{opacity:1}svg[data-st="${i}"] .${uid}-in-arrow{transform:translate(${r1(x)}px,${r1(y)}px) rotate(${a}deg)}`;
  });
  // gentle loops on decor and characters (classes set by the builders / scenes)
  css += `
    .${uid}-sway,.${uid}-blow,.${uid}-dhop,.${uid}-roll,.${uid}-bob,.${uid}-peck,.${uid}-creep,.${uid}-nodc,.${uid}-flick,.${uid}-twinkle{transform-box:fill-box;transform-origin:50% 50%}
    .${uid}-sway{animation:${uid}-sw 3.2s ease-in-out infinite}
    @keyframes ${uid}-sw{0%,100%{transform:rotate(-5deg)}50%{transform:rotate(6deg) translate(2px,-3px)}}
    .${uid}-blow{animation:${uid}-bl 2.4s ease-in-out infinite}
    @keyframes ${uid}-bl{0%,100%{transform:translateX(0)}50%{transform:translateX(8px)}}
    .${uid}-dhop{transform-origin:50% 100%;animation:${uid}-hp 1.4s ease-in-out infinite}
    @keyframes ${uid}-hp{0%,60%,100%{transform:none}75%{transform:translateY(-7px) rotate(-4deg)}}
    .${uid}-roll{animation:${uid}-rl 2.8s ease-in-out infinite}
    @keyframes ${uid}-rl{0%,100%{transform:translateX(0) rotate(0)}50%{transform:translateX(14px) rotate(160deg)}}
    .${uid}-bob{animation:${uid}-bo 2.6s ease-in-out infinite}
    @keyframes ${uid}-bo{0%,100%{transform:translateY(0) rotate(-2deg)}50%{transform:translateY(2px) rotate(2deg)}}
    .${uid}-peck{transform-origin:50% 100%;animation:${uid}-pk 2.2s ease-in-out infinite}
    @keyframes ${uid}-pk{0%,70%,100%{transform:none}80%{transform:rotate(10deg)}90%{transform:rotate(4deg)}}
    .${uid}-creep{animation:${uid}-cr 4s ease-in-out infinite}
    @keyframes ${uid}-cr{0%,100%{transform:translateX(0)}50%{transform:translateX(4px)}}
    .${uid}-nodc{transform-origin:50% 100%;animation:${uid}-nc 3.4s ease-in-out infinite}
    @keyframes ${uid}-nc{0%,100%{transform:none}50%{transform:rotate(1.5deg)}}
    .${uid}-flick{transform-origin:50% 100%;animation:${uid}-fl .5s ease-in-out infinite alternate}
    @keyframes ${uid}-fl{0%{transform:scale(1,1)}100%{transform:scale(.8,1.2)}}
    .${uid}-twinkle{animation:${uid}-tw 1.8s ease-in-out infinite}
    @keyframes ${uid}-tw{0%,100%{opacity:1}50%{opacity:.55}}
    .${uid}-rain{animation:${uid}-rn .7s linear infinite}
    @keyframes ${uid}-rn{0%{transform:translateY(0)}100%{transform:translateY(24px)}}
    .${uid}-snow{animation:${uid}-sn 4s linear infinite}
    @keyframes ${uid}-sn{0%{transform:translateY(0)}100%{transform:translateY(30px)}}
    /* the question tag no longer lifts and tilts on a tap: moving the text
       (rotated) re-drew it at the start and the end of the move, so the
       question blinked twice on phones; its words just change in place */
    @media (prefers-reduced-motion: reduce){svg *{animation:none!important;transition-duration:.01s!important}}`;

  const ORDER = ['fb-board', 'fb-far', 'fb-mid', 'fb-near', 'fb-pieces', 'fb-face'];
  const filt = p => p === 'fb-face' ? '' : ` filter="url(#${uid}-${p === 'fb-board' ? 'board' : 'felt'})"`;
  const body = ORDER.map(p => `<g data-part="${p}"${filt(p)}>${k.parts[p] || ''}</g>`).join('');
  return `<svg data-felt="${uid}" data-st="-1" viewBox="0 0 400 300" data-fit="0 0 400 300" data-hit="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <style>${css}</style>
    <defs>
      <!-- felt: ragged fibre edge, fibre speckle, a little thickness -->
      <filter id="${uid}-felt" x="-4%" y="-4%" width="108%" height="108%">
        <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" seed="4" result="n"/>
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${FUZZ}" xChannelSelector="R" yChannelSelector="G" result="d"/>
        <feTurbulence type="fractalNoise" baseFrequency="1.9" numOctaves="2" seed="9" result="f"/>
        <feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1.1 0.62" result="fa"/>
        <feComposite in="fa" in2="d" operator="in" result="fd"/>
        <feColorMatrix in="f" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 1.2 -0.78" result="la"/>
        <feComposite in="la" in2="d" operator="in" result="ld"/>
        <feMerge result="t"><feMergeNode in="d"/><feMergeNode in="fd"/><feMergeNode in="ld"/></feMerge>
        <feDropShadow in="t" dx="0.8" dy="1.6" stdDeviation="1.3" flood-color="#1d2a1a" flood-opacity="${SHADOW}"/>
      </filter>
      <filter id="${uid}-board" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency="1.7" numOctaves="2" seed="2" result="f"/>
        <feColorMatrix in="f" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -1 0.6" result="fa"/>
        <feComposite in="fa" in2="SourceGraphic" operator="in" result="fd"/>
        <feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="fd"/></feMerge>
      </filter>
    </defs>
    ${body}
  </svg>`;
};

// ---- state: one station per tap, per picture (uid), written onto every layer copy
const STATE = {}, textTimer = {};
function mine(svgs, host) {
  const inHost = svgs.filter(s => !host || host.contains(s));
  const uid = inHost[0] ? inHost[0].getAttribute('data-felt') : null;
  return { uid, list: inHost.filter(s => s.getAttribute('data-felt') === uid) };
}
function show(list, uid, k) {
  list.forEach(s => { s.setAttribute('data-st', String(k)); s.classList.add(uid + '-peel'); });
  setTimeout(() => list.forEach(s => s.classList.remove(uid + '-peel')), PRESS_T * 1000);
  clearTimeout(textTimer[uid]);
  textTimer[uid] = setTimeout(() => {
    const q = k < 0 || !REG[uid] ? TAG_START : REG[uid].qs[k];
    list.forEach(s => s.querySelectorAll('[data-felt-q]').forEach(t => { t.textContent = q; }));
  }, k < 0 ? 0 : TEXT_AT * 1000);
}
K.tapPage('data-felt', {
  mount(svgs, host) {
    const m = mine(svgs, host);
    if (!m.uid) return;
    STATE[m.uid] = -1;
    show(m.list, m.uid, -1);
  },
  tap(svgs, host) {
    const m = mine(svgs, host);
    if (!m.uid || !REG[m.uid]) return;
    const cur = STATE[m.uid] === undefined ? -1 : STATE[m.uid];
    STATE[m.uid] = cur + 1 >= REG[m.uid].qs.length ? -1 : cur + 1;
    show(m.list, m.uid, STATE[m.uid]);
  }
});
})();
