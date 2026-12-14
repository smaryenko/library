// THE LITTLE DETECTIVE: every object that can lie on the table, drawn in
// code in shaded realistic vector (gradients for form, a highlight, light
// from the top left, seen from straight above), and the ten object sets
// (one per place). The engine (detective.js) scatters them, the lens and
// the clue rules are there.
// Item: r = footprint ellipse [rx, ry] (overlap and cover tests), h = height
// for the contact shadow, turn = max rotation (deg), d(u, R) = the drawing
// round (0, 0), long axis along x. Optional feature: [x0, x1] part of the
// length (-1..1) that must stay almost uncovered (featureMax), e.g. the
// steam engine printed on the ticket.
(function () {
'use strict';
const DK = window.DRAWKIT;

const TICKET_INK = '#97503f';            // faded brick red: the print reads as a train up close, not from afar

// ---- svg helpers ------------------------------------------------------------------
const f = v => Math.round(v * 10) / 10;
const stops = s => s.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('');
const lin = (id, s, x2 = 0, y2 = 1) => `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops(s)}</linearGradient>`;
const rad = (id, s, cx = 0.38, cy = 0.34, r = 0.72) => `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops(s)}</radialGradient>`;
const P = pts => 'M' + pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
const ell = (cx, cy, rx, ry, fill, extra = '') => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${f(rx)}" ry="${f(ry)}" fill="${fill}" ${extra}/>`;
const rect = (x, y, w, h, r, fill, extra = '') => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" rx="${f(r)}" fill="${fill}" ${extra}/>`;
const circ = (cx, cy, r, fill, extra = '') => `<circle cx="${f(cx)}" cy="${f(cy)}" r="${f(r)}" fill="${fill}" ${extra}/>`;

// shaded colour on demand: tone(u, '#hex') = a lit ball (radial), 'l' = a lit
// flat / box face (linear, top-left light). Gradients are collected per
// scene u and written out by dynDefs(u) after the scene is drawn.
const DYN = {};
const mix = (hex, to, k) => {
  const a = parseInt(hex.slice(1), 16), b = parseInt(to.slice(1), 16);
  const ch = s => Math.round(((a >> s) & 255) * (1 - k) + ((b >> s) & 255) * k);
  return '#' + ((1 << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0)).toString(16).slice(1);
};
function tone(u, hex, kind = 'r') {
  const id = `${u}-${kind}${hex.slice(1)}`;
  (DYN[u] = DYN[u] || {})[id] = [hex, kind];
  return `url(#${id})`;
}
function dynDefs(u) {
  const out = Object.entries(DYN[u] || {}).map(([id, [hex, kind]]) => kind === 'l'
    ? lin(id, [[0, mix(hex, '#ffffff', 0.28)], [0.45, hex], [1, mix(hex, '#000000', 0.38)]], 1, 1)
    : rad(id, [[0, mix(hex, '#ffffff', 0.55)], [0.35, mix(hex, '#ffffff', 0.08)], [0.8, mix(hex, '#000000', 0.25)], [1, mix(hex, '#000000', 0.5)]]));
  delete DYN[u];
  return out.join('');
}


function defs(u) {
  return [
    rad(`${u}-sh`, [[0, '#1a0c02', 0.42], [0.65, '#1a0c02', 0.22], [1, '#1a0c02', 0]], 0.5, 0.5, 0.5),
    lin(`${u}-wood`, [[0, '#ecc48c'], [0.3, '#cf9a5f'], [0.7, '#a46c3a'], [1, '#6e4220']]),
    lin(`${u}-woodD`, [[0, '#9a6640'], [0.4, '#74452a'], [1, '#3e2210']]),
    rad(`${u}-woodIn`, [[0, '#b07a44'], [0.7, '#d6a56c'], [1, '#e9c18c']], 0.62, 0.64, 0.7),
    lin(`${u}-steel`, [[0, '#f6f8fa'], [0.22, '#ccd2d8'], [0.55, '#8b95a0'], [0.78, '#d9dee3'], [1, '#68727d']]),
    rad(`${u}-steelR`, [[0, '#ffffff'], [0.3, '#d6dce2'], [0.75, '#959fa9'], [1, '#666f78']]),
    lin(`${u}-steelIn`, [[0, '#7c8690'], [0.6, '#b9c1c8'], [1, '#eef1f4']]),
    rad(`${u}-crust`, [[0, '#f5cd84'], [0.45, '#da9b47'], [0.85, '#a8632a'], [1, '#7a4218']]),
    lin(`${u}-crustL`, [[0, '#f3c77e'], [0.38, '#d79641'], [0.75, '#b06c2c'], [1, '#80461a']]),
    rad(`${u}-cookie`, [[0, '#f2cf8c'], [0.6, '#dca559'], [1, '#a66f30']]),
    rad(`${u}-cer`, [[0, '#ffffff'], [0.5, '#f4f1eb'], [0.85, '#dbd5cb'], [1, '#b7afa3']]),
    rad(`${u}-coffee`, [[0, '#7a4c2a'], [0.75, '#3c2210'], [1, '#26150a']], 0.6, 0.62, 0.6),
    rad(`${u}-glass`, [[0, '#ffffff', 0.5], [0.5, '#d8ebef', 0.22], [0.9, '#9dbac2', 0.45], [1, '#5f7f88', 0.65]]),
    rad(`${u}-brass`, [[0, '#fff3bd'], [0.35, '#e1b552'], [0.75, '#ad7f2a'], [1, '#6a4912']]),
    lin(`${u}-brassL`, [[0, '#fde9a4'], [0.35, '#d9a940'], [0.7, '#9b6d1f'], [1, '#5c3f10']]),
    rad(`${u}-red`, [[0, '#ff9b8f'], [0.3, '#e2342c'], [0.8, '#a3121a'], [1, '#62080d']]),
    lin(`${u}-paper`, [[0, '#fffdf7'], [1, '#ece3d0']]),
    lin(`${u}-ticket`, [[0, '#f8f2e2'], [1, '#e6dcc6']]),   // the same cream as the recipe cards and receipts
    lin(`${u}-kraft`, [[0, '#d7ae74'], [1, '#b18249']]),
    rad(`${u}-egg`, [[0, '#fffbf2'], [0.55, '#f2e1c5'], [1, '#d2b68c']]),
    lin(`${u}-butter`, [[0, '#fff4b0'], [1, '#eccb5c']]),
    lin(`${u}-burlap`, [[0, '#dcc69e'], [0.6, '#c3a87a'], [1, '#9c8159']]),
    rad(`${u}-lemon`, [[0, '#fff7a8'], [0.45, '#f6d832'], [0.9, '#d6a50e'], [1, '#a07806']]),
    lin(`${u}-leaf`, [[0, '#7da444'], [1, '#2e561a']]),
    rad(`${u}-frost`, [[0, '#ffeaf1'], [0.5, '#f5a9c1'], [1, '#c9607f']]),
    rad(`${u}-choc`, [[0, '#7c4b2a'], [1, '#341b0b']]),
    lin(`${u}-glove`, [[0, '#d24a40'], [1, '#7a1d17']]),
    lin(`${u}-cinn`, [[0, '#c27a42'], [0.5, '#93522a'], [1, '#5e3014']]),
    lin(`${u}-linen`, [[0, '#f7f1e4'], [1, '#e2d8c2']]),
    rad(`${u}-honey`, [[0, '#ffd77a', 0.95], [0.7, '#e09a1a', 0.9], [1, '#a5600a', 0.9]]),
    `<pattern id="${u}-check" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#fbf4ea"/><rect width="7" height="14" fill="#d44a3c" opacity=".55"/><rect width="14" height="7" fill="#d44a3c" opacity=".55"/></pattern>`,
    rad(`${u}-vig`, [[0, '#fff1d6', 0.16], [0.55, '#000', 0], [1, '#140800', 0.5]], 0.45, 0.4, 0.78),
    // a faint glint only: a stronger white veil read as blur over the photos
    rad(`${u}-lensSheen`, [[0, '#ffffff', 0.08], [0.4, '#ffffff', 0], [0.9, '#000', 0], [1, '#0a1418', 0.12]], 0.36, 0.3, 0.75),
    lin(`${u}-rim`, [[0, '#fff0b0'], [0.25, '#e1b347'], [0.55, '#8f6418'], [0.8, '#d8aa45'], [1, '#5a3c0c']], 1, 1),
    lin(`${u}-handle`, [[0, '#7a4424'], [0.35, '#5a2e14'], [0.7, '#3a1a08'], [1, '#22100a']], 1, 0)
  ].join('');
}

// ---- the objects (the bakery set first) ---------------------------------------
const ITEMS = {
  croissant: { r: [70, 40], h: 0.9, turn: 60, d(u) {
    let s = '';
    for (const k of [-2, 2, -1, 1, 0]) {
      const a = k * 0.42, x = k * 25, y = -k * k * 4.5 + 6, rx = 24 - Math.abs(k) * 4.5, ry = 27 - Math.abs(k) * 5;
      s += `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(a * 57.3)})">${ell(0, 0, rx, ry, `url(#${u}-crust)`)}
        <path d="M${f(-rx * 0.6)} ${f(-ry * 0.55)}Q0 ${f(-ry * 0.95)} ${f(rx * 0.6)} ${f(-ry * 0.55)}" stroke="rgba(255,236,190,.55)" stroke-width="3" fill="none" stroke-linecap="round"/>
        <path d="M${f(-rx * 0.85)} ${f(ry * 0.5)}Q0 ${f(ry * 1.05)} ${f(rx * 0.85)} ${f(ry * 0.5)}" stroke="rgba(90,40,10,.35)" stroke-width="2" fill="none"/></g>`;
    }
    return s;
  } },
  baguette: { r: [120, 20], h: 0.8, turn: 60, d(u, R) {
    let s = rect(-120, -19, 240, 38, 19, `url(#${u}-crustL)`);
    for (let i = -2; i <= 2; i++) {
      const x = i * 42;
      s += `<g transform="translate(${x} 0) rotate(-28)">${ell(0, 0, 20, 5.5, '#f1d398', `stroke="rgba(110,55,15,.45)" stroke-width="1.5"`)}${ell(-2, -1.5, 13, 2, 'rgba(255,248,225,.6)')}</g>`;
    }
    for (let i = 0; i < 14; i++) s += circ(-110 + R() * 220, -14 + R() * 26, 1 + R() * 1.6, 'rgba(255,255,255,.45)');
    return s + `<path d="M-110 -11H110" stroke="rgba(255,240,200,.35)" stroke-width="3" stroke-linecap="round"/>`;
  } },
  boule: { r: [62, 62], h: 1, turn: 25, d(u, R) {
    let s = circ(0, 0, 60, `url(#${u}-crust)`);
    for (const a of [-40, 50]) s += `<g transform="rotate(${a})">${ell(0, 0, 44, 6, '#f0d49c', `stroke="rgba(110,55,15,.5)" stroke-width="1.6"`)}</g>`;
    for (let i = 0; i < 40; i++) { const r = Math.sqrt(R()) * 42, a = R() * 6.28; s += circ(Math.cos(a) * r, Math.sin(a) * r, 0.8 + R() * 2, `rgba(255,255,255,${f(0.25 + R() * 0.4)})`); }
    return s + ell(-20, -24, 22, 12, 'rgba(255,240,205,.25)', 'transform="rotate(-30)"');
  } },
  roll: { r: [38, 30], h: 0.8, turn: 40, d(u) {
    return ell(0, 0, 37, 29, `url(#${u}-crust)`) +
      `<path d="M-22 6Q0 -14 24 2" stroke="#f1d398" stroke-width="7" fill="none" stroke-linecap="round"/>` +
      `<path d="M-22 6Q0 -14 24 2" stroke="rgba(110,55,15,.35)" stroke-width="1.4" fill="none" transform="translate(0 4)"/>` +
      ell(-13, -13, 12, 6, 'rgba(255,255,255,.35)');
  } },
  rollingPin: { r: [130, 17], h: 0.9, turn: 60, d(u) {
    let s = rect(-130, -8, 40, 16, 8, `url(#${u}-woodD)`) + rect(90, -8, 40, 16, 8, `url(#${u}-woodD)`);
    s += rect(-94, -11, 6, 22, 2, `url(#${u}-wood)`) + rect(88, -11, 6, 22, 2, `url(#${u}-wood)`);
    s += rect(-88, -16, 176, 32, 7, `url(#${u}-wood)`);
    for (let i = 0; i < 4; i++) s += `<path d="M-80 ${-8 + i * 5}Q0 ${-11 + i * 5} 80 ${-7 + i * 5}" stroke="rgba(110,60,25,.18)" stroke-width="1" fill="none"/>`;
    return s + `<path d="M-84 -9H84" stroke="rgba(255,240,210,.5)" stroke-width="2.5" stroke-linecap="round"/>`;
  } },
  whisk: { r: [120, 26], h: 0.7, turn: 60, d(u) {
    let s = rect(-125, -7, 80, 14, 7, `url(#${u}-steel)`) + rect(-50, -9, 14, 18, 3, `url(#${u}-steelR)`);
    for (const ry of [6, 12, 18, 24]) {
      s += ell(32, 0, 82, ry, 'none', `stroke="#7d8790" stroke-width="2.4"`);
      s += `<path d="M-40 ${-ry * 0.2}Q30 ${-ry - 1} 110 ${-ry * 0.15}" stroke="rgba(255,255,255,.8)" stroke-width="1" fill="none"/>`;
    }
    return s + `<path d="M-118 -3H-52" stroke="rgba(255,255,255,.8)" stroke-width="2" stroke-linecap="round"/>`;
  } },
  woodSpoon: { r: [100, 22], h: 0.5, turn: 60, d(u) {
    return rect(-105, -6, 125, 12, 6, `url(#${u}-wood)`) + ell(58, 0, 42, 25, `url(#${u}-wood)`) +
      ell(58, 1, 33, 18, `url(#${u}-woodIn)`) + ell(45, -9, 14, 4, 'rgba(255,240,210,.4)') +
      `<path d="M-98 -3H15" stroke="rgba(255,236,200,.45)" stroke-width="2" stroke-linecap="round"/>`;
  } },
  teaspoon: { r: [62, 13], h: 0.4, turn: 60, d(u) {
    return `<path d="M-62 -4Q-20 -3 22 -2L22 2Q-20 3 -62 4Q-68 0 -62 -4Z" fill="url(#${u}-steel)"/>` +
      ell(40, 0, 22, 14, `url(#${u}-steelR)`) + ell(42, 1, 15, 9, `url(#${u}-steelIn)`) + ell(34, -6, 7, 2.5, '#fff', 'opacity=".9"');
  } },
  butterKnife: { r: [92, 12], h: 0.4, turn: 60, d(u) {
    return rect(-92, -8, 70, 16, 8, '#f1ead8', `stroke="rgba(0,0,0,.15)"`) + circ(-70, 0, 2.2, '#9aa4ae') + circ(-42, 0, 2.2, '#9aa4ae') +
      `<path d="M-24 -6H70Q92 -6 92 2Q86 8 70 7H-24Z" fill="url(#${u}-steel)"/>` + `<path d="M-20 -3H70" stroke="#fff" stroke-width="1.5" opacity=".8"/>`;
  } },
  egg: { r: [29, 22], h: 0.8, turn: 50, d(u) {
    return `<path d="M-29 0C-29 -16 -10 -22 4 -22C20 -22 29 -12 29 0C29 12 20 22 4 22C-10 22 -29 16 -29 0Z" fill="url(#${u}-egg)"/>` + ell(-6, -10, 10, 5, 'rgba(255,255,255,.7)');
  } },
  eggShell: { r: [27, 23], h: 0.5, turn: 90, d(u, R) {
    const pts = []; for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, r = 17 + (i % 2 ? 3 : -1) + R() * 2; pts.push([Math.cos(a) * r * 1.1, Math.sin(a) * r]); }
    return ell(0, 0, 27, 23, `url(#${u}-egg)`) + `<path d="${P(pts)}" fill="#d9c09a"/>` +
      `<path d="${P(pts.map(p => [p[0] * 0.86 + 2, p[1] * 0.86 + 2]))}" fill="#f6ead4"/>`;
  } },
  flourSack: { r: [72, 82], h: 1.1, turn: 30, d(u, R) {
    const body = 'M-62 -40C-66 -70 -30 -66 -18 -78L18 -78C30 -66 66 -70 62 -40L66 64C66 80 50 84 0 84C-50 84 -66 80 -66 64Z';
    let s = `<path d="M-30 70C-10 98 50 104 92 86C80 70 40 64 -30 70Z" fill="#fbfaf6" opacity=".92"/>`;
    s += `<path d="${body}" fill="url(#${u}-burlap)"/>`;
    for (let y = -60; y < 82; y += 7) s += `<path d="M-62 ${y}H62" stroke="rgba(90,62,30,.13)" stroke-width="1"/>`;
    for (let x = -60; x < 62; x += 7) s += `<path d="M${x} -64V82" stroke="rgba(90,62,30,.1)" stroke-width="1"/>`;
    s += `<path d="M-24 -66Q0 -58 24 -66" stroke="#7a5a2e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M24 -66q14 -6 22 4M24 -66q8 10 20 12" stroke="#7a5a2e" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    // a printed wheat ear (no lettering)
    s += `<path d="M0 50V-12" stroke="#7b4b23" stroke-width="2.5"/>`;
    for (let i = 0; i < 5; i++) s += `<g transform="translate(0 ${-6 + i * 11})">${ell(-7, 0, 8, 3.6, '#8a5626', 'transform="rotate(-35 -7 0)"')}${ell(7, 0, 8, 3.6, '#8a5626', 'transform="rotate(35 7 0)"')}</g>`;
    return s + `<path d="${body}" fill="url(#${u}-sh)" opacity=".25" transform="translate(10 12) scale(.8)"/>` + ell(-30, -30, 16, 30, 'rgba(255,245,220,.18)');
  } },
  sugarJar: { r: [52, 52], h: 1.4, turn: 0, d(u, R) {
    let s = circ(0, 0, 50, `url(#${u}-glass)`) + circ(0, 0, 41, '#f8f6f0');
    for (let i = 0; i < 70; i++) { const r = Math.sqrt(R()) * 39, a = R() * 6.28; s += circ(Math.cos(a) * r, Math.sin(a) * r, 0.9, R() < 0.5 ? 'rgba(150,140,120,.35)' : '#fff'); }
    s += circ(0, 0, 41, `url(#${u}-sh)`, 'opacity=".18"');
    return s + circ(0, 0, 47, 'none', `stroke="rgba(255,255,255,.75)" stroke-width="3"`) +
      `<path d="M-38 -18A42 42 0 0 1 -12 -42" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".85"/>`;
  } },
  cup: { r: [64, 60], h: 1.3, turn: 30, d(u) {
    return circ(0, 0, 60, `url(#${u}-cer)`) + circ(0, 0, 46, 'none', 'stroke="rgba(0,0,0,.08)" stroke-width="2"') +
      rect(34, -10, 30, 20, 10, `url(#${u}-cer)`, 'stroke="rgba(0,0,0,.12)"') + rect(42, -4, 14, 8, 4, 'rgba(120,100,80,.35)') +
      circ(0, 0, 40, `url(#${u}-cer)`, 'stroke="rgba(0,0,0,.1)"') + circ(0, 0, 33, `url(#${u}-coffee)`) +
      circ(3, 3, 26, 'none', 'stroke="rgba(214,164,104,.55)" stroke-width="3"') + ell(-12, -14, 9, 4, 'rgba(255,255,255,.5)', 'transform="rotate(-35 -12 -14)"');
  } },
  butterDish: { r: [62, 42], h: 0.8, turn: 50, d(u) {
    return rect(-62, -42, 124, 84, 14, `url(#${u}-cer)`) + rect(-52, -32, 104, 64, 10, 'none', 'stroke="rgba(0,0,0,.07)" stroke-width="2"') +
      rect(-36, -20, 72, 40, 4, `url(#${u}-butter)`) + rect(-36, 14, 72, 6, 2, 'rgba(180,140,40,.35)') +
      `<path d="M-20 -6q10 -8 20 0t20 0" stroke="rgba(200,160,50,.6)" stroke-width="3" fill="none"/>` + rect(-34, -18, 40, 4, 2, 'rgba(255,255,255,.55)');
  } },
  cookie: { r: [31, 31], h: 0.4, turn: 90, d(u, R) {
    let s = `<path d="${P(Array.from({ length: 18 }, (_, i) => { const a = i / 18 * 6.283, r = 30 + (R() - 0.5) * 3; return [Math.cos(a) * r, Math.sin(a) * r]; }))}" fill="url(#${u}-cookie)"/>`;
    for (let i = 0; i < 7; i++) { const a = R() * 6.28, r = R() * 21; s += ell(Math.cos(a) * r, Math.sin(a) * r, 4 + R() * 2, 3 + R() * 2, `url(#${u}-choc)`, `transform="rotate(${f(R() * 90)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)})"`); }
    return s + `<path d="M-14 4l8 -4l6 6M8 -12l6 4" stroke="rgba(120,70,20,.4)" stroke-width="1.2" fill="none"/>`;
  } },
  cupcake: { r: [42, 42], h: 1.3, turn: 20, d(u) {
    let s = circ(0, 0, 41, '#e0d6f2');
    for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283; s += `<path d="M${f(Math.cos(a) * 30)} ${f(Math.sin(a) * 30)}L${f(Math.cos(a) * 41)} ${f(Math.sin(a) * 41)}" stroke="rgba(110,90,150,.35)" stroke-width="2"/>`; }
    for (const r of [33, 25, 17, 9]) s += circ(r * 0.08, r * 0.06, r, `url(#${u}-frost)`, 'stroke="rgba(150,50,80,.25)" stroke-width="1.5"');
    s += circ(2, 0, 8, `url(#${u}-red)`) + `<path d="M3 -6q4 -10 12 -12" stroke="#5a3a18" stroke-width="2" fill="none"/>`;
    for (const [x, y, c] of [[-20, 8, '#5bb3e0'], [14, -18, '#f2d03a'], [18, 14, '#7ac25a'], [-12, -20, '#fff'], [-24, -6, '#f2d03a']]) s += rect(x, y, 6, 2.4, 1.2, c, `transform="rotate(${x * 3} ${x} ${y})"`);
    return s;
  } },
  cherries: { r: [32, 28], h: 0.7, turn: 90, d(u) {
    return `<path d="M-12 8Q-10 -14 6 -24M12 10Q12 -10 6 -24" stroke="#5a3a18" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
      ell(14, -26, 10, 5, `url(#${u}-leaf)`, 'transform="rotate(-20 14 -26)"') +
      circ(-12, 10, 13, `url(#${u}-red)`) + circ(12, 12, 13, `url(#${u}-red)`) + circ(-16, 5, 3.5, 'rgba(255,255,255,.75)') + circ(8, 7, 3.5, 'rgba(255,255,255,.75)');
  } },
  pipingBag: { r: [80, 28], h: 0.7, turn: 60, d(u) {
    return `<path d="M-80 -26Q-90 0 -80 26L56 6L56 -6Z" fill="rgba(250,250,250,.82)" stroke="rgba(0,0,0,.18)" stroke-width="1.5"/>` +
      `<path d="M-50 -16L52 -4L52 4L-50 16Q-58 0 -50 -16Z" fill="#f6dfe6"/>` + `<path d="M-74 -18Q0 -12 50 -4" stroke="#fff" stroke-width="3" fill="none"/>` +
      `<path d="M54 -8L80 -3L80 3L54 8Z" fill="url(#${u}-steel)"/>` + `<path d="M-86 -20l-10 -6M-86 20l-10 6" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`;
  } },
  measuringCup: { r: [70, 38], h: 1.1, turn: 60, d(u) {
    return rect(30, -7, 72, 14, 7, `url(#${u}-steel)`) + circ(0, 0, 38, `url(#${u}-steelR)`) + circ(0, 0, 31, `url(#${u}-steelIn)`) +
      `<path d="M-24 -14A28 28 0 0 1 -6 -27" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>` + circ(92, 0, 4, '#5d6670');
  } },
  ovenGlove: { r: [64, 52], h: 0.7, turn: 70, d(u) {
    const mitt = 'M-60 -30Q-62 -50 -36 -52L30 -50Q62 -48 62 -14Q62 10 40 16L46 36Q50 50 34 50Q20 50 16 36L8 26L-36 30Q-62 30 -60 -30Z';
    let s = `<path d="${mitt}" fill="url(#${u}-glove)"/>`;
    for (let k = -60; k < 70; k += 12) s += `<path d="M${k} -52l30 82" stroke="rgba(60,10,8,.25)" stroke-width="1.4"/>`;
    return s + `<path d="${mitt}" fill="none" stroke="rgba(60,10,8,.35)" stroke-width="2"/>` + rect(-74, -40, 18, 74, 6, `url(#${u}-linen)`) +
      `<path d="M-72 -34q-10 -6 -8 -16" stroke="#e9dcc2" stroke-width="3" fill="none"/>` + ell(-10, -36, 30, 6, 'rgba(255,200,190,.3)');
  } },
  rosemary: { r: [68, 18], h: 0.3, turn: 90, d(u, R) {
    let s = `<path d="M-68 4Q0 -4 68 2" stroke="#6d5a2c" stroke-width="2.4" fill="none"/>`;
    for (let x = -60; x < 64; x += 6) for (const sg of [-1, 1]) {
      const len = 12 + R() * 5, a = sg * (40 + R() * 20);
      s += `<g transform="translate(${x} ${f(sg * 1)}) rotate(${f(a)})">${ell(len / 2, 0, len / 2, 1.8, R() < 0.5 ? '#3d5a2a' : '#4f6e36')}</g>`;
    }
    return s;
  } },
  weight: { r: [26, 26], h: 1, turn: 0, d(u) {
    return circ(0, 0, 26, `url(#${u}-brass)`) + circ(0, 0, 19, 'none', 'stroke="rgba(80,50,10,.35)" stroke-width="2"') +
      circ(0, 0, 9, `url(#${u}-brass)`, 'stroke="rgba(80,50,10,.4)"') + circ(-3, -3, 3, 'rgba(255,255,230,.9)');
  } },
  cutter: { r: [38, 38], h: 0.6, turn: 90, d() {
    const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 16 : 37; pts.push([Math.cos(a) * r, Math.sin(a) * r]); }
    return `<path d="${P(pts)}" fill="none" stroke="#8e98a2" stroke-width="5" stroke-linejoin="round"/><path d="${P(pts)}" fill="none" stroke="rgba(255,255,255,.85)" stroke-width="1.4" stroke-linejoin="round" transform="translate(-1 -1)"/>`;
  } },
  honeyJar: { r: [46, 46], h: 1.4, turn: 0, d(u) {
    let s = circ(0, 0, 46, `url(#${u}-honey)`);
    const sc = []; for (let i = 0; i < 24; i++) { const a = i / 24 * 6.283, r = i % 2 ? 41 : 44; sc.push([Math.cos(a) * r, Math.sin(a) * r]); }
    s += `<path d="${P(sc)}" fill="url(#${u}-check)"/>` + circ(0, 0, 30, 'none', 'stroke="#8a5a2a" stroke-width="2.5"');
    return s + circ(0, 0, 44, `url(#${u}-cer)`, 'opacity=".18"') + `<path d="M26 -6q14 2 16 14" stroke="#8a5a2a" stroke-width="2.4" fill="none"/>`;
  } },
  honeyDipper: { r: [80, 17], h: 0.6, turn: 60, d(u) {
    let s = ell(42, 10, 24, 8, `url(#${u}-honey)`) + rect(-82, -5, 96, 10, 5, `url(#${u}-wood)`);
    for (let i = 0; i < 5; i++) s += ell(20 + i * 10, 0, 5, 15 - Math.abs(i - 2) * 2, `url(#${u}-wood)`, 'stroke="rgba(90,50,20,.4)"');
    return s + ell(46, 4, 14, 5, 'rgba(240,160,30,.6)');
  } },
  strawberry: { r: [28, 28], h: 0.7, turn: 90, d(u, R) {
    let s = `<path d="M-26 -10C-28 -28 -6 -24 0 -18C6 -24 28 -28 26 -10C24 10 8 24 0 30C-8 24 -24 10 -26 -10Z" fill="url(#${u}-red)"/>`;
    for (let i = 0; i < 16; i++) s += ell(-18 + R() * 36, -14 + R() * 36, 1.3, 2, '#f6d77a');
    const cal = []; for (let i = 0; i < 10; i++) { const a = -Math.PI + i * Math.PI / 9, r = i % 2 ? 6 : 13; cal.push([Math.cos(a) * r, -20 + Math.sin(a) * r * 0.5]); }
    return s + `<path d="${P(cal)}" fill="url(#${u}-leaf)"/>` + ell(-10, -6, 6, 3, 'rgba(255,255,255,.55)');
  } },
  cinnamon: { r: [60, 22], h: 0.6, turn: 60, d(u) {
    let s = '';
    for (const y of [-12, 0, 12]) s += rect(-60, y - 6, 120, 12, 4, `url(#${u}-cinn)`) + `<path d="M58 ${y - 5}a5 5 0 1 1 0 10a3 3 0 1 1 0 -6" stroke="#5a2c10" stroke-width="1.5" fill="#a5612e"/>` +
      `<path d="M-56 ${y - 3}H54" stroke="rgba(255,220,180,.3)" stroke-width="1.5"/>`;
    return s;
  } },
  recipeCard: { r: [64, 44], h: 0.2, turn: 80, d(u) {
    let s = rect(-64, -44, 128, 88, 3, `url(#${u}-paper)`, 'stroke="rgba(0,0,0,.08)"') + `<path d="M-56 -28H56" stroke="#d98a8a" stroke-width="1.5"/>`;
    for (let y = -16; y < 40; y += 10) s += `<path d="M-56 ${y}H56" stroke="#9fb8d6" stroke-width="1" opacity=".7"/>`;
    // a small pencil sketch of a cake (no writing)
    return s + `<path d="M18 -4h26v16h-26z M18 4h26 M31 -4v-8" stroke="#6a5a4a" stroke-width="1.2" fill="none"/>` + `<path d="M31 -12q-2 -4 0 -6q2 2 0 6" fill="#e09a3a"/>`;
  } },
  napkin: { r: [60, 60], h: 0.2, turn: 90, d(u) {
    return rect(-60, -60, 120, 120, 3, `url(#${u}-linen)`) + rect(-60, -50, 120, 5, 0, '#c9443a', 'opacity=".75"') + rect(-60, 44, 120, 5, 0, '#c9443a', 'opacity=".75"') +
      rect(-50, -60, 5, 120, 0, '#c9443a', 'opacity=".45"') + `<path d="M-60 60L60 -60L60 60Z" fill="rgba(90,70,40,.1)"/>` + `<path d="M-60 60L60 -60" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
  } },
  lemon: { r: [38, 28], h: 0.8, turn: 60, d(u, R) {
    let s = `<path d="M-40 0Q-34 -4 -30 -10C-20 -28 20 -28 30 -10Q34 -4 40 0Q34 4 30 10C20 28 -20 28 -30 10Q-34 4 -40 0Z" fill="url(#${u}-lemon)"/>`;
    for (let i = 0; i < 26; i++) s += circ(-26 + R() * 52, -18 + R() * 36, 0.9, 'rgba(160,110,0,.3)');
    return s + ell(-10, -12, 13, 5, 'rgba(255,255,240,.6)');
  } },
  pastryBrush: { r: [88, 15], h: 0.5, turn: 60, d(u) {
    let s = rect(-92, -6, 124, 12, 6, `url(#${u}-wood)`) + rect(30, -9, 14, 18, 2, `url(#${u}-brassL)`);
    s += `<path d="M44 -11L84 -13Q90 0 84 13L44 11Z" fill="#ead3a2"/>`;
    for (let y = -10; y <= 10; y += 3) s += `<path d="M46 ${y}L86 ${y * 1.15}" stroke="rgba(150,110,50,.4)" stroke-width="1"/>`;
    return s;
  } },
  sugarCubes: { r: [32, 28], h: 0.6, turn: 90, d() {
    let s = '';
    for (const [x, y, a] of [[-14, -10, 8], [12, -12, -12], [-2, 12, 20], [20, 12, 4]])
      s += `<g transform="translate(${x} ${y}) rotate(${a})">${rect(-10, -10, 20, 20, 2, '#f4f2ec', 'stroke="rgba(0,0,0,.18)"')}${rect(-10, -10, 20, 6, 2, '#ffffff')}${rect(4, -10, 6, 20, 2, 'rgba(150,140,120,.25)')}</g>`;
    return s;
  } },
  // look-alikes of the ticket
  tag: { r: [52, 26], h: 0.15, turn: 90, d(u) {
    return `<path d="M-30 -22H50V22H-30L-50 6V-6Z" fill="url(#${u}-kraft)"/>` + circ(-36, 0, 6, '#f2e6cc', 'stroke="#8a6a3a" stroke-width="2"') +
      `<path d="M-40 0C-60 0 -70 18 -88 14" stroke="#e8dcc0" stroke-width="2" fill="none"/>` + `<path d="M-18 -10H38M-18 0H30M-18 10H36" stroke="rgba(90,60,30,.25)" stroke-width="2"/>`;
  } },
  receipt: { r: [36, 60], h: 0.15, turn: 90, d(u) {
    const zig = []; for (let x = 36; x >= -36; x -= 6) zig.push([x, 58 + ((x / 6) % 2 ? 4 : 0)]);
    let s = `<path d="${P([[-36, -60], [36, -60], ...zig])}" fill="url(#${u}-paper)" stroke="rgba(0,0,0,.08)"/>`;
    for (let y = -48; y < 46; y += 9) s += `<path d="M-26 ${y}H${y % 2 ? 14 : 26}" stroke="rgba(80,80,80,.28)" stroke-width="2.4"/>`;
    return s + `<path d="M-36 -60L36 -60L36 -40Z" fill="rgba(0,0,0,.05)"/>`;
  } },
  // THE CLUE: a paper train ticket (perforated stub, a printed engine, a punched hole; no words)
  ticket: { r: [62, 30], h: 0.15, turn: 90, d(u) {
    let s = rect(-62, -30, 124, 60, 4, `url(#${u}-ticket)`, 'stroke="rgba(0,0,0,.12)"') + rect(-56, -24, 112, 48, 2, 'none', `stroke="${TICKET_INK}" stroke-width="1.2" opacity=".45"`);
    for (let y = -26; y <= 26; y += 5) s += circ(-30, y, 1.3, 'rgba(90,60,40,.45)');
    s += circ(-45, 0, 6, '#6e4320') + circ(-45, 0, 6, 'none', 'stroke="rgba(0,0,0,.3)"');
    // a classic steam engine in side view, printed big across the ticket:
    // smoke puffs, tall chimney, long boiler with a dome, cab with a window,
    // cow-catcher, two big spoked driving wheels joined by a rod, on rails
    const ink = TICKET_INK, cream = '#ece4cc';
    const wheel = (x, r) => circ(x, 8, r, ink) + circ(x, 8, r * 0.62, cream) +
      [0, 45, 90, 135].map(a => { const c = Math.cos(a * Math.PI / 180) * r * 0.62, sn = Math.sin(a * Math.PI / 180) * r * 0.62; return `<path d="M${f(x - c)} ${f(8 - sn)}L${f(x + c)} ${f(8 + sn)}" stroke="${ink}" stroke-width="1.3"/>`; }).join('') + circ(x, 8, 1.4, ink);
    s += `<g transform="translate(4 2)">` +
      circ(-11, -25, 3, 'none', `stroke="${ink}" stroke-width="1.3" opacity=".6"`) + circ(-4, -26, 3.6, 'none', `stroke="${ink}" stroke-width="1.3" opacity=".5"`) + circ(4, -26, 4, 'none', `stroke="${ink}" stroke-width="1.3" opacity=".4"`) +
      `<path d="M-17 -22H-9L-10 -18H-11.5V-8H-14.5V-18H-16Z" fill="${ink}"/>` +                // chimney
      rect(-21, -9, 45, 13, 6.5, ink) + `<path d="M4 -9a5 4 0 0 1 10 0Z" fill="${ink}"/>` +   // boiler + dome
      rect(23, -17, 21, 21, 1.5, ink) + rect(21, -19, 25, 3, 1.5, ink) + rect(28, -13, 10, 8, 1, cream) +   // cab, roof, window
      `<path d="M-21 3L-30 12H-19Z" fill="${ink}"/>` + rect(-22, 3, 68, 2.4, 1, ink) +        // cow-catcher, running board
      wheel(-13, 4.6) + wheel(4, 7.6) + wheel(21, 7.6) + wheel(37, 5) +
      `<path d="M4 10H21" stroke="${ink}" stroke-width="2.2" stroke-linecap="round"/>` +       // coupling rod
      `<path d="M-32 16.5H50" stroke="${ink}" stroke-width="1.6"/>` +
      [-28, -18, -8, 2, 12, 22, 32, 42].map(x => rect(x, 17, 5, 2.4, 0.5, ink, 'opacity=".6"')).join('') +   // sleepers
      `</g>`;
    return s + rect(-60, -28, 120, 8, 3, 'rgba(255,255,255,.3)');
  } }
};


// ---- more objects (stations, parks, shops, harbour, fair, museum, library,
// garden, party). Same rules: footprint r, height h, max turn, d(u, R).
const sticks = (n, w, col, R) => Array.from({ length: n }, (_, i) => `<path d="M${f(-w + R() * 2 * w)} ${f(-w * 0.3 + R() * w * 0.6)}l${f(4 + R() * 6)} ${f(-3 + R() * 6)}" stroke="${col}" stroke-width="1.4"/>`).join('');
function featherArt(u, col, dark) {
  let s = `<path d="M-60 0Q0 -22 58 -4Q60 0 58 4Q0 20 -60 0Z" fill="${tone(u, col, 'l')}"/>`;
  for (let x = -50; x < 54; x += 6) s += `<path d="M${x} 0L${x + 10} ${x % 12 ? -14 : -15}M${x} 0L${x + 10} ${x % 12 ? 13 : 12}" stroke="${dark}" stroke-width="1" opacity=".45"/>`;
  s += `<path d="M-74 1L58 0" stroke="#f2ead8" stroke-width="2.4" stroke-linecap="round"/>`;
  return s + `<path d="M-20 -6Q10 -12 40 -6" stroke="rgba(255,255,255,.45)" stroke-width="2" fill="none"/>` + `<path d="M30 6l6 8M10 8l4 9" stroke="${dark}" stroke-width="2" opacity=".6"/>`;
}
function ribbonArt(u, col) {
  return `<path d="M-50 -6C-30 -26 -10 20 10 -4S40 -20 52 6" stroke="${col}" stroke-width="9" fill="none" stroke-linecap="round"/>` +
    `<path d="M-50 -6C-30 -26 -10 20 10 -4S40 -20 52 6" stroke="rgba(255,255,255,.4)" stroke-width="2" fill="none" transform="translate(-1 -2)"/>` +
    `<path d="M52 6c8 10 2 20 -8 16c-8 -4 -4 -14 4 -12" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>` +
    `<path d="M-50 -6c-10 -8 -6 -18 4 -16" stroke="${col}" stroke-width="7" fill="none" stroke-linecap="round"/>`;
}
function keyArt(u, metal, tag) {
  let s = `<circle cx="-34" cy="0" r="17" fill="${metal}"/><circle cx="-34" cy="0" r="8" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="5"/>` +
    rect(-20, -5, 66, 10, 3, metal) + `<path d="M30 5V16H36V10H40V16H46V5Z" fill="${metal}"/>` +
    `<path d="M-46 -8A14 14 0 0 1 -30 -15" stroke="rgba(255,255,255,.8)" stroke-width="3" fill="none" stroke-linecap="round"/>` + `<path d="M-16 -2H40" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
  if (tag) s = `<path d="M-48 2C-62 6 -66 22 -58 30" stroke="#a98a5a" stroke-width="3" fill="none"/><path d="M-60 26L-44 36L-56 52L-72 42Z" fill="${tone(u, '#d7ae74', 'l')}" stroke="rgba(90,60,30,.4)"/><path d="M-62 36l8 4" stroke="#5a7aa8" stroke-width="2"/>` + s;
  return s;
}
const book = (u, col, R) => {
  let s = rect(-56, -40, 112, 80, 4, tone(u, col, 'l')) + rect(-56, -40, 12, 80, 3, 'rgba(0,0,0,.22)') + rect(-40, -26, 70, 18, 2, 'rgba(255,240,200,.35)');
  s += rect(-40, -2, 70, 3, 1, 'rgba(255,230,160,.45)') + rect(52, -38, 4, 76, 1, '#efe6d2');
  return s + `<path d="M-50 -36H52" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`;
};
const giftArt = (u, col, band) => rect(-40, -40, 80, 80, 6, tone(u, col, 'l')) + rect(-7, -40, 14, 80, 0, band) + rect(-40, -7, 80, 14, 0, band) +
  `<path d="M0 0C-24 -28 -34 -8 -14 -4M0 0C24 -28 34 -8 14 -4" stroke="${band}" stroke-width="6" fill="none"/>` + circ(0, 0, 6, band) + rect(-36, -36, 30, 8, 4, 'rgba(255,255,255,.3)');
const balloonArt = (u, col) => `<path d="M30 0Q50 4 60 -6Q70 4 92 0" stroke="#d8d0c0" stroke-width="2" fill="none"/>` + ell(0, 0, 32, 38, tone(u, col), 'transform="rotate(90)"') +
  `<path d="M36 0l8 -6v12z" fill="${col}"/>` + ell(-14, -12, 10, 5, 'rgba(255,255,255,.55)', 'transform="rotate(-30 -14 -12)"');
const sweetArt = (u, col) => `<path d="M-14 0L-30 -12V12Z M14 0L30 -12V12Z" fill="${col}" opacity=".85"/>` + ell(0, 0, 16, 12, tone(u, col)) + `<path d="M-8 -6Q0 -10 8 -6" stroke="rgba(255,255,255,.7)" stroke-width="2" fill="none"/>`;
const envelopeArt = (u, paper) => rect(-56, -36, 112, 72, 3, tone(u, paper, 'l'), 'stroke="rgba(0,0,0,.12)"') +
  `<path d="M-56 -36L0 6L56 -36" stroke="rgba(0,0,0,.18)" stroke-width="2" fill="none"/><path d="M-56 36L-10 0M56 36L10 0" stroke="rgba(0,0,0,.1)" stroke-width="1.5"/>`;
function star(cx, cy, r, fill) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); }
  return `<path d="${P(pts)}" fill="${fill}"/>`;
}

Object.assign(ITEMS, {
  // ---- station ----
  suitcase: { r: [96, 66], h: 1.4, turn: 40, d(u) {
    return rect(-96, -62, 192, 124, 12, tone(u, '#8a4a2a', 'l')) + rect(-86, -52, 172, 104, 8, 'none', 'stroke="rgba(0,0,0,.25)" stroke-width="2" stroke-dasharray="5 4"') +
      rect(-60, -62, 14, 124, 3, '#5a2e18') + rect(46, -62, 14, 124, 3, '#5a2e18') + rect(-24, -78, 48, 18, 8, 'none', 'stroke="#3a1c0c" stroke-width="7"') +
      [[-90, -56], [78, -56], [-90, 46], [78, 46]].map(([x, y]) => rect(x, y, 12, 12, 3, tone(u, '#d6a846'))).join('') + rect(-84, -56, 120, 10, 5, 'rgba(255,230,200,.18)');
  } },
  umbrella: { r: [120, 24], h: 0.8, turn: 60, d(u) {
    return `<path d="M-90 0L70 -22Q84 0 70 22Z" fill="${tone(u, '#2a3e6a', 'l')}"/>` + `<path d="M-90 0L70 -8M-90 0L70 8" stroke="rgba(0,0,0,.3)" stroke-width="1.5"/>` +
      `<path d="M-90 0H-104Q-120 0 -120 14Q-120 24 -110 24" stroke="#5a3418" stroke-width="7" fill="none" stroke-linecap="round"/>` + `<path d="M70 0H100" stroke="#9aa4ae" stroke-width="3"/>` + rect(-70, -6, 60, 3, 1, 'rgba(255,255,255,.25)');
  } },
  newspaper: { r: [84, 60], h: 0.2, turn: 80, d(u, R) {
    let s = rect(-84, -60, 168, 120, 2, tone(u, '#e9e4d6', 'l'), 'stroke="rgba(0,0,0,.1)"') + rect(-74, -50, 148, 18, 2, 'rgba(40,40,40,.65)');
    for (let c = 0; c < 3; c++) for (let y = -24; y < 52; y += 6) s += rect(-74 + c * 50, y, 44 - (R() < 0.15 ? 14 : 0), 2.4, 1, 'rgba(60,60,60,.35)');
    return s + rect(-24, -22, 46, 34, 1, 'rgba(90,90,90,.3)') + `<path d="M0 -60V60" stroke="rgba(0,0,0,.12)" stroke-width="2"/>`;
  } },
  pocketWatch: { r: [42, 34], h: 0.8, turn: 90, d(u) {
    let s = `<path d="M-34 0C-52 -4 -60 14 -76 10" stroke="${tone(u, '#d6a846', 'l')}" stroke-width="3" fill="none" stroke-dasharray="3 2"/>`;
    s += circ(0, 0, 34, tone(u, '#d6a846')) + circ(0, 0, 27, '#f6f1e4') + rect(-38, -5, 6, 10, 2, tone(u, '#d6a846'));
    for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; s += `<path d="M${f(Math.cos(a) * 22)} ${f(Math.sin(a) * 22)}L${f(Math.cos(a) * 25)} ${f(Math.sin(a) * 25)}" stroke="#3a2a1a" stroke-width="1.6"/>`; }
    return s + `<path d="M0 0L12 -8M0 0L-3 -16" stroke="#2a1a0a" stroke-width="2.2" stroke-linecap="round"/>` + circ(0, 0, 2, '#2a1a0a') + ell(-10, -12, 9, 4, 'rgba(255,255,255,.5)', 'transform="rotate(-35 -10 -12)"');
  } },
  gloves: { r: [64, 46], h: 0.4, turn: 90, d(u) {
    const g = (dx, dy, a, col) => `<g transform="translate(${dx} ${dy}) rotate(${a})"><path d="M-30 -20H10L14 -30Q18 -36 22 -30L20 -16L40 -20Q46 -18 40 -12L22 -8L42 -6Q48 -2 42 2L22 2L40 8Q44 14 38 14L20 12L28 22Q24 28 18 22L-30 20Z" fill="${tone(u, col, 'l')}"/><path d="M-30 -20V20" stroke="rgba(0,0,0,.3)" stroke-width="4"/></g>`;
    return g(-10, -12, -10, '#7a4a2a') + g(10, 14, 12, '#6a3e22');
  } },
  bowlerHat: { r: [62, 56], h: 1.2, turn: 40, d(u) {
    return ell(0, 0, 62, 54, tone(u, '#3a3a3e')) + ell(0, 0, 44, 38, tone(u, '#2a2a2e')) + ell(0, 0, 44, 38, 'none', 'stroke="#5a3a3a" stroke-width="5"') + ell(-14, -14, 14, 7, 'rgba(255,255,255,.25)', 'transform="rotate(-35 -14 -14)"');
  } },
  postcard: { r: [60, 40], h: 0.15, turn: 90, d(u) {
    return rect(-60, -40, 120, 80, 3, tone(u, '#f4ecd8', 'l'), 'stroke="rgba(0,0,0,.1)"') + rect(-54, -34, 56, 68, 2, tone(u, '#7ab0d8', 'l')) +
      `<path d="M-54 14Q-30 -6 2 18V34H-54Z" fill="#6a9a4a"/>` + circ(-20, -14, 8, '#f6d36a') + rect(34, -32, 20, 24, 1, '#c84a3a') + `<path d="M8 -4H52M8 8H52M8 20H44" stroke="rgba(0,0,0,.2)" stroke-width="1.5"/>`;
  } },
  sandwich: { r: [50, 44], h: 0.9, turn: 90, d(u) {
    return `<path d="M-48 40L-48 -30Q-48 -44 -30 -44L30 -44Q48 -44 48 -30L48 40Z" fill="${tone(u, '#d6a35a', 'l')}"/>` + `<path d="M-42 34V-28Q-42 -38 -28 -38H28Q42 -38 42 -28V34Z" fill="#f3e4c2"/>` +
      `<path d="M-50 34Q-30 44 -10 34T30 34T52 34" stroke="#6aa23a" stroke-width="6" fill="none"/>` + rect(-46, 30, 92, 5, 2, '#e05a4a') + ell(-16, -22, 14, 5, 'rgba(255,255,255,.4)');
  } },
  apple: { r: [40, 38], h: 0.9, turn: 90, d(u) {
    return `<path d="M0 -28C-16 -40 -40 -32 -40 -6C-40 20 -20 40 -6 38C-2 38 0 36 0 36C0 36 2 38 6 38C20 40 40 20 40 -6C40 -32 16 -40 0 -28Z" fill="${tone(u, '#c8302a')}"/>` +
      `<path d="M0 -28Q2 -40 8 -46" stroke="#5a3a1e" stroke-width="4" fill="none" stroke-linecap="round"/>` + ell(14, -40, 12, 5, `url(#${u}-leaf)`, 'transform="rotate(-25 14 -40)"') + ell(-18, -14, 8, 12, 'rgba(255,255,255,.35)', 'transform="rotate(25 -18 -14)"');
  } },
  thermos: { r: [90, 26], h: 1.1, turn: 60, d(u) {
    return rect(-90, -24, 150, 48, 14, tone(u, '#3a6a8a', 'l')) + rect(56, -20, 34, 40, 6, tone(u, '#d8dde2', 'l')) + rect(-80, -18, 120, 6, 3, 'rgba(255,255,255,.3)') + rect(-30, -24, 8, 48, 0, 'rgba(0,0,0,.18)');
  } },
  scarf: { r: [110, 30], h: 0.25, turn: 70, d(u) {
    let s = `<path d="M-110 -26Q0 -40 110 -22L110 26Q0 12 -110 30Z" fill="${tone(u, '#b8352e', 'l')}"/>`;
    for (let x = -96; x < 110; x += 28) s += `<path d="M${x} ${-30}Q${x + 2} 0 ${x} ${26}" stroke="#f2e6cc" stroke-width="6" opacity=".7" fill="none"/>`;
    for (let y = -20; y <= 24; y += 6) s += `<path d="M110 ${y}l10 1M-110 ${y + 4}l-10 1" stroke="#b8352e" stroke-width="2.4"/>`;
    return s;
  } },
  coins: { r: [36, 32], h: 0.3, turn: 90, d(u) {
    let s = '';
    for (const [x, y, r, c] of [[-14, -8, 16, '#c9a24a'], [12, -12, 13, '#b9b9b0'], [4, 12, 15, '#c08a4a'], [-18, 14, 11, '#b9b9b0']])
      s += circ(x, y, r, tone(u, c)) + circ(x, y, r * 0.75, 'none', 'stroke="rgba(0,0,0,.2)" stroke-width="1.5"') + circ(x - r * 0.35, y - r * 0.35, r * 0.2, 'rgba(255,255,255,.6)');
    return s;
  } },
  glasses: { r: [64, 26], h: 0.3, turn: 90, d(u) {
    return `<path d="M-60 -6L-76 -10M60 -6L76 -10" stroke="#3a2a1a" stroke-width="4" stroke-linecap="round"/>` + circ(-30, 0, 24, `url(#${u}-glass)`, 'stroke="#3a2a1a" stroke-width="5"') +
      circ(30, 0, 24, `url(#${u}-glass)`, 'stroke="#3a2a1a" stroke-width="5"') + `<path d="M-6 -4Q0 -10 6 -4" stroke="#3a2a1a" stroke-width="4" fill="none"/>` + ell(-38, -8, 7, 3, '#fff', 'opacity=".7"') + ell(22, -8, 7, 3, '#fff', 'opacity=".7"');
  } },
  pen: { r: [70, 8], h: 0.3, turn: 90, d(u) {
    return rect(-70, -6, 110, 12, 6, tone(u, '#1f3a6a', 'l')) + `<path d="M40 -6L64 0L40 6Z" fill="${tone(u, '#d6a846')}"/>` + rect(-54, -8, 40, 4, 2, tone(u, '#d6a846')) + rect(-66, -3, 100, 2, 1, 'rgba(255,255,255,.35)');
  } },
  pencil: { r: [70, 8], h: 0.3, turn: 90, d(u) {
    return rect(-60, -6, 100, 12, 1, tone(u, '#f2b632', 'l')) + `<path d="M40 -6L62 0L40 6Z" fill="#e8c89a"/><path d="M56 -1.6L62 0L56 1.6Z" fill="#3a3a3a"/>` + rect(-72, -6, 14, 12, 3, '#e88a9a') + rect(-60, -6, 6, 12, 0, tone(u, '#b9b9b0')) + `<path d="M-54 -2H40M-54 2H40" stroke="rgba(150,90,0,.35)" stroke-width="1"/>`;
  } },
  book: { r: [56, 40], h: 0.8, turn: 70, d(u, R) { return book(u, ['#2a5a8a', '#8a2a2a', '#2a6a3a', '#6a3a7a', '#a8742a'][Math.floor(R() * 5)], R); } },
  mapSheet: { r: [90, 64], h: 0.15, turn: 60, d(u) {
    return rect(-90, -64, 180, 128, 2, tone(u, '#efe2b8', 'l')) + [-30, 30].map(x => `<path d="M${x} -64V64" stroke="rgba(120,90,40,.25)" stroke-width="2"/>`).join('') + `<path d="M-90 0H90" stroke="rgba(120,90,40,.25)" stroke-width="2"/>` +
      `<path d="M-70 40Q-30 -10 10 20T70 -30" stroke="#5a8ac0" stroke-width="6" fill="none" opacity=".7"/>` + `<path d="M-60 -40Q-20 -30 0 -48" stroke="#8a6a3a" stroke-width="2" stroke-dasharray="4 3" fill="none"/>` + circ(40, 30, 10, '#8ab46a', 'opacity=".7"');
  } },
  // ---- park ----
  kite: { r: [70, 60], h: 0.3, turn: 90, d(u) {
    return `<path d="M0 -60L44 -6L0 60L-44 -6Z" fill="${tone(u, '#e0453a', 'l')}"/><path d="M0 -60L44 -6L0 -6Z" fill="#f2c13a"/><path d="M0 60L-44 -6L0 -6Z" fill="#3a7ac0"/>` +
      `<path d="M0 -60V60M-44 -6H44" stroke="#5a3a1e" stroke-width="2.4"/>` + `<path d="M0 60Q10 80 0 96" stroke="#d8d0c0" stroke-width="2" fill="none"/>` + [70, 84].map(y => `<path d="M-6 ${y}l12 -4v8z" fill="#f2c13a"/>`).join('');
  } },
  football: { r: [44, 44], h: 1.4, turn: 90, d(u) {
    let s = circ(0, 0, 44, tone(u, '#f4f2ec'));
    s += star(0, 0, 14, '#2a2a2e').replace('<path', '<path opacity=".9"');
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; s += circ(Math.cos(a) * 34, Math.sin(a) * 34, 9, '#2a2a2e'); }
    return s + ell(-16, -18, 12, 6, 'rgba(255,255,255,.6)', 'transform="rotate(-35 -16 -18)"');
  } },
  sunglasses: { r: [62, 24], h: 0.3, turn: 90, d(u) {
    return `<path d="M-58 -8L-74 -12M58 -8L74 -12" stroke="#2a2a2e" stroke-width="5" stroke-linecap="round"/>` + ell(-30, 0, 26, 20, tone(u, '#2a3a4a'), 'stroke="#1a1a1e" stroke-width="4"') +
      ell(30, 0, 26, 20, tone(u, '#2a3a4a'), 'stroke="#1a1a1e" stroke-width="4"') + `<path d="M-4 -6Q0 -12 4 -6" stroke="#1a1a1e" stroke-width="4" fill="none"/>` + ell(-38, -8, 8, 3, 'rgba(255,255,255,.45)') + ell(22, -8, 8, 3, 'rgba(255,255,255,.45)');
  } },
  daisy: { r: [40, 40], h: 0.2, turn: 90, d(u) {
    let s = `<path d="M0 0Q30 30 70 36" stroke="#5a8a2a" stroke-width="4" fill="none"/>`;
    for (let i = 0; i < 14; i++) { const a = i / 14 * 360; s += `<g transform="rotate(${a})">${ell(20, 0, 15, 5, '#fbfaf4', 'stroke="rgba(0,0,0,.08)"')}</g>`; }
    return s + circ(0, 0, 9, tone(u, '#f2b632'));
  } },
  frisbee: { r: [50, 50], h: 0.5, turn: 0, d(u) {
    return circ(0, 0, 50, tone(u, '#e8622a')) + circ(0, 0, 38, 'none', 'stroke="rgba(0,0,0,.15)" stroke-width="3"') + circ(0, 0, 24, 'none', 'stroke="rgba(255,255,255,.35)" stroke-width="3"') + ell(-18, -22, 16, 6, 'rgba(255,255,255,.4)', 'transform="rotate(-35 -18 -22)"');
  } },
  banana: { r: [64, 22], h: 0.7, turn: 90, d(u) {
    return `<path d="M-60 -10Q0 40 60 -14Q62 -4 56 4Q0 50 -58 2Z" fill="${tone(u, '#f2cf3a', 'l')}"/>` + `<path d="M-56 -2Q0 40 58 -6" stroke="#c9952a" stroke-width="3" fill="none"/>` +
      `<path d="M60 -14l8 -6" stroke="#6b5a2a" stroke-width="6" stroke-linecap="round"/>` + circ(-58, -4, 3.5, '#3a2814');
  } },
  juiceBox: { r: [30, 44], h: 1.2, turn: 60, d(u) {
    return rect(-30, -44, 60, 88, 4, tone(u, '#f08a2a', 'l')) + rect(-30, -44, 60, 14, 3, '#f6f1e4') + circ(-4, 8, 16, '#f6c23a') + ell(4, 16, 8, 6, '#6aa23a') + `<path d="M14 -44L20 -60" stroke="#e0453a" stroke-width="4" stroke-linecap="round"/>` + rect(-26, -28, 8, 64, 3, 'rgba(255,255,255,.25)');
  } },
  toyCar: { r: [50, 28], h: 0.9, turn: 90, d(u) {
    return [[-30, -26], [26, -26], [-30, 26], [26, 26]].map(([x, y]) => rect(x - 9, y - 5, 18, 10, 4, '#1a1a1e')).join('') + rect(-50, -24, 100, 48, 14, tone(u, '#2a7ac0', 'l')) +
      rect(-22, -18, 44, 36, 8, tone(u, '#9ec8e8', 'l')) + rect(-14, -18, 28, 36, 4, tone(u, '#2a6ab0', 'l')) + rect(44, -16, 6, 8, 2, '#f6e27a') + rect(44, 8, 6, 8, 2, '#f6e27a');
  } },
  teddy: { r: [52, 56], h: 1.2, turn: 50, d(u) {
    const fur = tone(u, '#b07a44');
    return [[-34, -40], [34, -40]].map(([x, y]) => circ(x, y, 13, fur) + circ(x, y, 6, '#7a4a24')).join('') + [[-46, 12], [46, 12], [-26, 48], [26, 48]].map(([x, y]) => circ(x, y, 15, fur)).join('') +
      ell(0, 18, 32, 36, fur) + circ(0, -24, 30, fur) + ell(0, -14, 12, 9, '#e0c49a') + circ(0, -18, 4, '#2a1a0a') + circ(-11, -30, 3.5, '#1a0a04') + circ(11, -30, 3.5, '#1a0a04') + ell(0, 22, 16, 18, '#e0c49a');
  } },
  bucket: { r: [52, 46], h: 1.2, turn: 40, d(u) {
    return `<path d="M-46 -30Q0 -70 46 -30" stroke="#d8dde2" stroke-width="3" fill="none"/>` + circ(0, 0, 46, tone(u, '#e8c23a')) + circ(0, 0, 36, tone(u, '#d6a82a')) + circ(0, 4, 30, '#e6d2a2') + `<path d="M40 30L90 50" stroke="#e0453a" stroke-width="7" stroke-linecap="round"/><path d="M84 40L106 52L96 66L78 56Z" fill="#e0453a"/>`;
  } },
  leaf: { r: [44, 24], h: 0.1, turn: 90, d(u, R) {
    const col = ['#c8742a', '#d6a02a', '#9a3a1e', '#6a8a2a'][Math.floor(R() * 4)];
    return `<path d="M-44 0Q-10 -30 40 -4Q44 0 40 4Q-10 30 -44 0Z" fill="${tone(u, col, 'l')}"/>` + `<path d="M-52 0H38" stroke="rgba(60,30,10,.45)" stroke-width="2"/>` + [-24, -6, 12].map(x => `<path d="M${x} 0l10 -10M${x} 0l10 10" stroke="rgba(60,30,10,.3)" stroke-width="1.4"/>`).join('');
  } },
  pinecone: { r: [40, 28], h: 0.9, turn: 90, d(u) {
    let s = ell(0, 0, 40, 26, tone(u, '#7a4a24'));
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) s += ell(i * 10, j * 13 + (i % 2 ? 6 : 0), 7, 5, '#5a3414', 'stroke="#a8743a" stroke-width="1.5"');
    return s;
  } },
  blanket: { r: [100, 70], h: 0.15, turn: 40, d(u) {
    let s = rect(-100, -70, 200, 140, 3, '#e8e0d0');
    for (let x = -100; x < 100; x += 25) s += rect(x, -70, 12, 140, 0, '#3a7a5a', 'opacity=".55"');
    for (let y = -70; y < 70; y += 25) s += rect(-100, y, 200, 12, 0, '#3a7a5a', 'opacity=".45"');
    return s + rect(-100, -70, 200, 140, 3, 'none', 'stroke="rgba(0,0,0,.12)" stroke-width="3"');
  } },
  cap: { r: [56, 46], h: 1, turn: 90, d(u) {
    return `<path d="M20 -30Q72 -20 74 0Q72 20 20 30Z" fill="${tone(u, '#c83a2a', 'l')}"/>` + circ(0, 0, 40, tone(u, '#e0453a')) + `<path d="M0 -40V40M-36 -18L36 18M-36 18L36 -18" stroke="rgba(0,0,0,.15)" stroke-width="2"/>` + circ(0, 0, 5, '#c83a2a');
  } },
  waterBottle: { r: [80, 22], h: 1.1, turn: 60, d(u) {
    return rect(-70, -20, 130, 40, 12, `url(#${u}-glass)`) + rect(-60, -14, 100, 28, 8, 'rgba(120,180,220,.35)') + rect(60, -12, 20, 24, 4, tone(u, '#3a8ac0', 'l')) + `<path d="M-64 -10H50" stroke="#fff" stroke-width="3" opacity=".7" stroke-linecap="round"/>`;
  } },
  // ---- party ----
  balloon: { r: [42, 40], h: 0.9, turn: 90, d(u, R) { return balloonArt(u, ['#e0453a', '#3a7ac0', '#f2c13a', '#6aa23a', '#c85aa8'][Math.floor(R() * 5)]); } },
  mask: { r: [62, 30], h: 0.4, turn: 90, d(u) {
    return `<path d="M-60 -10Q-60 -30 -30 -28Q0 -20 30 -28Q60 -30 60 -10Q60 22 30 22Q10 20 0 8Q-10 20 -30 22Q-60 22 -60 -10Z" fill="${tone(u, '#7a3aa8', 'l')}"/>` +
      ell(-28, -4, 15, 10, '#2a1a3a') + ell(28, -4, 15, 10, '#2a1a3a') + `<path d="M-60 -10L-84 -16M60 -10L84 -16" stroke="#f2c13a" stroke-width="2.4"/>` + [-44, -16, 16, 44].map(x => circ(x, -22, 3, '#f2d36a')).join('');
  } },
  partyHat: { r: [44, 52], h: 1.2, turn: 90, d(u) {
    return `<path d="M0 -52L42 46Q0 60 -42 46Z" fill="${tone(u, '#3aa0c8', 'l')}"/>` + `<path d="M-14 -18L20 -4M-26 12L30 26M6 -40L12 -34" stroke="#f2d36a" stroke-width="6" stroke-linecap="round"/>` + circ(0, -54, 9, '#e0453a') + ell(0, 48, 42, 8, 'none', 'stroke="#f2d36a" stroke-width="4"');
  } },
  garland: { r: [110, 30], h: 0.15, turn: 40, d(u) {
    let s = `<path d="M-110 -20Q0 10 110 -20" stroke="#d8d0c0" stroke-width="2" fill="none"/>`;
    ['#e0453a', '#f2c13a', '#3a7ac0', '#6aa23a', '#c85aa8', '#e8862a', '#3aa0c8'].forEach((c, i) => { const x = -90 + i * 30, y = -20 + 30 * (1 - Math.pow((x / 110), 2)) * 0.5 + 2; s += `<path d="M${x - 12} ${f(y - 6)}L${x + 12} ${f(y - 6)}L${x} ${f(y + 22)}Z" fill="${tone(u, c, 'l')}"/>`; });
    return s;
  } },
  sweets: { r: [32, 14], h: 0.4, turn: 90, d(u, R) { return sweetArt(u, ['#e0453a', '#3a7ac0', '#f2c13a', '#6aa23a', '#c85aa8'][Math.floor(R() * 5)]); } },
  giftBox: { r: [42, 42], h: 1.3, turn: 50, d(u, R) {
    const k = Math.floor(R() * 4);
    return giftArt(u, ['#3a7ac0', '#e0453a', '#6aa23a', '#c85aa8'][k], ['#f2d36a', '#f6f1e4', '#e0453a', '#f2d36a'][k]);
  } },
  lollipop: { r: [70, 26], h: 0.5, turn: 90, d(u) {
    let s = rect(-70, -3, 64, 6, 3, '#f6f1e4') + circ(18, 0, 26, tone(u, '#e85a8a'));
    for (let i = 0; i < 3; i++) s += `<path d="M18 0m${-20 + i * 6} 0a${20 - i * 6} ${20 - i * 6} 0 1 1 ${2 * (20 - i * 6)} 0" stroke="#fbe0ea" stroke-width="3" fill="none"/>`;
    return s + ell(8, -12, 8, 4, 'rgba(255,255,255,.6)');
  } },
  streamer: { r: [90, 24], h: 0.1, turn: 90, d(u, R) {
    const col = ['#e0453a', '#3a7ac0', '#f2c13a', '#6aa23a'][Math.floor(R() * 4)];
    return `<path d="M-90 0C-70 -24 -50 24 -30 0S10 -24 30 0S70 24 90 0" stroke="${col}" stroke-width="10" fill="none"/>` + `<path d="M-90 0C-70 -24 -50 24 -30 0S10 -24 30 0S70 24 90 0" stroke="rgba(255,255,255,.35)" stroke-width="2" fill="none" transform="translate(0 -3)"/>`;
  } },
  blower: { r: [70, 20], h: 0.4, turn: 90, d(u) {
    return rect(-70, -8, 30, 16, 4, tone(u, '#f2c13a', 'l')) + `<path d="M-40 -10H40Q60 -10 60 6Q60 20 46 20Q36 20 36 10Q36 4 42 4" stroke="${tone(u, '#e0453a', 'l')}" stroke-width="16" fill="none"/>` + `<path d="M-40 -14H40" stroke="#f6f1e4" stroke-width="2"/>`;
  } },
  tissue: { r: [80, 70], h: 0.12, turn: 90, d(u, R) {
    const col = ['#f2a6c0', '#a6d0f2', '#f6e08a', '#b6e0a0'][Math.floor(R() * 4)];
    return `<path d="M-80 -60L70 -70L80 60L-70 70Z" fill="${col}" opacity=".9"/>` + `<path d="M-40 -64L-20 66M20 -68L30 64" stroke="rgba(255,255,255,.5)" stroke-width="3"/>`;
  } },
  // ---- harbour ----
  rope: { r: [56, 56], h: 0.8, turn: 90, d(u) {
    let s = '';
    for (let r = 52; r > 8; r -= 9) s += circ(0, 0, r, 'none', `stroke="${tone(u, '#c8a868', 'l')}" stroke-width="9"`) + circ(0, 0, r, 'none', 'stroke="rgba(90,60,20,.5)" stroke-width="9" stroke-dasharray="3 5"');
    return s + `<path d="M52 0Q70 30 96 26" stroke="#c8a868" stroke-width="9" fill="none" stroke-linecap="round"/>`;
  } },
  shell: { r: [40, 34], h: 0.6, turn: 90, d(u) {
    let s = `<path d="M0 30L-40 -6Q-30 -36 0 -36Q30 -36 40 -6Z" fill="${tone(u, '#f0c8a8', 'l')}"/>`;
    for (let i = -3; i <= 3; i++) s += `<path d="M0 30L${i * 12} -34" stroke="rgba(150,80,50,.45)" stroke-width="2.4"/>`;
    return s + `<path d="M-10 30H10L6 38H-6Z" fill="#e0a888"/>`;
  } },
  starfish: { r: [44, 44], h: 0.4, turn: 90, d(u, R) {
    let s = star(0, 0, 44, tone(u, '#e8742a')).replace(/<path /, '<path stroke-linejoin="round" ');
    for (let i = 0; i < 16; i++) { const a = R() * 6.28, r = R() * 30; s += circ(Math.cos(a) * r, Math.sin(a) * r, 1.8, '#f6c08a'); }
    return s;
  } },
  fish: { r: [70, 26], h: 0.6, turn: 90, d(u) {
    return `<path d="M-50 0Q-20 -28 30 -20Q60 -10 64 0Q60 10 30 20Q-20 28 -50 0Z" fill="${tone(u, '#8aa8b8', 'l')}"/>` + `<path d="M-48 0L-74 -20L-68 0L-74 20Z" fill="#6a8898"/>` +
      circ(44, -4, 5, '#f6f1e4') + circ(45, -4, 2.6, '#1a1a1e') + `<path d="M28 -16Q22 0 28 16" stroke="rgba(0,0,0,.25)" stroke-width="2" fill="none"/>` + `<path d="M-30 -6Q0 -18 30 -10" stroke="rgba(255,255,255,.5)" stroke-width="3" fill="none"/>`;
  } },
  buoy: { r: [42, 42], h: 1.3, turn: 90, d(u) {
    return circ(0, 0, 42, tone(u, '#e0453a')) + `<path d="M-42 0A42 42 0 0 1 0 -42V-26A26 26 0 0 0 -26 0Z M42 0A42 42 0 0 1 0 42V26A26 26 0 0 0 26 0Z" fill="#f6f1e4"/>` + circ(0, 0, 18, '#7a5a3a') + ell(-16, -20, 12, 5, 'rgba(255,255,255,.5)', 'transform="rotate(-35 -16 -20)"');
  } },
  compass: { r: [40, 40], h: 0.8, turn: 90, d(u) {
    return circ(0, 0, 40, tone(u, '#d6a846')) + circ(0, 0, 32, '#f6f1e4') + `<path d="M0 -28L7 0L0 28L-7 0Z" fill="#3a3a3a"/><path d="M0 -28L7 0H-7Z" fill="#c83a2a"/>` + circ(0, 0, 3, '#d6a846') + `<path d="M0 -40V-46" stroke="#d6a846" stroke-width="8"/>` + ell(-12, -14, 9, 4, 'rgba(255,255,255,.6)', 'transform="rotate(-35 -12 -14)"');
  } },
  hook: { r: [40, 30], h: 0.3, turn: 90, d(u) {
    return `<path d="M-40 -20H10Q34 -20 34 4Q34 26 12 26Q-4 26 -6 12" stroke="${tone(u, '#9aa4ae', 'l')}" stroke-width="6" fill="none" stroke-linecap="round"/>` + `<path d="M-6 12l-6 -10l10 2z" fill="#9aa4ae"/>` + circ(-42, -20, 6, 'none', 'stroke="#9aa4ae" stroke-width="3"');
  } },
  crab: { r: [54, 40], h: 0.8, turn: 90, d(u) {
    const c = tone(u, '#d2452e');
    let s = '';
    for (const sx of [-1, 1]) for (let i = 0; i < 3; i++) s += `<path d="M${sx * 20} ${-6 + i * 10}L${sx * 44} ${-10 + i * 16}L${sx * 52} ${4 + i * 16}" stroke="#a8301e" stroke-width="4" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M-20 -14L-36 -34M20 -14L36 -34" stroke="#a8301e" stroke-width="5"/>` + ell(-40, -40, 12, 9, c) + ell(40, -40, 12, 9, c);
    return s + ell(0, 0, 30, 22, c) + circ(-8, -20, 3.5, '#1a1a1e') + circ(8, -20, 3.5, '#1a1a1e') + ell(-8, -6, 10, 4, 'rgba(255,255,255,.35)');
  } },
  bottle: { r: [80, 24], h: 1.2, turn: 60, d(u) {
    return `<path d="M-80 -22H20Q36 -22 44 -10H70V10H44Q36 22 20 22H-80Q-88 22 -88 0Q-88 -22 -80 -22Z" fill="rgba(90,150,110,.7)" stroke="rgba(30,70,40,.5)" stroke-width="2"/>` + rect(70, -8, 14, 16, 3, '#b48650') + `<path d="M-76 -12H24" stroke="rgba(255,255,255,.6)" stroke-width="4" stroke-linecap="round"/>` + rect(-50, -18, 40, 36, 2, '#efe2b8', 'opacity=".85"');
  } },
  net: { r: [100, 70], h: 0.12, turn: 60, d(u) {
    let s = '';
    for (let x = -100; x <= 100; x += 16) s += `<path d="M${x} -70Q${x + 6} 0 ${x} 70" stroke="#5a7a6a" stroke-width="2" fill="none"/>`;
    for (let y = -70; y <= 70; y += 16) s += `<path d="M-100 ${y}Q0 ${y + 6} 100 ${y}" stroke="#5a7a6a" stroke-width="2" fill="none"/>`;
    return rect(-100, -70, 200, 140, 4, 'rgba(90,120,100,.18)') + s + circ(-80, -50, 8, tone(u, '#e8c23a')) + circ(70, 40, 8, tone(u, '#e8c23a'));
  } },
  canvas: { r: [100, 70], h: 0.12, turn: 40, d(u) {
    return rect(-100, -70, 200, 140, 4, tone(u, '#e6dcc0', 'l')) + `<path d="M-100 -40H100M-100 30H100" stroke="rgba(120,100,60,.25)" stroke-width="2" stroke-dasharray="6 4"/>` + [[-90, -60], [84, -60], [-90, 54], [84, 54]].map(([x, y]) => circ(x + 3, y + 3, 5, 'none', 'stroke="#9aa4ae" stroke-width="2.4"')).join('');
  } },
  anchor: { r: [50, 44], h: 0.6, turn: 90, d(u) {
    const m = tone(u, '#5a646e', 'l');
    return `<path d="M0 -40V36M-20 -26H20M-40 10Q-36 40 0 40Q36 40 40 10" stroke="${m}" stroke-width="8" fill="none" stroke-linecap="round"/>` + circ(0, -46, 8, 'none', `stroke="${m}" stroke-width="5"`) + `<path d="M-46 6L-36 2L-38 14ZM46 6L36 2L38 14Z" fill="#5a646e"/>`;
  } },
  pebble: { r: [30, 22], h: 0.5, turn: 90, d(u, R) { return ell(0, 0, 30, 22, tone(u, ['#9a9a94', '#b8a890', '#7a7a76'][Math.floor(R() * 3)])) + ell(-8, -8, 10, 5, 'rgba(255,255,255,.3)'); } },
  sailorCap: { r: [50, 50], h: 1, turn: 50, d(u) {
    return circ(0, 0, 50, tone(u, '#f6f1e4')) + circ(0, 0, 36, 'none', 'stroke="#1f3a6a" stroke-width="10"') + circ(0, 0, 20, tone(u, '#ffffff')) + `<path d="M-6 -52L0 -40L6 -52" stroke="#1f3a6a" stroke-width="3" fill="none"/>`;
  } },
  // ---- fair ----
  hoopla: { r: [44, 44], h: 0.3, turn: 0, d(u, R) {
    const col = ['#e0453a', '#3a7ac0', '#f2c13a'][Math.floor(R() * 3)];
    return circ(0, 0, 40, 'none', `stroke="${tone(u, col, 'l')}" stroke-width="9"`) + circ(0, 0, 40, 'none', 'stroke="rgba(255,255,255,.4)" stroke-width="2" stroke-dasharray="20 14"');
  } },
  rosette: { r: [40, 56], h: 0.4, turn: 60, d(u) {
    let s = `<path d="M-14 10L-26 60L-12 52L-4 62L4 14Z M14 10L26 60L12 52L4 62L-4 14Z" fill="#2a5ab0"/>`;
    for (let i = 0; i < 16; i++) s += `<g transform="rotate(${i * 22.5})">${ell(0, -26, 8, 12, i % 2 ? '#3a6ac8' : '#2a5ab0')}</g>`;
    return s + circ(0, 0, 18, tone(u, '#f2d36a')) + star(0, 0, 10, '#c8902a');
  } },
  duck: { r: [44, 34], h: 1, turn: 90, d(u) {
    return ell(4, 4, 40, 28, tone(u, '#f6d23a')) + circ(-24, -12, 18, tone(u, '#f6d23a')) + `<path d="M-40 -12L-56 -8L-40 -2Z" fill="#e8762a"/>` + circ(-28, -18, 3, '#1a1a1e') + `<path d="M10 -6Q30 -14 40 4" stroke="#e0b42a" stroke-width="4" fill="none"/>`;
  } },
  candyFloss: { r: [70, 46], h: 0.9, turn: 90, d(u, R) {
    let s = rect(20, -4, 60, 8, 3, '#f2e6cc');
    for (let i = 0; i < 22; i++) s += circ(-20 + (R() - 0.5) * 60, (R() - 0.5) * 60, 14 + R() * 10, R() < 0.5 ? '#f6b0cc' : '#f8c4d8', 'opacity=".85"');
    return s + ell(-30, -16, 16, 8, 'rgba(255,255,255,.4)');
  } },
  ticketRoll: { r: [60, 30], h: 0.7, turn: 90, d(u) {
    return `<path d="M0 0H70V20H0Z" fill="#e0453a"/>` + [12, 30, 48].map(x => `<path d="M${x} 0V20" stroke="#f6f1e4" stroke-width="1.4" stroke-dasharray="2 2"/>`).join('') + circ(0, 0, 30, tone(u, '#e0453a')) + circ(0, 0, 12, '#f6f1e4') + circ(0, 0, 22, 'none', 'stroke="rgba(0,0,0,.15)" stroke-width="2"');
  } },
  popcorn: { r: [44, 50], h: 1.3, turn: 50, d(u, R) {
    let s = rect(-40, -46, 80, 92, 4, '#f6f1e4');
    for (let x = -40; x < 40; x += 16) s += rect(x, -46, 8, 92, 0, '#e0453a');
    for (let i = 0; i < 20; i++) s += circ(-30 + R() * 60, -36 + R() * 30, 7 + R() * 4, '#fbf2d0', 'stroke="rgba(200,160,60,.5)" stroke-width="1.5"');
    return s;
  } },
  paperScrap: { r: [50, 34], h: 0.12, turn: 90, d(u, R) {
    const pts = []; for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, r = 1 + (R() - 0.5) * 0.4; pts.push([Math.cos(a) * 50 * r, Math.sin(a) * 34 * r]); }
    return `<path d="${P(pts)}" fill="${tone(u, '#ece4d0', 'l')}" stroke="rgba(0,0,0,.08)"/>` + `<path d="M-30 -10H30M-34 4H24M-28 16H20" stroke="rgba(60,60,60,.25)" stroke-width="2"/>`;
  } },
  // ---- museum ----
  ammonite: { r: [42, 40], h: 0.6, turn: 90, d(u) {
    let s = circ(0, 0, 40, tone(u, '#b8a07a')), p = 'M0 0';
    for (let a = 0; a < 16; a += 0.4) { const r = 3 + a * 2.3; p += `L${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`; }
    s += `<path d="${p}" stroke="#7a6444" stroke-width="2.6" fill="none"/>`;
    for (let a = 2; a < 16; a += 0.6) { const r = 3 + a * 2.3; s += `<path d="M${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}L${f(Math.cos(a) * (r + 12))} ${f(Math.sin(a) * (r + 12))}" stroke="rgba(90,70,40,.35)" stroke-width="1.4"/>`; }
    return s;
  } },
  crystal: { r: [40, 36], h: 0.9, turn: 90, d(u) {
    return ell(0, 14, 40, 20, '#8a7a6a') + `<path d="M-20 14L-26 -20L-14 -34L-4 -20L-6 14Z" fill="#b89ad8"/><path d="M-4 14L0 -30L10 -40L20 -26L14 14Z" fill="#9a7ac8"/><path d="M14 14L24 -10L34 -2L28 18Z" fill="#c8b0e8"/>` +
      `<path d="M-14 -34L-10 10M10 -40L6 10" stroke="rgba(255,255,255,.6)" stroke-width="2"/>`;
  } },
  oldCoin: { r: [28, 28], h: 0.3, turn: 90, d(u) { return circ(0, 0, 28, tone(u, '#a8823a')) + circ(0, 0, 22, 'none', 'stroke="rgba(60,40,10,.4)" stroke-width="2" stroke-dasharray="2 2"') + ell(0, 0, 9, 13, 'rgba(60,40,10,.35)') + circ(-8, -10, 4, 'rgba(255,255,220,.6)'); } },
  globe: { r: [52, 52], h: 1.5, turn: 30, d(u) {
    return circ(0, 0, 52, tone(u, '#c8a868')) + circ(0, 0, 44, tone(u, '#5a8ac0')) + `<path d="M-30 -20Q-10 -34 4 -20Q10 0 -6 10Q-24 20 -30 -4Z M10 14Q26 4 34 18Q30 32 16 30Z" fill="#8ab46a"/>` + ell(-16, -18, 14, 6, 'rgba(255,255,255,.4)', 'transform="rotate(-35 -16 -18)"');
  } },
  arrowhead: { r: [30, 20], h: 0.3, turn: 90, d(u) { return `<path d="M-30 0L20 -20L30 0L20 20Z" fill="${tone(u, '#5a5a62', 'l')}"/>` + `<path d="M-24 0L22 -12M-10 -6L8 6" stroke="rgba(255,255,255,.3)" stroke-width="2"/>`; } },
  vase: { r: [44, 44], h: 1.4, turn: 0, d(u) {
    return circ(0, 0, 44, tone(u, '#c86a3a')) + circ(0, 0, 34, 'none', 'stroke="#2a1a0a" stroke-width="4" stroke-dasharray="8 6"') + circ(0, 0, 18, tone(u, '#8a3a1a')) + circ(0, 0, 12, '#2a1a0a');
  } },
  tooth: { r: [40, 14], h: 0.4, turn: 90, d(u) { return `<path d="M-40 -12Q20 -16 40 0Q20 16 -40 12Q-46 0 -40 -12Z" fill="${tone(u, '#efe2c0', 'l')}"/>` + `<path d="M-30 -4Q10 -8 30 0" stroke="rgba(150,120,60,.35)" stroke-width="2" fill="none"/>`; } },
  // a monarch (orange): a blue one read as the museum's blue library card
  butterfly: { r: [44, 36], h: 0.2, turn: 90, d(u) {
    return ell(-20, -12, 22, 18, tone(u, '#e8862a', 'l')) + ell(20, -12, 22, 18, tone(u, '#e8862a', 'l')) + ell(-16, 16, 15, 13, tone(u, '#c0561a', 'l')) + ell(16, 16, 15, 13, tone(u, '#c0561a', 'l')) +
      [[-24, -14], [24, -14]].map(([x, y]) => circ(x, y, 6, '#1a1a1e') + circ(x, y, 3, '#f6f1e4')).join('') + ell(0, 0, 4, 22, '#1a1a1e') + `<path d="M-2 -20L-10 -34M2 -20L10 -34" stroke="#1a1a1e" stroke-width="1.4"/>`;
  } },
  bone: { r: [56, 18], h: 0.5, turn: 90, d(u) { const c = tone(u, '#efe6d2', 'l'); return rect(-44, -8, 88, 16, 6, c) + circ(-46, -9, 10, c) + circ(-46, 9, 10, c) + circ(46, -9, 10, c) + circ(46, 9, 10, c); } },
  velvet: { r: [100, 70], h: 0.12, turn: 30, d(u) { return rect(-100, -70, 200, 140, 6, tone(u, '#7a1e2e', 'l')) + rect(-92, -62, 184, 124, 4, 'none', 'stroke="#d6a846" stroke-width="3"'); } },
  museumLabel: { r: [54, 30], h: 0.12, turn: 90, d(u) { return rect(-54, -30, 108, 60, 3, tone(u, '#f6f1e4', 'l'), 'stroke="rgba(0,0,0,.15)"') + rect(-46, -20, 70, 6, 2, 'rgba(60,60,60,.4)') + rect(-46, -6, 90, 3, 1, 'rgba(60,60,60,.25)') + rect(-46, 4, 80, 3, 1, 'rgba(60,60,60,.25)'); } },
  // ---- library ----
  bookmark: { r: [60, 14], h: 0.1, turn: 90, d(u) { return `<path d="M-60 -12H60V12H-60L-48 0Z" fill="${tone(u, '#2a6a5a', 'l')}"/>` + `<path d="M60 0l18 6" stroke="#d6a846" stroke-width="3"/>`; } },
  inkwell: { r: [36, 36], h: 1.1, turn: 0, d(u) { return circ(0, 0, 36, `url(#${u}-glass)`) + circ(0, 0, 26, '#1a1a3a') + circ(0, 0, 14, tone(u, '#d6a846')) + circ(-12, -14, 5, 'rgba(255,255,255,.7)'); } },
  envelope: { r: [56, 36], h: 0.15, turn: 90, d(u, R) { return envelopeArt(u, ['#f6f1e4', '#e8eef6', '#f6ecd8'][Math.floor(R() * 3)]); } },
  notebook: { r: [56, 44], h: 0.4, turn: 80, d(u) {
    let s = rect(-56, -44, 112, 88, 4, tone(u, '#c8502a', 'l'));
    for (let y = -38; y < 44; y += 10) s += circ(-52, y, 3, '#9aa4ae', 'stroke="#5a646e"');
    return s + rect(-30, -14, 60, 28, 3, '#f6f1e4', 'opacity=".85"') + rect(48, -44, 4, 88, 0, '#2a2a2e');
  } },
  teaCup: { r: [48, 42], h: 1.2, turn: 40, d(u) {
    return circ(0, 0, 48, tone(u, '#f6f1e4')) + circ(0, 0, 48, 'none', 'stroke="#3a7ac0" stroke-width="3" stroke-dasharray="6 6"') + circ(0, 0, 34, tone(u, '#f6f1e4')) + circ(0, 0, 28, tone(u, '#a8642a')) + rect(30, -6, 20, 12, 6, '#f6f1e4', 'stroke="rgba(0,0,0,.15)"');
  } },
  redBall: { r: [30, 30], h: 1, turn: 0, d(u) { return circ(0, 0, 30, tone(u, '#d6302a')) + ell(-10, -12, 9, 5, 'rgba(255,255,255,.6)', 'transform="rotate(-35 -10 -12)"'); } },
  // ---- garden ----
  flowerPot: { r: [48, 48], h: 1.4, turn: 0, d(u, R) {
    let s = circ(0, 0, 48, tone(u, '#c8643a')) + circ(0, 0, 38, '#5a3a20');
    for (let i = 0; i < 5; i++) { const a = i * 1.256 + R(); s += ell(Math.cos(a) * 16, Math.sin(a) * 16, 18, 8, `url(#${u}-leaf)`, `transform="rotate(${f(a * 57.3)} ${f(Math.cos(a) * 16)} ${f(Math.sin(a) * 16)})"`); }
    return s + circ(0, 0, 8, '#e0453a');
  } },
  trowel: { r: [80, 24], h: 0.4, turn: 90, d(u) { return rect(-80, -7, 50, 14, 7, tone(u, '#3a7a3a', 'l')) + rect(-32, -3, 20, 6, 2, '#9aa4ae') + `<path d="M-14 -20Q40 -24 62 0Q40 24 -14 20Z" fill="${tone(u, '#b9c1c8', 'l')}"/>` + `<path d="M-10 0H52" stroke="rgba(0,0,0,.2)" stroke-width="2"/>`; } },
  seedPacket: { r: [40, 54], h: 0.15, turn: 90, d(u, R) {
    const col = ['#e0453a', '#f2c13a', '#c85aa8'][Math.floor(R() * 3)];
    return rect(-40, -54, 80, 108, 3, tone(u, '#f6f1e4', 'l'), 'stroke="rgba(0,0,0,.12)"') + rect(-34, -46, 68, 64, 2, '#bde0f2') + circ(0, -14, 20, col) + circ(0, -14, 7, '#f2d36a') + `<path d="M0 6V18" stroke="#5a8a2a" stroke-width="4"/>` + rect(-30, 30, 60, 5, 2, 'rgba(60,60,60,.35)');
  } },
  wateringCan: { r: [80, 50], h: 1.4, turn: 50, d(u) {
    return `<path d="M30 -10L90 -44" stroke="${tone(u, '#4a9a6a', 'l')}" stroke-width="10" stroke-linecap="round"/>` + ell(96, -48, 10, 7, '#3a7a5a') + rect(-56, -44, 96, 88, 22, tone(u, '#4a9a6a', 'l')) + `<path d="M-50 -30Q-10 -70 30 -30" stroke="#3a7a5a" stroke-width="7" fill="none"/>` + circ(-6, 0, 20, '#3a7a5a') + ell(-30, -22, 14, 6, 'rgba(255,255,255,.3)');
  } },
  carrot: { r: [66, 16], h: 0.6, turn: 90, d(u) { return `<path d="M-50 -14Q20 -10 66 0Q20 10 -50 14Z" fill="${tone(u, '#e8772a', 'l')}"/>` + [-30, -10, 10, 30].map(x => `<path d="M${x} -8l4 6" stroke="rgba(150,60,10,.5)" stroke-width="2"/>`).join('') + `<path d="M-50 -4L-80 -18M-50 0L-84 0M-50 4L-80 18" stroke="#4e8f2f" stroke-width="5" stroke-linecap="round"/>`; } },
  tomato: { r: [36, 34], h: 1, turn: 90, d(u) { return circ(0, 0, 34, tone(u, '#d6302a')) + star(0, -2, 13, '#3f7f2a') + ell(-12, -12, 9, 5, 'rgba(255,255,255,.5)', 'transform="rotate(-35 -12 -12)"'); } },
  snail: { r: [44, 30], h: 0.8, turn: 90, d(u) {
    let p = 'M8 0'; for (let a = 0; a < 12; a += 0.4) { const r = 2 + a * 2; p += `L${f(8 + Math.cos(a) * r)} ${f(-2 + Math.sin(a) * r)}`; }
    return `<path d="M-44 14Q-40 0 -28 4L30 14Q40 20 30 24H-40Z" fill="#c8b08a"/>` + `<path d="M-38 4L-44 -12M-32 4L-34 -14" stroke="#c8b08a" stroke-width="3"/>` + circ(8, -2, 26, tone(u, '#a8642a')) + `<path d="${p}" stroke="#5a3414" stroke-width="2.4" fill="none"/>`;
  } },
  ladybird: { r: [20, 18], h: 0.5, turn: 90, d(u) { return circ(-14, 0, 8, '#1a1a1e') + ell(4, 0, 18, 16, tone(u, '#d6302a')) + `<path d="M-12 0H22" stroke="#1a1a1e" stroke-width="2"/>` + [[0, -8], [10, 7], [-2, 8], [12, -6]].map(([x, y]) => circ(x, y, 3, '#1a1a1e')).join(''); } },
  twine: { r: [34, 34], h: 0.9, turn: 90, d(u) {
    let s = circ(0, 0, 34, tone(u, '#c8a868'));
    for (let i = -3; i <= 3; i++) s += `<path d="M${i * 10} -32Q${i * 10 + 14} 0 ${i * 10} 32" stroke="rgba(120,90,40,.4)" stroke-width="2" fill="none"/>`;
    return s + `<path d="M30 14Q60 30 80 10" stroke="#c8a868" stroke-width="3" fill="none"/>`;
  } },
  // ---- town hall ----
  plate: { r: [56, 56], h: 0.5, turn: 0, d(u, R) {
    let s = circ(0, 0, 56, tone(u, '#f6f1e4')) + circ(0, 0, 40, 'none', 'stroke="rgba(0,0,0,.08)" stroke-width="3"');
    if (R() < 0.5) for (let i = 0; i < 8; i++) s += circ(-20 + R() * 40, -20 + R() * 40, 2 + R() * 2, '#d6a35a');
    return s + ell(-20, -24, 14, 6, 'rgba(255,255,255,.6)', 'transform="rotate(-35 -20 -24)"');
  } },
  fork: { r: [66, 10], h: 0.3, turn: 90, d(u) { return rect(-66, -5, 80, 10, 5, tone(u, '#b9c1c8', 'l')) + `<path d="M14 -8H30V8H14Z M30 -8H60M30 -3H60M30 3H60M30 8H60" stroke="#9aa4ae" stroke-width="3"/>`; } },
  donut: { r: [36, 36], h: 0.8, turn: 90, d(u, R) {
    let s = circ(0, 0, 36, tone(u, '#d6a35a')) + `<path d="${P(Array.from({ length: 16 }, (_, i) => { const a = i / 16 * 6.283, r = 30 + (i % 2 ? 2 : -2); return [Math.cos(a) * r, Math.sin(a) * r]; }))}" fill="#f2a6c0"/>` + circ(0, 0, 11, '#7a4e26');
    for (let i = 0; i < 12; i++) { const a = R() * 6.28, r = 16 + R() * 10; s += rect(Math.cos(a) * r, Math.sin(a) * r, 5, 2, 1, ['#fff', '#3a7ac0', '#f2d36a'][i % 3], `transform="rotate(${f(R() * 180)} ${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)})"`); }
    return s;
  } },
  candleDecoy: { r: [44, 6], h: 0.2, turn: 90, d(u) { return rect(-44, -5, 88, 10, 3, tone(u, '#f6f1e4', 'l')) + `<path d="M44 0H52" stroke="#3a3a3a" stroke-width="2"/>`; } },
  crayon: { r: [52, 7], h: 0.2, turn: 90, d(u, R) {
    const col = ['#3a7ac0', '#6aa23a', '#c85aa8', '#e8762a'][Math.floor(R() * 4)];
    return rect(-52, -6, 88, 12, 2, tone(u, col, 'l')) + `<path d="M36 -6L54 0L36 6Z" fill="${col}"/>` + rect(-30, -6, 40, 12, 0, 'rgba(255,255,255,.3)');
  } },
  // ---- the clues ----
  ribbon: { r: [56, 22], h: 0.15, turn: 90, d(u) { return ribbonArt(u, '#d6302a'); } },
  ribbonBlue: { r: [56, 22], h: 0.15, turn: 90, d(u) { return ribbonArt(u, '#3a7ac0'); } },
  ribbonGreen: { r: [56, 22], h: 0.15, turn: 90, d(u) { return ribbonArt(u, '#4a9a3a'); } },
  ribbonYellow: { r: [56, 22], h: 0.15, turn: 90, d(u) { return ribbonArt(u, '#e8b82a'); } },
  candle: { r: [46, 7], h: 0.2, turn: 90, d(u) {
    let s = rect(-46, -6, 82, 12, 3, '#f6f1e4');
    for (let x = -42; x < 34; x += 12) s += `<path d="M${x} -6L${x + 8} 6" stroke="#e0453a" stroke-width="4"/>`;
    return s + `<path d="M36 0H44" stroke="#3a3a3a" stroke-width="2.4"/>` + rect(-46, -6, 82, 3, 2, 'rgba(255,255,255,.5)');
  } },
  brassKey: { r: [56, 30], h: 0.3, turn: 90, d(u) { return keyArt(u, `url(#${u}-brassL)`, true); } },
  silverKey: { r: [56, 18], h: 0.3, turn: 90, d(u) { return keyArt(u, `url(#${u}-steel)`, false); } },
  plainKey: { r: [56, 18], h: 0.3, turn: 90, d(u) { return keyArt(u, `url(#${u}-brassL)`, false); } },
  silverKeyTag: { r: [56, 30], h: 0.3, turn: 90, d(u) { return keyArt(u, `url(#${u}-steel)`, true); } },
  blueFeather: { r: [62, 18], h: 0.1, turn: 90, d(u) { return featherArt(u, '#2a6ac8', '#123a7a'); } },
  greyFeather: { r: [62, 18], h: 0.1, turn: 90, d(u) { return featherArt(u, '#9aa0a6', '#5a6066'); } },
  whiteFeather: { r: [62, 18], h: 0.1, turn: 90, d(u) { return featherArt(u, '#f4f2ec', '#9a9890'); } },
  mapPiece: { r: [52, 36], h: 0.12, turn: 90, d(u) {
    const pts = [[-52, -30], [-10, -36], [8, -28], [52, -34], [44, -6], [52, 14], [40, 36], [0, 30], [-20, 36], [-50, 30], [-44, 4]];
    return `<path d="${P(pts)}" fill="${tone(u, '#e8cf8a', 'l')}" stroke="rgba(120,80,30,.4)"/>` + `<path d="M-40 20Q-20 -10 0 4T40 -20" stroke="#8a4a2a" stroke-width="2.4" stroke-dasharray="4 4" fill="none"/>` +
      `<path d="M34 -24l8 8M42 -24l-8 8" stroke="#b8302a" stroke-width="3"/>` + `<path d="M-36 -20Q-30 -8 -20 -14" stroke="#5a8ac0" stroke-width="5" fill="none" opacity=".7"/>`;
  } },
  // bold royal blue, a yellow band, a white open book and a white barcode:
  // nothing else on the museum table looks like it
  libraryCard: { r: [54, 34], h: 0.12, turn: 90, d(u) {
    return rect(-54, -34, 108, 68, 6, tone(u, '#1d5fd6', 'l'), 'stroke="#0c357f" stroke-width="2"') + rect(-54, -34, 108, 13, 5, '#f2c13a') + rect(-54, -24, 108, 3, 0, '#f2c13a') +
      `<path d="M-42 -8Q-32 -13 -22 -8V18Q-32 13 -42 18Z M-22 -8Q-12 -13 -2 -8V18Q-12 13 -22 18Z" fill="#ffffff"/>` + `<path d="M-22 -8V18" stroke="#0c357f" stroke-width="1.6"/>` +
      [8, 12, 15, 20, 23, 27, 31, 34, 38, 42].map((x, i) => rect(x, -6, i % 3 ? 2 : 3.2, 24, 0, '#ffffff')).join('') + rect(-50, -30, 100, 4, 2, 'rgba(255,255,255,.35)');
  } },
  // decoy: a dull sage green members' card with grey lines, no picture
  greenCard: { r: [54, 34], h: 0.12, turn: 90, d(u) { return rect(-54, -34, 108, 68, 5, tone(u, '#8ab88a', 'l'), 'stroke="rgba(0,0,0,.15)"') + rect(-40, -16, 70, 5, 2, 'rgba(0,0,0,.3)') + rect(-40, 0, 60, 4, 2, 'rgba(0,0,0,.25)') + rect(-40, 12, 40, 4, 2, 'rgba(0,0,0,.25)'); } },
  // the dog's ball: a fuzzy yellow-green tennis ball with white seams and
  // tooth marks (a red ball was lost among the apples and red balls)
  dogBall: { r: [30, 30], h: 1, turn: 90, d(u, R) {
    let s = circ(0, 0, 30, tone(u, '#cde03a'));
    for (let i = 0; i < 40; i++) { const a = R() * 6.28, r = R() * 27; s += circ(Math.cos(a) * r, Math.sin(a) * r, 0.9, 'rgba(255,255,230,.55)'); }
    s += `<path d="M-27 -12Q-6 -4 -12 27M27 12Q6 4 12 -27" stroke="#fbfbee" stroke-width="4.5" fill="none" stroke-linecap="round"/>`;
    s += [[-6, -16], [10, 14], [16, -6]].map(([x, y]) => `<path d="M${x - 4} ${y}l3 -3l3 3l3 -3" stroke="rgba(60,70,10,.6)" stroke-width="1.6" fill="none"/>`).join('');
    return s + ell(-10, -13, 9, 4, 'rgba(255,255,255,.5)', 'transform="rotate(-35 -10 -13)"');
  } },
  starEnvelope: { r: [56, 36], h: 0.15, turn: 90, d(u) { return envelopeArt(u, '#f6f1e4') + star(0, 6, 14, `url(#${u}-brass)`) + star(0, 6, 14, 'none').replace('fill="none"', 'fill="none" stroke="rgba(120,80,10,.6)" stroke-width="1.4"'); } },
  // the birthday cake: chocolate, a white piped ring and five LIT candles
  // (flames + glow): no cupcake, donut or cookie on the table has flames
  miniCake: { r: [42, 42], h: 1.2, turn: 0, d(u) {
    let s = circ(0, 0, 42, tone(u, '#6e3e1e')) + circ(0, 0, 36, 'none', 'stroke="#fbf2e6" stroke-width="6" stroke-dasharray="6 5"') + circ(0, 0, 30, tone(u, '#86502a'));
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + i * 2 * Math.PI / 5, x = Math.cos(a) * 17, y = Math.sin(a) * 17;
      s += circ(x, y, 11, 'rgba(255,214,90,.35)') + circ(x, y, 3.5, ['#3a7ac0', '#e0453a', '#6aa23a', '#c85aa8', '#f2c13a'][i]) +
        `<path d="M${f(x)} ${f(y - 11)}Q${f(x + 5)} ${f(y - 3)} ${f(x)} ${f(y + 1)}Q${f(x - 5)} ${f(y - 3)} ${f(x)} ${f(y - 11)}Z" fill="#ffb21f"/>` + circ(x, y - 4, 2, '#fff3b0');
    }
    return s;
  } },
  // the intro / ending: an empty cake stand with crumbs, a big birthday cake
  cakeStand: { r: [80, 80], h: 1, turn: 0, d(u, R) {
    let s = circ(0, 0, 80, `url(#${u}-glass)`) + circ(0, 0, 70, tone(u, '#f6f1e4')) + circ(0, 0, 70, 'none', 'stroke="rgba(0,0,0,.08)" stroke-width="4"');
    for (let i = 0; i < 26; i++) { const a = R() * 6.28, r = R() * 56; s += circ(Math.cos(a) * r, Math.sin(a) * r, 1.5 + R() * 3, R() < 0.5 ? '#d6a35a' : '#f2a6c0'); }
    return s + `<path d="M-30 20Q-10 30 10 18" stroke="#f2a6c0" stroke-width="4" fill="none" stroke-linecap="round"/>`;
  } },
  bigCake: { r: [110, 110], h: 1.6, turn: 0, d(u) {
    let s = circ(0, 0, 110, tone(u, '#f6f1e4')) + circ(0, 0, 96, tone(u, '#f6c8da')) + circ(0, 0, 96, 'none', 'stroke="#fbf2f6" stroke-width="8" stroke-dasharray="10 8"');
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = Math.cos(a) * 58, y = Math.sin(a) * 58; s += circ(x, y, 9, `url(#${u}-red)`); }
    for (let i = 0; i < 7; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / 7, x = Math.cos(a) * 30, y = Math.sin(a) * 30; s += circ(x, y, 6, ['#3a7ac0', '#f2c13a', '#e0453a', '#6aa23a', '#c85aa8', '#3aa0c8', '#e8762a'][i]) + circ(x - 2, y - 3, 6, '#ffd23a', 'opacity=".85"') + circ(x - 2, y - 3, 12, '#ffe8a0', 'opacity=".3"'); }
    return s + `<path d="M-40 -70Q0 -84 40 -70" stroke="#fff" stroke-width="5" fill="none" opacity=".6" stroke-linecap="round"/>`;
  } }
});

// the ticket's printed engine must stay almost uncovered
Object.assign(ITEMS.ticket, { feature: [-0.45, 0.85], featureMax: 0.2 });

// big flat things that only exist as photos (sprites.js, the 1024 px sheets):
// they cover the wood under the rest. d() is a plain fallback shape.
const photoOnly = (rx, ry, h, turn, col) => ({ r: [rx, ry], h, turn, d() { return rect(-rx, -ry, 2 * rx, 2 * ry, 8, col); } });
Object.assign(ITEMS, {
  cuttingBoard: photoOnly(92, 52, 0.25, 40, '#b88a52'),
  bakingTray: photoOnly(88, 62, 0.2, 30, '#b8b8b4'),
  teaTowel: photoOnly(60, 74, 0.12, 40, '#ece8dc'),
  breadBasket: photoOnly(76, 76, 0.6, 90, '#c09050'),
  paperBag: photoOnly(56, 78, 0.15, 40, '#c49a68'),
  apron: photoOnly(66, 82, 0.12, 30, '#2a3048'),
  coat: photoOnly(70, 84, 0.3, 30, '#a87c50'),
  holdall: photoOnly(92, 64, 0.8, 40, '#7a4a2a'),
  openBook: photoOnly(92, 62, 0.2, 40, '#f2ead6'),
  blotter: photoOnly(92, 68, 0.1, 30, '#2e5a3a'),
  tablecloth: photoOnly(80, 70, 0.1, 40, '#f4f2ec'),
  beachTowel: photoOnly(84, 54, 0.15, 40, '#3a7ac0'),
  sunHat: photoOnly(78, 78, 0.5, 90, '#d6b070'),
  crate: photoOnly(86, 62, 0.8, 30, '#d6b888'),
  seedTray: photoOnly(84, 58, 0.5, 30, '#2a2a2a')
});

// ---- colour variety -------------------------------------------------------------------
// Made things whose colour could be anything: on every table each gets its
// own hue from PAINT_HUES (so the pile is not all one palette). Natural
// things (bread, fruit, shells) keep their real colours, only a little
// brighter (BOOST). Clues and their look-alikes are never recoloured.
const PAINT = ['suitcase', 'umbrella', 'gloves', 'thermos', 'scarf', 'pen', 'frisbee', 'juiceBox', 'toyCar', 'bucket', 'cap', 'waterBottle',
  'mask', 'partyHat', 'blower', 'buoy', 'notebook', 'bookmark', 'teaCup', 'wateringCan', 'trowel', 'cup', 'sugarJar', 'measuringCup',
  'pipingBag', 'blanket', 'velvet', 'tissue', 'kite', 'lollipop', 'sailorCap', 'book', 'giftBox', 'balloon', 'hoopla', 'streamer'];
PAINT.forEach(k => { if (ITEMS[k]) ITEMS[k].paint = true; });
const PAINT_HUES = [0, 24, 46, 95, 140, 178, 205, 232, 270, 300, 330];   // red .. pink, evenly round the wheel
const PAINT_SAT = 0.72;                  // painted things at least this saturated
const PAINT_L = [0.34, 0.6];             // ...and in this lightness range (reads on the wood)
const BOOST = 1.2;                       // natural things: saturation x this
const NEUTRAL = 0.14;                    // colours with less chroma (white, cream, grey, black) stay as they are
const AVOID = 40;                        // painted hues keep this far (deg) from the clue's hue

function toHsl(hex) {
  const n = parseInt(hex.slice(1), 16), r = (n >> 16 & 255) / 255, g = (n >> 8 & 255) / 255, b = (n & 255) / 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), c = mx - mn, l = (mx + mn) / 2;
  let h = 0;
  if (c) h = mx === r ? ((g - b) / c + 6) % 6 : mx === g ? (b - r) / c + 2 : (r - g) / c + 4;
  return [h * 60, c ? c / (1 - Math.abs(2 * l - 1)) : 0, l, c];
}
function fromHsl(h, s, l) {
  h = ((h % 360) + 360) % 360;
  const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = l - c / 2;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return '#' + [r, g, b].map(v => Math.round(DK.clamp(v + m, 0, 1) * 255).toString(16).padStart(2, '0')).join('');
}
// every #rrggbb in a drawing, and every tone() gradient, through fn
function mapColours(u, svg, fn) {
  const toneRe = new RegExp(`url\\(#${u}-([rl])([0-9a-f]{6})\\)`, 'g');
  return svg.replace(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z-])/g, m => fn(m.toLowerCase()))
    .replace(toneRe, (m, k, hx) => tone(u, fn('#' + hx), k));
}
// the main hue of a drawing: its first coloured tone(), else its first coloured literal
function hueOf(u, svg) {
  const toneRe = new RegExp(`url\\(#${u}-[rl]([0-9a-f]{6})\\)`, 'g');
  const all = [...svg.matchAll(toneRe)].map(m => '#' + m[1]).concat([...svg.matchAll(/#[0-9a-fA-F]{6}(?![0-9a-zA-Z-])/g)].map(m => m[0].toLowerCase()));
  for (const hx of all) { const [h, , , c] = toHsl(hx); if (c >= NEUTRAL) return h; }
  return null;
}
// repaint a made thing to a new main hue (other hues on it turn along)
function paint(u, svg, hue) {
  const h0 = hueOf(u, svg);
  if (h0 === null) return svg;
  return mapColours(u, svg, hx => {
    const [h, s, l, c] = toHsl(hx);
    return c < NEUTRAL ? hx : fromHsl(h + hue - h0, Math.min(0.92, Math.max(PAINT_SAT, s)), DK.clamp(l, PAINT_L[0], PAINT_L[1]));
  });
}
// natural things: same colours, a little stronger
function brighten(u, svg) {
  return mapColours(u, svg, hx => { const [h, s, l, c] = toHsl(hx); return c < NEUTRAL ? hx : fromHsl(h, Math.min(0.95, s * BOOST), l); });
}
// a hue for a painted thing, away from the clue's
function pickHue(R, avoid) {
  const ok = PAINT_HUES.filter(h => avoid == null || Math.min(Math.abs(h - avoid), 360 - Math.abs(h - avoid)) > AVOID);
  return ok[Math.floor(R() * ok.length)];
}

// ---- the ten places ------------------------------------------------------------------
// clue + its size (absolute scale; the others are 1.4-1.9), lookalikes
// (kept empty: nothing on a table may resemble the clue), the things on the table, extras
// that may appear twice, and the flat base layer laid edge to edge. avoid =
// the clue's hue: no made thing on that table is painted near it.
const SETS = {
  bakery: {
    clue: 'ticket', clueSize: 0.64, lookalikes: [],
    items: ['croissant', 'baguette', 'boule', 'roll', 'rollingPin', 'whisk', 'woodSpoon', 'teaspoon', 'butterKnife', 'egg', 'eggShell',
      'flourSack', 'sugarJar', 'cup', 'butterDish', 'cookie', 'cupcake', 'cherries', 'pipingBag', 'measuringCup', 'ovenGlove', 'rosemary',
      'weight', 'cutter', 'honeyJar', 'honeyDipper', 'strawberry', 'cinnamon', 'napkin', 'lemon', 'pastryBrush', 'sugarCubes'],
    extras: ['egg', 'cookie', 'strawberry', 'roll', 'cherries'],
    base: ['cuttingBoard', 'bakingTray', 'teaTowel', 'breadBasket', 'paperBag', 'apron', 'napkin', 'flourSack']
  },
  station: {
    avoid: 0, clue: 'ribbon', clueSize: 0.72, lookalikes: [],
    items: ['suitcase', 'umbrella', 'newspaper', 'pocketWatch', 'gloves', 'bowlerHat', 'postcard', 'sandwich', 'apple', 'thermos', 'scarf',
      'coins', 'glasses', 'pen', 'book', 'cup', 'teaspoon', 'cookie', 'roll', 'lemon', 'sugarCubes', 'mapSheet'],
    extras: ['coins', 'apple', 'pen', 'postcard', 'coins'],
    base: ['coat', 'holdall', 'newspaper', 'mapSheet', 'scarf', 'openBook', 'paperBag']
  },
  park: {
    avoid: 0, clue: 'candle', clueSize: 0.88, lookalikes: [],
    items: ['kite', 'football', 'sunglasses', 'daisy', 'frisbee', 'sandwich', 'apple', 'banana', 'juiceBox', 'toyCar', 'teddy', 'bucket',
      'leaf', 'pinecone', 'book', 'cap', 'waterBottle', 'strawberry', 'cherries', 'cookie', 'napkin'],
    extras: ['leaf', 'daisy', 'pinecone', 'apple', 'leaf'],
    base: ['blanket', 'beachTowel', 'sunHat', 'blanket', 'newspaper', 'teaTowel']
  },
  partyshop: {
    avoid: 45, clue: 'brassKey', clueSize: 0.7, lookalikes: [],
    items: ['balloon', 'mask', 'partyHat', 'garland', 'sweets', 'giftBox', 'lollipop', 'streamer', 'blower', 'cupcake', 'cookie', 'sugarJar',
      'tissue', 'candleDecoy', 'crayon', 'coins', 'scarf'],
    extras: ['sweets', 'balloon', 'giftBox', 'streamer', 'sweets'],
    base: ['tablecloth', 'paperBag', 'tissue', 'napkin', 'tablecloth', 'crate']
  },
  harbour: {
    avoid: 215, clue: 'blueFeather', clueSize: 0.74, lookalikes: [],
    items: ['rope', 'shell', 'starfish', 'fish', 'buoy', 'compass', 'hook', 'crab', 'bottle', 'anchor', 'pebble', 'sailorCap', 'mapSheet',
      'lemon', 'sandwich', 'thermos', 'gloves', 'coins', 'pocketWatch'],
    extras: ['shell', 'pebble', 'fish', 'starfish', 'shell'],
    base: ['net', 'crate', 'mapSheet', 'sunHat', 'net', 'canvas']
  },
  fair: {
    avoid: 45, clue: 'mapPiece', clueSize: 0.66, lookalikes: [],
    items: ['hoopla', 'rosette', 'duck', 'teddy', 'candyFloss', 'ticketRoll', 'popcorn', 'balloon', 'toyCar', 'football', 'blower', 'coins',
      'lollipop', 'sweets', 'mask', 'partyHat', 'streamer', 'juiceBox', 'cap'],
    extras: ['hoopla', 'duck', 'sweets', 'coins', 'hoopla'],
    base: ['blanket', 'crate', 'tablecloth', 'blanket', 'paperBag']
  },
  museum: {
    avoid: 218, clue: 'libraryCard', clueSize: 0.7, lookalikes: [],
    items: ['ammonite', 'crystal', 'oldCoin', 'globe', 'shell', 'starfish', 'arrowhead', 'vase', 'tooth', 'butterfly', 'bone', 'pocketWatch',
      'compass', 'glasses', 'whiteFeather', 'greyFeather', 'pebble', 'book'],
    extras: ['oldCoin', 'arrowhead', 'ammonite', 'tooth', 'oldCoin'],
    base: ['velvet', 'openBook', 'mapSheet', 'blotter', 'crate']
  },
  library: {
    avoid: 68, clue: 'dogBall', clueSize: 0.92, lookalikes: [],
    items: ['book', 'glasses', 'teaCup', 'pen', 'pencil', 'bookmark', 'inkwell', 'envelope', 'notebook', 'cookie', 'pocketWatch', 'receipt',
      'newspaper', 'postcard', 'teaspoon', 'sugarCubes', 'candleDecoy'],
    extras: ['book', 'book', 'pencil', 'bookmark', 'book'],
    base: ['openBook', 'blotter', 'newspaper', 'coat', 'mapSheet', 'openBook']
  },
  garden: {
    avoid: 45, clue: 'starEnvelope', clueSize: 0.62, lookalikes: [],
    items: ['flowerPot', 'trowel', 'wateringCan', 'carrot', 'tomato', 'gloves', 'snail', 'leaf', 'daisy', 'pinecone', 'ladybird',
      'twine', 'pebble', 'apple', 'bucket', 'banana'],
    extras: ['leaf', 'daisy', 'ladybird', 'carrot', 'leaf'],
    base: ['seedTray', 'crate', 'blanket', 'sunHat', 'paperBag', 'seedTray']
  },
  townhall: {
    avoid: 30, clue: 'miniCake', clueSize: 0.8, lookalikes: [],
    items: ['giftBox', 'plate', 'crayon', 'partyHat', 'balloon', 'garland', 'sweets', 'lollipop', 'streamer', 'blower', 'napkin',
      'juiceBox', 'fork', 'strawberry', 'cherries', 'teaspoon', 'candle', 'tissue'],
    extras: ['giftBox', 'plate', 'sweets', 'balloon', 'giftBox'],
    base: ['tablecloth', 'napkin', 'teaTowel', 'tablecloth', 'blanket', 'cuttingBoard']
  }
};

window.DETECTIVE = { TICKET_INK, f, stops, lin, rad, P, ell, rect, circ, star, tone, dynDefs, defs, paint, brighten, pickHue, ITEMS, SETS };
})();
