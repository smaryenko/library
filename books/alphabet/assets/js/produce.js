// FRUITS AND VEGETABLES A-Z: the 52 linocut drawings (300 x 300 viewBox,
// the produce centred near 150, 165) and the letter table. Each drawing is
// a function of a seeded random R (misregistration, speckles) returning SVG;
// colours follow the real fruit and vegetables. Kit: linocut.js.
(function () {
'use strict';
const DK = window.DRAWKIT, LC = window.LINOCUT;
const { PAPER, KEY, f, gouge, dots, block, clipped } = LC;
const PI = Math.PI;

// ---- shape helpers ---------------------------------------------------------------
const P = pts => DK.smoothPath(pts, true);
const rot = (pts, deg, cx, cy) => {
  const a = deg * PI / 180, c = Math.cos(a), s = Math.sin(a);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]);
};
const oval = (cx, cy, rx, ry, deg = 0, n = 28) => rot(DK.ellipse(cx, cy, rx, ry, n), deg, cx, cy);
const lumpy = (R, cx, cy, rx, ry, wob = 0.05, n = 26, deg = 0) => rot(DK.blob(cx, cy, rx, ry, R, n, wob), deg, cx, cy);
// a shape symmetric about x = cx from y0 (t = 0) to y1 (t = 1), half-width w(t)
function prof(cx, y0, y1, w, n = 26) {
  const r = [], l = [];
  for (let i = 0; i <= n; i++) { const t = i / n, y = y0 + (y1 - y0) * t, h = Math.max(0.5, w(t)); r.push([cx + h, y]); l.push([cx - h, y]); }
  return r.concat(l.reverse().slice(1, -1));
}
const sm = DK.smooth, lerp = DK.lerp;
// the usual block-print form: flat colour, a dark side (lower right), a lit
// patch (upper left), gouge cuts round the lit edge, a broken key outline
function form(R, d, o) {
  const { cx, cy, rx, ry } = o;
  let cuts = '';
  for (let k = 0; k < (o.cuts == null ? 5 : o.cuts); k++) {
    const a = PI * (1.08 + k * 0.11), r1 = 0.7, r2 = 0.78;
    cuts += gouge(cx + Math.cos(a) * rx * r1, cy + Math.sin(a) * ry * r1, cx + Math.cos(a + 0.2) * rx * r2, cy + Math.sin(a + 0.2) * ry * r2, o.cutW || 1.8, -2);
  }
  return block(R, `<path d="${d}" fill="${o.col}"/>`) +
    block(R, clipped(d, `<ellipse cx="${f(cx + rx * 0.62)}" cy="${f(cy + ry * 0.58)}" rx="${f(rx * 1.0)}" ry="${f(ry * 1.0)}" fill="${o.dark}"/>` +
      (o.hi ? `<ellipse cx="${f(cx - rx * 0.42)}" cy="${f(cy - ry * 0.4)}" rx="${f(rx * 0.24)}" ry="${f(ry * 0.32)}" transform="rotate(-28 ${f(cx - rx * 0.42)} ${f(cy - ry * 0.4)})" fill="${o.hi}" opacity=".85"/>` : ''))) +
    cuts + (o.extra || '') +
    (o.key === false ? '' : block(R, `<path d="${d}" fill="none" stroke="${KEY}" stroke-width="${o.keyW || 3}" stroke-dasharray="${o.dash || '90 9 140 12 60 8 300'}"/>`));
}
function leaf(x, y, len, w, deg, col, vein = PAPER) {
  const pts = rot(prof(x, y - len, y, t => w * Math.sin(PI * t) * (0.6 + 0.4 * t)), deg, x, y);
  const tip = rot([[x, y - len * 0.92]], deg, x, y)[0];
  return `<path d="${P(pts)}" fill="${col}"/>` + gouge(x, y - 2, tip[0], tip[1], 1.2, 2, vein);
}
const stem = (x1, y1, qx, qy, x2, y2, w, col) => `<path d="M${f(x1)} ${f(y1)}Q${f(qx)} ${f(qy)} ${f(x2)} ${f(y2)}" stroke="${col}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
const circ = (x, y, r, col, extra = '') => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}"${extra}/>`;
const ell = (x, y, rx, ry, col, deg = 0, extra = '') => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(rx)}" ry="${f(ry)}"${deg ? ` transform="rotate(${deg} ${f(x)} ${f(y)})"` : ''} fill="${col}"${extra}/>`;
// a small shaded round (berries, grapes, peas): colour, dark side, paper glint
const bead = (x, y, r, col, dark, glint = true) =>
  circ(x, y, r, col) + `<path d="M${f(x + r * 0.95)} ${f(y - r * 0.2)}A${f(r)} ${f(r)} 0 0 1 ${f(x - r * 0.3)} ${f(y + r * 0.95)}A${f(r * 0.9)} ${f(r * 0.9)} 0 0 0 ${f(x + r * 0.95)} ${f(y - r * 0.2)}Z" fill="${dark}"/>` +
  (glint ? ell(x - r * 0.38, y - r * 0.4, r * 0.22, r * 0.14, PAPER, -35) : '');
// real produce colours
const C = {
  appleRed: '#c9302a', appleDark: '#8e1c1a', appleGold: '#f0b33e', leaf: '#4b8a30', leafDark: '#2f5e22', stem: '#5a3a1e',
  avoSkin: '#2d461c', avoRing: '#9fbf45', avoFlesh: '#dde48c', avoStone: '#7a4826', avoStoneHi: '#a8683a',
  banana: '#f2cf3a', bananaShade: '#c9952a', bananaGreen: '#a9b23c', bananaSpot: '#6b4a1e',
  bananaTip: '#3a2814', bananaStem: '#7d7a34', bananaCrown: '#5e5a2a',
  broc: '#3b7a2b', brocDark: '#22501b', brocStem: '#a3c464', brocBud: '#173812'
};

// a banana along the quadratic curve p0 (crown) -> p1 -> p2 (tip); see banana()
function banana(p0, p1, p2, half) {
  const Cv = t => [(1 - t) * (1 - t) * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0], (1 - t) * (1 - t) * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]];
  const N = t => {
    const dx = 2 * (1 - t) * (p1[0] - p0[0]) + 2 * t * (p2[0] - p1[0]), dy = 2 * (1 - t) * (p1[1] - p0[1]) + 2 * t * (p2[1] - p1[1]);
    const l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l];
  };
  const wid = t => t < 0.1 ? 0.2 : t < 0.42 ? 0.2 + 0.8 * sm(0.1, 0.42, t) : t < 0.86 ? 1 : 1 - 0.55 * sm(0.86, 1, t);
  const at = (t, s) => { const c = Cv(t), n = N(t), w = half * wid(t) * (s > 0 ? 1.08 : 0.92); return [c[0] + n[0] * w * s, c[1] + n[1] * w * s]; };
  const path = (t0, t1, s0, s1, n = 28) => {
    const a = [], b = [];
    for (let i = 0; i <= n; i++) { const t = t0 + (t1 - t0) * i / n; a.push(at(t, s0)); b.push(at(t, s1)); }
    return 'M' + a.concat(b.reverse()).map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  };
  const line = (t0, t1, s, n = 24) => 'M' + Array.from({ length: n + 1 }, (_, i) => at(t0 + (t1 - t0) * i / n, s)).map(p => f(p[0]) + ' ' + f(p[1])).join('L');
  return {
    at, line,
    body: path(0.08, 1, -1, 1), under: path(0.12, 0.99, 0.12, 1), neck: path(0.08, 0.3, -1, 1),
    stalk: path(0, 0.1, -1.6, 1.6, 6), tip: path(0.965, 1.012, -0.9, 0.9, 4), edge: line(0.1, 1, 1)
  };
}
const APPLE = 'M150 92C120 68 62 80 58 142C54 202 96 262 132 258C142 257 146 250 150 250C154 250 158 257 168 258C204 262 246 202 242 142C238 80 180 68 150 92Z';
const AVO = 'M150 40C120 40 104 70 100 110C96 140 70 170 70 210C70 255 108 282 150 282C192 282 230 255 230 210C230 170 204 140 200 110C196 70 180 40 150 40Z';

const D = LC.DRAW;

// ---- A -----------------------------------------------------------------------------
D.apple = R => {
  let g = '';
  for (let k = 0; k < 6; k++) g += gouge(78 + k * 3, 116 + k * 17, 92 + k * 4, 138 + k * 19, 2.2, -6);
  for (let k = 0; k < 4; k++) g += gouge(118 + k * 6, 100 + k * 3, 140 + k * 4, 96 + k * 5, 1.6, -3);
  return block(R, `<path d="${APPLE}" fill="${C.appleRed}"/>`) +
    block(R, `<path d="M198 100C242 124 246 194 210 240C196 252 182 257 170 257C216 210 224 150 198 100Z" fill="${C.appleDark}"/>` +
      `<ellipse cx="104" cy="132" rx="20" ry="34" transform="rotate(-22 104 132)" fill="${C.appleGold}" opacity=".85"/>`) +
    block(R, `<path d="M156 72C170 40 212 36 224 50C206 72 182 80 156 72Z" fill="${C.leaf}"/>` + gouge(162, 70, 214, 50, 1.4, 4)) +
    g + dots(R, 26, 70, 110, 230, 240, 1.8, PAPER, (x, y) => Math.hypot(x - 150, y - 170) < 78) +
    block(R, `<path d="M150 94C150 72 154 58 164 44" stroke="${C.stem}" stroke-width="8" fill="none" stroke-linecap="round"/>` +
      `<path d="M62 150C60 196 92 246 128 254" stroke="${KEY}" stroke-width="4.5" fill="none" stroke-linecap="round"/>` +
      `<path d="M238 136C236 108 214 88 186 86" stroke="${KEY}" stroke-width="3.5" fill="none" stroke-linecap="round"/>`);
};
D.avocado = R => {
  let g = '';
  for (let k = 0; k < 9; k++) { const a = -2.6 + k * 0.33; g += gouge(150 + Math.cos(a) * 58, 196 + Math.sin(a) * 58, 150 + Math.cos(a) * 82, 196 + Math.sin(a) * 86, 1.3, 2); }
  return block(R, `<path d="${AVO}" fill="${C.avoSkin}"/>` + dots(R, 40, 72, 50, 228, 280, 1.4, '#5d7a34', (x, y) => Math.abs(x - 150) > 62 || y < 64 || y > 262)) +
    block(R, `<path d="${AVO}" transform="translate(150 170) scale(.9) translate(-150 -170)" fill="${C.avoRing}"/>`) +
    block(R, `<path d="${AVO}" transform="translate(150 176) scale(.78) translate(-150 -176)" fill="${C.avoFlesh}"/>`) + g +
    block(R, `<circle cx="150" cy="200" r="44" fill="${C.avoStone}"/>` + `<path d="M118 186A36 36 0 0 1 156 160A44 44 0 0 0 118 186Z" fill="${C.avoStoneHi}"/>` +
      gouge(124, 182, 146, 166, 2.4, -4) + gouge(170, 226, 184, 208, 1.5, 3)) +
    block(R, `<path d="${AVO}" fill="none" stroke="${KEY}" stroke-width="3" stroke-dasharray="70 10 120 8 200 12"/>`);
};
// ---- B -----------------------------------------------------------------------------
D.banana = R => {
  const one = (p0, p1, p2, half, seed) => {
    const B = banana(p0, p1, p2, half);
    const r = DK.rng(seed);
    let cuts = '';
    for (let k = 0; k < 3; k++) cuts += `<path d="${B.line(0.3 + k * 0.03, 0.86 - k * 0.04, -0.62 + k * 0.16)}" stroke="${PAPER}" stroke-width="${f(2.2 - k * 0.5)}" fill="none" stroke-linecap="round"/>`;
    let spots = '';
    for (let i = 0; i < 9; i++) { const [x, y] = B.at(0.35 + r() * 0.5, -0.5 + r() * 1.1); spots += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(1.4 + r() * 1.8)}" ry="${f(1 + r() * 1.2)}" fill="${C.bananaSpot}"/>`; }
    return block(R, `<path d="${B.body}" fill="${C.banana}"/>`) +
      block(R, `<path d="${B.under}" fill="${C.bananaShade}"/>` + `<path d="${B.neck}" fill="${C.bananaGreen}" opacity=".9"/>`) +
      cuts + spots +
      block(R, `<path d="${B.stalk}" fill="${C.bananaStem}"/>` + `<path d="${B.tip}" fill="${C.bananaTip}"/>` +
        `<path d="${B.line(0.16, 0.97, 0.12)}" stroke="${KEY}" stroke-width="1.6" fill="none" stroke-dasharray="40 6 70 9 200" opacity=".8"/>` +
        `<path d="${B.edge}" stroke="${KEY}" stroke-width="3.2" fill="none" stroke-dasharray="120 9 90 7 400"/>`);
  };
  return one([70, 74], [120, 250], [262, 150], 27, 5) +
    one([66, 82], [92, 268], [244, 214], 30, 9) +
    block(R, `<path d="M46 60L82 52L90 84L60 94Z" fill="${C.bananaCrown}"/><path d="M48 62L80 55" stroke="${KEY}" stroke-width="2.4"/>` + gouge(56, 70, 80, 64, 1.4, 1));
};
D.broccoli = R => {
  const F = [[110, 112, 40], [150, 92, 42], [192, 112, 40], [88, 152, 33], [212, 152, 33], [128, 142, 40], [172, 142, 40], [150, 166, 32]];
  const inF = (x, y) => F.some(([a, b, r]) => Math.hypot(x - a, y - b) < r - 4);
  const flor = F.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.broc}"/>`).join('');
  const dark = F.map(([x, y, r]) => `<circle cx="${x + r * 0.22}" cy="${y + r * 0.26}" r="${f(r * 0.62)}" fill="${C.brocDark}"/>`).join('');
  const g = F.map(([x, y, r]) => gouge(x - r * 0.62, y - r * 0.2, x - r * 0.1, y - r * 0.66, 2, -r * 0.2)).join('');
  return block(R, `<path d="M128 166L116 272Q150 286 184 272L172 166Z" fill="${C.brocStem}"/>` +
      `<path d="M136 196L104 168M164 196L196 168" stroke="${C.brocStem}" stroke-width="12" stroke-linecap="round"/>`) +
    gouge(140, 200, 136, 262, 1.6, 2) + gouge(158, 204, 162, 266, 1.6, -2) +
    block(R, flor) + block(R, dark) + g +
    block(R, dots(R, 120, 50, 50, 250, 200, 2.4, C.brocBud, inF) +
      `<path d="M118 270Q150 284 182 270" stroke="${KEY}" stroke-width="3" fill="none"/>`);
};
// ---- C -----------------------------------------------------------------------------
D.cherry = R => {
  const one = (x, y, r) => {
    const d = P(lumpy(R, x, y, r, r * 0.94, 0.02));
    return form(R, d, { cx: x, cy: y, rx: r, ry: r, col: '#b0182c', dark: '#640c1c', hi: '#e2525a', cuts: 3 }) +
      block(R, ell(x + 2, y - r * 0.86, 5, 3, '#5a1410'));
  };
  return block(R, stem(102, 168, 120, 90, 168, 58, 5, '#6b7a2a') + stem(196, 188, 190, 110, 168, 58, 5, '#6b7a2a')) +
    block(R, leaf(170, 60, 70, 20, 62, C.leaf)) +
    one(100, 206, 50) + one(198, 222, 52);
};
D.carrot = R => {
  const w = t => t < 0.06 ? 36 * Math.sqrt(t / 0.06) : 36 * Math.pow(1 - (t - 0.06) / 0.94, 1.15) + 1;
  const pts = rot(prof(150, 96, 290, w), -28, 150, 190);
  const d = P(pts);
  let tops = '';
  for (let k = 0; k < 5; k++) tops += stem(140 + k * 4, 108, 110 + k * 22 - 20, 60 - k * 4, 96 + k * 26, 22 + (k % 2) * 16, 4, '#4e8f2f');
  let fr = '';
  for (let k = 0; k < 18; k++) { const x = 90 + R() * 120, y = 18 + R() * 60; fr += leaf(x, y + 16, 18, 5, -40 + R() * 80, k % 2 ? '#4e8f2f' : '#3b7425'); }
  return block(R, tops + fr) +
    form(R, d, { cx: 165, cy: 175, rx: 40, ry: 90, col: '#e8772a', dark: '#b8501c', hi: '#f6a760', cuts: 0,
      extra: Array.from({ length: 9 }, (_, k) => {
        const t = 0.12 + k * 0.09, [[x, y]] = rot([[150 + (k % 2 ? 1 : -1) * w(t) * 0.75, 96 + 194 * t]], -28, 150, 190);
        const [[x2, y2]] = rot([[150 + (k % 2 ? 1 : -1) * w(t) * 0.15, 96 + 194 * t + 3]], -28, 150, 190);
        return gouge(x, y, x2, y2, 1.4, 1.5);
      }).join('') });
};
// ---- D -----------------------------------------------------------------------------
D.date = R => {
  const one = (x, y, deg) => {
    const pts = oval(x, y, 30, 56, deg), d = P(pts);
    let wr = '';
    for (let k = 0; k < 5; k++) {
      const [[a, b], [c, e]] = rot([[x - 18 + R() * 10, y - 40 + k * 18], [x + 6 + R() * 10, y - 34 + k * 18 + R() * 6]], deg, x, y);
      wr += gouge(a, b, c, e, 1.3, 3);
    }
    return form(R, d, { cx: x, cy: y, rx: 30, ry: 56, col: '#7a3e1c', dark: '#4a220e', hi: '#b06a36', cuts: 2, extra: wr }) +
      block(R, ell(...rot([[x, y - 54]], deg, x, y)[0], 8, 5, '#c9a56a', deg));
  };
  return one(96, 176, -18) + one(204, 176, 16) + one(150, 196, 2);
};
D.daikon = R => {
  const w = t => t < 0.05 ? 34 * Math.sqrt(t / 0.05) : 34 * (1 - 0.35 * t) * (t > 0.85 ? Math.pow((1 - t) / 0.15, 0.6) : 1) + 0.5;
  const pts = rot(prof(150, 100, 292, w), -20, 150, 196), d = P(pts);
  let lv = '';
  for (let k = 0; k < 5; k++) lv += leaf(128 + k * 10, 112, 86 - Math.abs(k - 2) * 8, 16, -50 + k * 22, k % 2 ? '#4e8a30' : '#3a7024');
  let hairs = '';
  for (let k = 0; k < 7; k++) {
    const t = 0.3 + k * 0.08, s = k % 2 ? 1 : -1, [[x, y]] = rot([[150 + s * w(t), 100 + 192 * t]], -20, 150, 196);
    hairs += stem(x, y, x + s * 8, y + 2, x + s * 14, y + 8, 1.2, KEY);
  }
  return block(R, lv) +
    form(R, d, { cx: 158, cy: 190, rx: 36, ry: 96, col: '#f4f0e2', dark: '#d9d3bd', hi: '#ffffff', cuts: 0, keyW: 2.6, dash: '200 8 120 10 400',
      extra: block(R, clipped(d, ell(130, 112, 48, 26, '#cfdc9c', -20))) }) + block(R, hairs);
};
// ---- E -----------------------------------------------------------------------------
D.elderberry = R => {
  let st = '', b = '';
  const heads = [];
  for (let k = 0; k < 7; k++) {
    const a = -PI / 2 + (k - 3) * 0.32, x = 150 + Math.sin(a + PI / 2) * 96, y = 150 - Math.cos((k - 3) * 0.32) * 20 + Math.abs(k - 3) * 10;
    st += stem(150, 262, 150 + (x - 150) * 0.4, 200, x, y, 3, '#8a2c48');
    heads.push([x, y]);
  }
  for (const [x, y] of heads) for (let i = 0; i < 9; i++) {
    const bx = x + (R() - 0.5) * 44, by = y - 6 + (R() - 0.5) * 34;
    st += stem(x, y + 4, x, y, bx, by, 1.4, '#8a2c48');
    b += bead(bx, by, 6 + R() * 2, '#3a1a3e', '#1c0c20');
  }
  return block(R, st + leaf(126, 270, 70, 18, -120, C.leaf) + leaf(178, 270, 70, 18, 120, C.leafDark)) + block(R, b);
};
D.eggplant = R => {
  const w = t => Math.pow(Math.sin(PI * t), 0.7) * (20 + 52 * sm(0.05, 0.75, t));
  const pts = rot(prof(150, 70, 285, w), 32, 150, 180), d = P(pts);
  const cal = rot([[136, 64], [164, 64], [176, 92], [160, 84], [150, 104], [140, 84], [124, 92]], 32, 150, 180);
  const top = rot([[150, 30]], 32, 150, 180)[0], base = rot([[150, 64]], 32, 150, 180)[0];
  return form(R, d, { cx: 140, cy: 196, rx: 70, ry: 100, col: '#4a2045', dark: '#2a0f28', hi: '#8a5a8e', cuts: 4 }) +
    block(R, stem(base[0], base[1], top[0] + 4, (top[1] + base[1]) / 2, top[0], top[1], 10, '#5d7f34') + `<path d="${P(cal)}" fill="#5d7f34"/>` +
      gouge(cal[0][0] + 6, cal[0][1] + 6, cal[2][0] - 6, cal[2][1] - 4, 1.4, 2));
};
// ---- F -----------------------------------------------------------------------------
D.fig = R => {
  const w = t => Math.pow(Math.sin(PI * t), 0.65) * (12 + 54 * sm(0.0, 0.7, t));
  const whole = P(prof(98, 84, 250, w)), half = P(prof(206, 104, 262, t => w(t) * 0.95));
  let seeds = '';
  for (let i = 0; i < 60; i++) {
    const t = 0.3 + R() * 0.6, x = 206 + (R() - 0.5) * 1.3 * w(t) * 0.95, y = 104 + 158 * t;
    seeds += ell(x, y, 1.6, 2.6, '#f2d9a0', R() * 180);
  }
  return form(R, whole, { cx: 98, cy: 190, rx: 66, ry: 82, col: '#5a2e4e', dark: '#2e1428', hi: '#8a5a7a', cuts: 4 }) +
    block(R, stem(98, 88, 100, 74, 92, 62, 7, '#6b7a2a')) +
    block(R, `<path d="${half}" fill="#7a4a5e"/>`) +
    block(R, clipped(half, `<path d="${P(prof(206, 112, 254, t => w(t) * 0.82))}" fill="#e2cfa2"/>` +
      `<path d="${P(prof(206, 130, 248, t => w(t) * 0.62))}" fill="#c43a5e"/>` + seeds)) +
    block(R, `<path d="${half}" fill="none" stroke="${KEY}" stroke-width="2.6" stroke-dasharray="100 8 200"/>`);
};
D.fennel = R => {
  const bulb = P([[96, 232], [104, 184], [130, 156], [170, 156], [196, 184], [204, 232], [186, 268], [150, 278], [114, 268]]);
  let st = '', fr = '';
  for (let k = 0; k < 4; k++) {
    const x = 126 + k * 16, tx = 92 + k * 40;
    st += stem(x, 170, x + (tx - x) * 0.3, 110, tx, 50 + Math.abs(k - 1.5) * 10, 11 - k, '#a9c36e');
    for (let i = 0; i < 14; i++) { const fx = tx + (R() - 0.5) * 50, fy = 30 + Math.abs(k - 1.5) * 10 + R() * 40; fr += stem(tx, 52 + Math.abs(k - 1.5) * 10, (tx + fx) / 2, fy + 6, fx, fy, 1.4, '#5e8f30'); }
  }
  let ribs = '';
  for (let k = 0; k < 4; k++) ribs += gouge(116 + k * 22, 180, 112 + k * 26, 262, 1.6, k < 2 ? -6 : 6);
  return block(R, fr) + block(R, st) +
    form(R, bulb, { cx: 150, cy: 222, rx: 56, ry: 58, col: '#e8eed2', dark: '#c9d7a0', hi: '#ffffff', cuts: 0, extra: ribs, keyW: 2.6 }) +
    block(R, ell(150, 280, 34, 5, '#c2b48a'));
};
// ---- G -----------------------------------------------------------------------------
D.grape = R => {
  const rows = [[6, 104], [6, 138], [5, 170], [4, 200], [3, 228], [2, 254]];
  let g = '';
  rows.forEach(([n, y], j) => {
    for (let i = 0; i < n; i++) { const x = 150 + (i - (n - 1) / 2) * 34 + (j % 2 ? 4 : -4); g += bead(x, y, 19, '#5a2a62', '#33143a'); }
  });
  return block(R, leaf(198, 96, 96, 38, 66, C.leaf) + stem(150, 90, 156, 60, 166, 40, 7, '#6b5428')) + block(R, g) +
    block(R, dots(R, 30, 60, 80, 240, 270, 1.2, '#9a7aa6'));
};
D.garlic = R => {
  const d = P([[150, 70], [168, 112], [214, 152], [234, 206], [214, 256], [150, 274], [86, 256], [66, 206], [86, 152], [132, 112]]);
  let cl = '';
  for (const x of [-56, -24, 24, 56]) cl += `<path d="M${150 + x * 0.2} 112Q${150 + x * 1.2} 190 ${150 + x * 0.9} 266" stroke="#c6b8a0" stroke-width="2.4" fill="none"/>`;
  let roots = '';
  for (let k = 0; k < 9; k++) roots += stem(150 + (k - 4) * 5, 272, 150 + (k - 4) * 8, 284, 150 + (k - 4) * 11, 292, 1.4, '#a8916a');
  return form(R, d, { cx: 150, cy: 196, rx: 84, ry: 80, col: '#f1e9da', dark: '#d8cbb2', hi: '#ffffff', cuts: 3, keyW: 2.6,
      extra: block(R, clipped(d, cl + `<path d="M110 150Q130 220 120 266M190 150Q170 220 180 266" stroke="#b98aa2" stroke-width="5" fill="none" opacity=".7"/>`)) }) +
    block(R, stem(150, 74, 146, 50, 152, 26, 9, '#cfc0a0') + roots);
};
// ---- H -----------------------------------------------------------------------------
D.honeydew = R => {
  const whole = P(oval(122, 160, 86, 76, -8));
  const slice = 'M130 270Q215 300 278 226L258 214Q206 268 140 250Z';
  return form(R, whole, { cx: 122, cy: 160, rx: 86, ry: 76, col: '#cfdf9a', dark: '#a9bf6a', hi: '#eef4cc', cuts: 4,
      extra: dots(R, 50, 40, 90, 200, 230, 1.4, '#e8efc0', (x, y) => Math.hypot(x - 122, y - 160) < 76) }) +
    block(R, `<path d="M124 266Q214 306 284 222L278 226Q215 300 130 270Z" fill="#b5c870"/>`) +
    block(R, `<path d="${slice}" fill="#dfeeae"/>` + Array.from({ length: 7 }, (_, k) => ell(170 + k * 14, 254 - k * 6 - k * k * 0.6, 3, 6, '#e8d9a0', -30 - k * 6)).join('')) +
    block(R, `<path d="${slice}" fill="none" stroke="${KEY}" stroke-width="2.6"/>`);
};
D.horseradish = R => {
  const w = t => t < 0.05 ? 30 * Math.sqrt(t / 0.05) : 30 * Math.pow(1 - t, 0.5) + 2;
  const pts = rot(prof(150, 112, 292, t => w(t) * (1 + 0.08 * Math.sin(t * 40))), 24, 150, 200), d = P(pts);
  let lv = '';
  for (let k = 0; k < 4; k++) lv += leaf(124 + k * 12, 124, 100 - Math.abs(k - 1.5) * 14, 20, -40 + k * 26, k % 2 ? '#5c8c34' : '#41702a');
  let rg = '';
  for (let k = 0; k < 9; k++) {
    const t = 0.1 + k * 0.09, [[x, y]] = rot([[150 - w(t) * 0.8, 112 + 180 * t]], 24, 150, 200), [[x2, y2]] = rot([[150 + w(t) * 0.6, 112 + 180 * t + 4]], 24, 150, 200);
    rg += `<path d="M${f(x)} ${f(y)}L${f(x2)} ${f(y2)}" stroke="#7a5a36" stroke-width="2"/>`;
  }
  return block(R, lv) + form(R, d, { cx: 136, cy: 196, rx: 32, ry: 92, col: '#cdb07e', dark: '#9a7a4c', hi: '#e8d6aa', cuts: 0,
    extra: block(R, clipped(d, rg)) + gouge(...rot([[140, 140]], 24, 150, 200)[0], ...rot([[144, 230]], 24, 150, 200)[0], 1.6, -3) });
};
// ---- I -----------------------------------------------------------------------------
D.icecreambean = R => {
  // a long ridged green pod split open: white cotton-like pulp round dark seeds
  const pod = P([[40, 214], [80, 150], [140, 112], [210, 90], [266, 84], [262, 104], [214, 122], [150, 152], [92, 196], [52, 236]]);
  const pulp = P([[70, 206], [104, 164], [156, 136], [214, 114], [250, 104], [214, 126], [158, 158], [106, 196]]);
  let s = '';
  for (let k = 0; k < 6; k++) { const t = 0.1 + k * 0.15; s += ell(lerp(84, 236, t), lerp(192, 112, t) + 2, 9, 6, '#2e2014', -28); }
  let fl = '';
  for (let k = 0; k < 26; k++) { const t = R(), x = lerp(78, 244, t), y = lerp(200, 108, t) + (R() - 0.5) * 14; fl += circ(x, y, 4 + R() * 4, '#ffffff'); }
  return form(R, pod, { cx: 150, cy: 160, rx: 110, ry: 60, col: '#6a8c34', dark: '#45622a', hi: '#9cba60', cuts: 0,
      extra: [0, 1, 2].map(k => `<path d="M${50 + k * 4} ${226 - k * 8}Q${150} ${150 - k * 10} ${262} ${92 - k * 3}" stroke="${PAPER}" stroke-width="1.4" fill="none" opacity=".6"/>`).join('') }) +
    block(R, `<path d="${pulp}" fill="#f3efe2"/>` + fl) + block(R, s) +
    block(R, stem(262, 92, 276, 86, 284, 74, 5, '#5a4a22'));
};
D.iceberg = R => {
  const head = P(lumpy(R, 150, 180, 98, 86, 0.04, 30));
  let veins = '';
  for (let k = 0; k < 9; k++) { const a = PI * (0.1 + k * 0.1); veins += `<path d="M150 ${f(250)}Q${f(150 + Math.cos(a + PI) * 50)} ${f(200 - Math.sin(a) * 40)} ${f(150 + Math.cos(a + PI) * 90)} ${f(180 - Math.sin(a) * 76)}" stroke="#eef5d8" stroke-width="2.2" fill="none"/>`; }
  const outer = P([[52, 196], [40, 150], [70, 100], [96, 140], [110, 230], [90, 266]]) + P([[248, 196], [260, 150], [230, 100], [204, 140], [190, 230], [210, 266]]);
  return block(R, `<path d="${outer}" fill="#7fb04a"/>`) +
    form(R, head, { cx: 150, cy: 180, rx: 98, ry: 86, col: '#c7de8e', dark: '#9cc061', hi: '#e8f2c6', cuts: 3, extra: block(R, clipped(head, veins)) }) +
    block(R, `<path d="M58 210Q70 260 120 270M242 210Q230 260 180 270" stroke="#4f7a2c" stroke-width="4" fill="none"/>`);
};
// ---- J -----------------------------------------------------------------------------
D.jackfruit = R => {
  const body = P(lumpy(R, 128, 160, 92, 112, 0.03, 30, -18));
  const inB = (x, y) => DK.inside(lumpy(DK.rng(1), 128, 160, 86, 106, 0, 30, -18), x, y);
  let sp = '';
  for (let i = 0; i < 160; i++) { const x = 40 + R() * 180, y = 50 + R() * 220; if (inB(x, y)) sp += `<path d="M${f(x - 3)} ${f(y + 2)}L${f(x)} ${f(y - 3)}L${f(x + 3)} ${f(y + 2)}Z" fill="#6f7a22"/>`; }
  const piece = 'M196 290Q190 238 226 214Q266 204 286 236Q292 276 262 292Z';
  let bulbs = '';
  for (const [x, y] of [[220, 254], [244, 238], [262, 262], [236, 278], [270, 282]]) bulbs += ell(x, y, 12, 9, '#f2c13a', -20) + gouge(x - 8, y - 2, x + 4, y - 6, 1.1, -1);
  return form(R, body, { cx: 128, cy: 160, rx: 92, ry: 112, col: '#a8ad3e', dark: '#727a26', hi: '#ccd070', cuts: 0, extra: sp }) +
    block(R, stem(150, 54, 158, 34, 170, 22, 9, '#6a5a2a')) +
    block(R, `<path d="${piece}" fill="#dfe0b0"/>` + bulbs + `<path d="M196 290Q190 238 226 214" stroke="#8a9a34" stroke-width="7" fill="none"/>`) +
    block(R, `<path d="${piece}" fill="none" stroke="${KEY}" stroke-width="2.4"/>`);
};
D.jalapeno = R => {
  const w = t => Math.pow(Math.sin(PI * Math.min(1, t * 0.9 + 0.1)), 0.5) * 34 * (1 - 0.55 * t) + 1;
  const pts = rot(prof(150, 70, 280, w), -32, 150, 175), d = P(pts);
  const cap = rot([[124, 66], [176, 66], [170, 88], [130, 88]], -32, 150, 175);
  const s0 = rot([[150, 66]], -32, 150, 175)[0];
  return form(R, d, { cx: 150, cy: 175, rx: 40, ry: 104, col: '#2f6a26', dark: '#1c4416', hi: '#6aa04a', cuts: 0,
      extra: gouge(...rot([[136, 100]], -32, 150, 175)[0], ...rot([[140, 236]], -32, 150, 175)[0], 3, -4) +
        gouge(...rot([[160, 120]], -32, 150, 175)[0], ...rot([[156, 200]], -32, 150, 175)[0], 1.4, 2) }) +
    block(R, `<path d="${P(cap)}" fill="#5f7f30"/>` + stem(s0[0], s0[1], s0[0] - 20, s0[1] - 30, s0[0] - 10, s0[1] - 58, 9, '#6f8b3a'));
};
// ---- K -----------------------------------------------------------------------------
D.kiwi = R => {
  const whole = P(oval(102, 150, 74, 92, -20));
  const half = P(oval(204, 196, 68, 76, 10));
  let seeds = '';
  for (let k = 0; k < 26; k++) { const a = k / 26 * PI * 2; seeds += ell(204 + Math.cos(a) * 30, 196 + Math.sin(a) * 33, 2, 4.4, '#1e140c', a * 180 / PI + 90); }
  let rays = '';
  for (let k = 0; k < 18; k++) { const a = k / 18 * PI * 2; rays += gouge(204 + Math.cos(a) * 22, 196 + Math.sin(a) * 24, 204 + Math.cos(a) * 54, 196 + Math.sin(a) * 60, 1, 0, '#a9cc52'); }
  return form(R, whole, { cx: 102, cy: 150, rx: 74, ry: 92, col: '#8a6a3c', dark: '#5a4224', hi: '#b0905a', cuts: 0,
      extra: dots(R, 120, 30, 60, 180, 245, 1, '#b89a68', (x, y) => Math.hypot((x - 102) / 70, (y - 150) / 88) < 1) }) +
    block(R, `<path d="${half}" fill="#7a5a32"/>`) +
    block(R, `<path d="${P(oval(204, 196, 62, 70, 10))}" fill="#78a830"/>` + rays) +
    block(R, ell(204, 196, 20, 22, '#eef0c8') + seeds) +
    block(R, `<path d="${half}" fill="none" stroke="${KEY}" stroke-width="2.4"/>`);
};
D.kale = R => {
  // a long curly leaf: a frilled outline round a pale rib
  const pts = [];
  for (let i = 0; i <= 60; i++) {
    const t = i / 60, side = 1, y = 280 - t * 230, w = Math.sin(PI * Math.min(1, t * 1.1)) * 70 + 4;
    pts.push([150 + w * side + Math.sin(t * 60) * 7, y]);
  }
  for (let i = 60; i >= 0; i--) { const t = i / 60, y = 280 - t * 230, w = Math.sin(PI * Math.min(1, t * 1.1)) * 70 + 4; pts.push([150 - w + Math.sin(t * 60 + 1) * 7, y]); }
  const lf = rot(pts, 14, 150, 170), d = 'M' + lf.map(p => f(p[0]) + ' ' + f(p[1])).join('L') + 'Z';
  let ribs = '';
  for (let k = 0; k < 7; k++) { const y = 250 - k * 28; ribs += stem(150, y, 150 + (k % 2 ? 30 : -30), y - 12, 150 + (k % 2 ? 60 : -60), y - 30, 2.4, '#8fb070'); }
  return block(R, `<path d="${d}" fill="#3a6440"/>`) +
    block(R, clipped(d, `<g transform="rotate(14 150 170)">${ell(196, 200, 70, 120, '#24442a')}${ribs}</g>`)) +
    block(R, `<g transform="rotate(14 150 170)">${stem(150, 296, 150, 180, 150, 64, 8, '#a6c47a')}</g>`) +
    dots(R, 40, 70, 60, 230, 270, 1.4, '#6a9a6a', (x, y) => DK.inside(lf, x, y));
};
// ---- L -----------------------------------------------------------------------------
D.lemon = R => {
  const pts = [];
  for (let i = 0; i < 36; i++) {
    const a = i / 36 * PI * 2, c = Math.cos(a), nub = Math.pow(Math.abs(c), 14) * 16;
    pts.push([150 + c * (92 + nub), 170 + Math.sin(a) * 66]);
  }
  const d = P(rot(pts, -14, 150, 170));
  return form(R, d, { cx: 150, cy: 170, rx: 96, ry: 68, col: '#f2d33a', dark: '#c9a622', hi: '#fff1a0', cuts: 4,
      extra: dots(R, 60, 60, 110, 240, 230, 1.2, '#d8b830', (x, y) => Math.hypot((x - 150) / 90, (y - 170) / 62) < 1) }) +
    block(R, leaf(112, 112, 74, 22, -62, C.leaf) + stem(100, 128, 96, 116, 92, 104, 4, C.stem));
};
D.leek = R => {
  const shaft = P([[126, 292], [124, 160], [134, 110], [166, 110], [176, 160], [174, 292]]);
  let lv = '';
  [[-1, 120, '#3f6f34'], [1, 110, '#5e8c3a'], [-0.3, 140, '#4c7a36'], [0.6, 130, '#355f2c']].forEach(([s, len, col]) => {
    lv += `<path d="M${140 + s * 6} 120Q${150 + s * 40} ${120 - len * 0.6} ${150 + s * 70} ${120 - len}L${158 + s * 72} ${126 - len}Q${154 + s * 40} ${126 - len * 0.5} ${160 + s * 6} 122Z" fill="${col}"/>`;
  });
  let roots = '';
  for (let k = 0; k < 10; k++) roots += stem(132 + k * 4, 292, 128 + k * 5, 296, 122 + k * 6, 300, 1.2, '#a8916a');
  return block(R, lv) +
    form(R, shaft, { cx: 150, cy: 200, rx: 26, ry: 92, col: '#eeeed6', dark: '#cfd3ae', hi: '#ffffff', cuts: 0, keyW: 2.4,
      extra: block(R, clipped(shaft, `<rect x="110" y="100" width="80" height="70" fill="#a9c46a"/><rect x="110" y="160" width="80" height="22" fill="#d4e0a6"/>`)) +
        gouge(140, 180, 138, 280, 1.4, 1) + gouge(160, 180, 162, 280, 1.4, -1) }) + block(R, roots);
};
// ---- M -----------------------------------------------------------------------------
D.mango = R => {
  const d = P(rot([[86, 120], [130, 82], [200, 84], [246, 130], [252, 200], [214, 256], [150, 268], [96, 240], [70, 186]], -10, 150, 170));
  return block(R, `<path d="${d}" fill="#eab030"/>`) +
    block(R, clipped(d, ell(110, 120, 90, 70, '#d2452e', -30) + ell(234, 230, 70, 50, '#9aac3a', -20) + ell(200, 160, 40, 70, '#f2c95a', -20, ' opacity=".6"'))) +
    block(R, clipped(d, ell(230, 250, 110, 60, '#7a3a1c', -20, ' opacity=".35"'))) +
    gouge(104, 150, 120, 110, 2, -4) + gouge(122, 104, 160, 92, 1.6, -3) +
    dots(R, 30, 70, 90, 250, 260, 1.2, '#f6dc8a', (x, y) => Math.hypot((x - 160) / 90, (y - 172) / 80) < 1) +
    block(R, `<path d="${d}" fill="none" stroke="${KEY}" stroke-width="3" stroke-dasharray="110 9 160 10 300"/>` +
      stem(96, 112, 86, 96, 82, 82, 6, C.stem) + leaf(82, 86, 66, 18, -70, C.leaf));
};
D.marrow = R => {
  const pts = rot(prof(150, 40, 292, t => Math.pow(Math.sin(PI * t), 0.42) * (42 + 8 * t)), -56, 150, 166), d = P(pts);
  let stripes = '';
  for (let k = -3; k <= 3; k++) stripes += `<g transform="rotate(-56 150 166)"><path d="M${150 + k * 13} 50Q${150 + k * 15} 166 ${150 + k * 13} 282" stroke="#b9cb7c" stroke-width="5" fill="none" opacity=".8"/></g>`;
  const end = rot([[150, 40]], -56, 150, 166)[0];
  return form(R, d, { cx: 150, cy: 166, rx: 120, ry: 50, col: '#4c7a2c', dark: '#2f5420', hi: '#7aa850', cuts: 0, extra: block(R, clipped(d, stripes)) }) +
    block(R, stem(end[0], end[1], end[0] - 10, end[1] - 4, end[0] - 20, end[1] - 14, 12, '#8a8a4a'));
};
// ---- N -----------------------------------------------------------------------------
D.nectarine = R => {
  const d = P(lumpy(R, 150, 176, 92, 88, 0.02));
  return form(R, d, { cx: 150, cy: 176, rx: 92, ry: 88, col: '#c43a2c', dark: '#7e1c18', hi: '#f2a23a', cuts: 4,
      extra: block(R, clipped(d, ell(96, 214, 50, 40, '#f0a23a', 20, ' opacity=".9"'))) +
        `<path d="M150 92Q118 170 150 262" stroke="#8a1e16" stroke-width="3" fill="none"/>` }) +
    block(R, stem(150, 92, 152, 80, 158, 72, 6, C.stem) + leaf(160, 78, 76, 22, 60, C.leaf));
};
D.napacabbage = R => {
  const body = P([[106, 290], [92, 200], [100, 120], [124, 60], [150, 46], [176, 60], [200, 120], [208, 200], [194, 290]]);
  let ribs = '';
  for (let k = 0; k < 5; k++) ribs += `<path d="M${118 + k * 16} 292Q${110 + k * 20} 180 ${124 + k * 13} 90" stroke="#fbf8ea" stroke-width="${12 - Math.abs(k - 2) * 2}" fill="none"/>`;
  const top = P([[92, 150], [100, 80], [128, 40], [172, 40], [200, 80], [208, 150], [186, 120], [150, 104], [114, 120]]);
  return form(R, body, { cx: 150, cy: 180, rx: 58, ry: 120, col: '#e8eeb6', dark: '#c8d488', hi: '#fbfde8', cuts: 0, extra: block(R, clipped(body, ribs)) }) +
    block(R, `<path d="${top}" fill="#97c254"/>` + dots(R, 40, 96, 44, 204, 140, 2, '#bcdc7c', (x, y) => DK.inside([[92, 150], [100, 80], [128, 40], [172, 40], [200, 80], [208, 150]], x, y))) +
    block(R, `<path d="${body}" fill="none" stroke="${KEY}" stroke-width="2.4" stroke-dasharray="200 10 300"/>`);
};
// ---- O -----------------------------------------------------------------------------
D.orange = R => {
  const d = P(lumpy(R, 150, 172, 96, 94, 0.015, 30));
  return form(R, d, { cx: 150, cy: 172, rx: 96, ry: 94, col: '#f0841e', dark: '#c25a10', hi: '#fbb460', cuts: 5,
      extra: dots(R, 110, 54, 78, 246, 266, 1.3, '#d86a14', (x, y) => Math.hypot(x - 150, y - 172) < 88) + circ(150, 84, 4, '#7a5a22') }) +
    block(R, leaf(156, 84, 76, 24, 48, C.leaf) + leaf(146, 84, 58, 18, -40, C.leafDark));
};
D.onion = R => {
  const d = P([[150, 52], [164, 96], [222, 146], [236, 204], [206, 252], [150, 268], [94, 252], [64, 204], [78, 146], [136, 96]]);
  let lines = '';
  for (const k of [-3, -2, -1, 1, 2, 3]) lines += `<path d="M150 90Q${150 + k * 30} 170 ${150 + k * 9} 264" stroke="#7a4218" stroke-width="2" fill="none"/>`;
  let roots = '';
  for (let k = 0; k < 9; k++) roots += stem(150 + (k - 4) * 4, 266, 150 + (k - 4) * 7, 278, 150 + (k - 4) * 10, 290, 1.4, '#cbb68a');
  return form(R, d, { cx: 150, cy: 186, rx: 86, ry: 84, col: '#c07a32', dark: '#8a4c1c', hi: '#e8aa62', cuts: 3, extra: block(R, clipped(d, lines)) }) +
    block(R, `<path d="M144 56Q150 30 140 14L148 12Q160 32 156 56Z" fill="#a8743a"/>` + roots);
};
// ---- P -----------------------------------------------------------------------------
D.pear = R => {
  const w = t => Math.pow(Math.sin(PI * t), 0.6) * (30 + 46 * sm(0.25, 0.72, t));
  const d = P(rot(prof(150, 64, 280, w), 8, 150, 180));
  return form(R, d, { cx: 156, cy: 196, rx: 76, ry: 100, col: '#b9c43a', dark: '#879428', hi: '#e2e48a', cuts: 4,
      extra: block(R, clipped(d, ell(196, 214, 40, 50, '#d2783a', 0, ' opacity=".6"'))) +
        dots(R, 50, 80, 80, 230, 280, 1.2, '#7a7a2a', (x, y) => DK.inside(rot(prof(150, 64, 280, t => w(t) * 0.92), 8, 150, 180), x, y)) }) +
    block(R, stem(146, 70, 144, 50, 156, 30, 7, C.stem) + leaf(150, 50, 62, 18, 58, C.leaf));
};
D.pea = R => {
  const pod = P([[40, 196], [80, 150], [150, 126], [224, 132], [270, 160], [258, 176], [210, 198], [140, 210], [74, 214]]);
  const inside = P([[62, 192], [96, 162], [150, 146], [214, 150], [250, 164], [210, 182], [146, 192], [88, 200]]);
  let peas = '';
  for (let k = 0; k < 6; k++) peas += bead(88 + k * 30, 176 - Math.sin(k / 5 * PI) * 10, 15, '#86c04a', '#4f8a2a');
  return form(R, pod, { cx: 150, cy: 172, rx: 116, ry: 46, col: '#5e9a34', dark: '#3c6a22', hi: '#9cc866', cuts: 0 }) +
    block(R, `<path d="${inside}" fill="#cfe6a2"/>`) + block(R, peas) +
    block(R, stem(268, 160, 282, 150, 286, 132, 5, '#5e8a2e') + stem(40, 196, 26, 200, 18, 214, 3, '#5e8a2e'));
};
// ---- Q -----------------------------------------------------------------------------
D.quince = R => {
  const d = P([[150, 70], [184, 86], [226, 124], [244, 186], [222, 246], [170, 272], [118, 266], [72, 232], [60, 172], [84, 116], [120, 84]]);
  return form(R, d, { cx: 152, cy: 176, rx: 92, ry: 100, col: '#e4c23a', dark: '#b08e1c', hi: '#f6e27a', cuts: 4,
      extra: block(R, ell(110, 140, 30, 22, '#cfc8a6', -30, ' opacity=".55"') + ell(198, 220, 22, 16, '#cfc8a6', 20, ' opacity=".5"')) }) +
    block(R, stem(150, 74, 146, 56, 154, 40, 7, C.stem) + leaf(154, 46, 80, 26, 64, '#5a8a3a'));
};
D.quinoa = R => {
  // a heap of the tiny seeds (cream, a few red and black) on a wooden spoon
  const spoon = P([[40, 250], [60, 232], [250, 160], [272, 150], [282, 166], [262, 178], [72, 262]]);
  const heap = P([[62, 214], [96, 150], [150, 116], [206, 136], [242, 196], [210, 236], [140, 248], [86, 244]]);
  let s = '';
  for (let i = 0; i < 420; i++) {
    const x = 70 + R() * 170, y = 120 + R() * 126;
    if (!DK.inside([[62, 214], [96, 150], [150, 116], [206, 136], [242, 196], [210, 236], [140, 248], [86, 244]], x, y)) continue;
    const c = R() < 0.08 ? '#9a2a22' : R() < 0.06 ? '#2a1e18' : '#f0e2b6';
    s += ell(x, y, 3.2, 2.6, c, R() * 180) + (c === '#f0e2b6' ? circ(x - 0.8, y - 0.6, 0.8, PAPER) : '');
  }
  for (let i = 0; i < 14; i++) s += ell(40 + R() * 220, 250 + R() * 40, 3.2, 2.6, '#f0e2b6', R() * 180);
  return block(R, `<path d="${spoon}" fill="#b07a42"/>` + gouge(90, 240, 250, 168, 1.6, 2)) +
    block(R, `<path d="${heap}" fill="#d8c48e"/>`) + block(R, s) +
    block(R, `<path d="${heap}" fill="none" stroke="${KEY}" stroke-width="2" stroke-dasharray="40 14 60 12 200" opacity=".7"/>`);
};
// ---- R -----------------------------------------------------------------------------
D.raspberry = R => {
  const d = P(prof(150, 78, 270, t => Math.pow(Math.sin(PI * (0.15 + t * 0.85)), 0.7) * 84));
  let dr = '';
  for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
    const y = 100 + j * 26, half = Math.pow(Math.sin(PI * (0.15 + (y - 78) / 192 * 0.85)), 0.7) * 78;
    const x = 150 + (i - 2.5 + (j % 2) * 0.5) * 26;
    if (Math.abs(x - 150) < half - 6) dr += bead(x, y, 13, '#c8204a', '#82102e');
  }
  return block(R, `<path d="${d}" fill="#9a1436"/>`) + block(R, dr) +
    block(R, `<path d="M106 84L130 64L150 80L172 62L196 84L170 92L150 102L128 92Z" fill="#5e8a34"/>` + stem(150, 72, 150, 52, 156, 36, 6, '#5e7a30'));
};
D.radish = R => {
  const d = P([[150, 120], [198, 136], [222, 180], [206, 226], [170, 248], [156, 270], [150, 296], [144, 270], [130, 248], [94, 226], [78, 180], [102, 136]]);
  let lv = '';
  for (let k = 0; k < 4; k++) lv += leaf(144 + k * 4, 126, 96 - Math.abs(k - 1.5) * 10, 26, -36 + k * 24, k % 2 ? '#5c9a3a' : '#3f7a2a');
  return block(R, lv) + form(R, d, { cx: 150, cy: 186, rx: 72, ry: 66, col: '#d4304a', dark: '#8e1832', hi: '#f07a8a', cuts: 4,
    extra: block(R, clipped(d, `<path d="M120 236Q150 252 180 236L160 300L140 300Z" fill="#f6efe4"/>`)) });
};
// ---- S -----------------------------------------------------------------------------
D.strawberry = R => {
  const d = P([[150, 92], [196, 88], [232, 112], [236, 156], [214, 214], [176, 262], [150, 280], [124, 262], [86, 214], [64, 156], [68, 112], [104, 88]]);
  let seeds = '';
  for (let j = 0; j < 7; j++) for (let i = 0; i < 7; i++) {
    const x = 92 + i * 20 + (j % 2) * 10, y = 116 + j * 22;
    if (DK.inside([[150, 98], [194, 94], [226, 116], [228, 156], [208, 210], [172, 254], [150, 270], [128, 254], [92, 210], [72, 156], [74, 116], [106, 94]], x, y))
      seeds += ell(x, y, 2.4, 4, '#f2d36a', 0) + gouge(x - 4, y + 6, x + 4, y + 6, 0.8, 1, '#8e1018');
  }
  const cal = [];
  for (let k = 0; k < 7; k++) { const a = PI * (1.05 + k * 0.15); cal.push(`<path d="M150 96L${f(150 + Math.cos(a) * 60)} ${f(98 + Math.sin(a) * 20 + 18)}L${f(150 + Math.cos(a + 0.16) * 40)} ${f(96)}Z" fill="#3f7f2a"/>`); }
  return form(R, d, { cx: 150, cy: 176, rx: 86, ry: 96, col: '#d7262e', dark: '#8e1018', hi: '#f2665a', cuts: 3, extra: seeds }) +
    block(R, cal.join('') + stem(150, 94, 148, 74, 158, 56, 7, '#4f7a2a'));
};
D.spinach = R => {
  const one = (x, y, len, w, deg, col) => {
    const pts = rot(prof(x, y - len, y, t => w * Math.pow(Math.sin(PI * t), 0.8) * (t < 0.8 ? 1 : 1 - (t - 0.8) * 3)), deg, x, y);
    const tip = rot([[x, y - len * 0.9]], deg, x, y)[0];
    return `<path d="${P(pts)}" fill="${col}"/>` + stem(x, y, (x + tip[0]) / 2, (y + tip[1]) / 2, tip[0], tip[1], 2.4, '#9cc070') +
      [0.3, 0.5, 0.7].map(t => { const [[a, b], [c, e]] = rot([[x, y - len * t], [x + w * 0.6, y - len * (t + 0.12)]], deg, x, y); const [[g, h]] = rot([[x - w * 0.6, y - len * (t + 0.12)]], deg, x, y); return gouge(a, b, c, e, 0.9, 1) + gouge(a, b, g, h, 0.9, -1); }).join('');
  };
  return block(R, one(130, 260, 190, 52, -28, '#2f6a2a') + one(176, 266, 180, 48, 26, '#255a22')) +
    block(R, one(152, 272, 210, 56, 2, '#3a7a32')) +
    block(R, stem(130, 260, 140, 280, 150, 294, 6, '#a6c47a') + stem(176, 266, 162, 284, 152, 294, 6, '#a6c47a'));
};
// ---- T -----------------------------------------------------------------------------
D.tangerine = R => {
  const d = P(lumpy(R, 128, 168, 90, 76, 0.02, 30));
  let seg = '';
  for (let k = 0; k < 3; k++) {
    const x = 214 + k * 22, y = 246 - k * 8;
    seg += `<path d="M${x - 24} ${y}Q${x} ${y - 46} ${x + 24} ${y}Q${x} ${y + 12} ${x - 24} ${y}Z" fill="#f59a2a"/>` + gouge(x - 14, y - 4, x + 12, y - 6, 1, -6, '#fcd08a');
  }
  return form(R, d, { cx: 128, cy: 168, rx: 90, ry: 76, col: '#f0781c', dark: '#c0500e', hi: '#fbb060', cuts: 4,
      extra: dots(R, 90, 40, 90, 220, 246, 1.2, '#d0600e', (x, y) => Math.hypot((x - 128) / 84, (y - 168) / 70) < 1) }) +
    block(R, leaf(130, 96, 70, 22, 40, C.leaf) + leaf(124, 96, 56, 18, -36, C.leafDark)) + block(R, seg);
};
D.turnip = R => {
  const d = P([[150, 106], [204, 120], [234, 170], [222, 224], [176, 252], [156, 268], [150, 296], [144, 268], [124, 252], [78, 224], [66, 170], [96, 120]]);
  let lv = '';
  for (let k = 0; k < 4; k++) lv += leaf(144 + k * 4, 112, 88 - Math.abs(k - 1.5) * 10, 24, -36 + k * 24, k % 2 ? '#5c9a3a' : '#3f7a2a');
  return block(R, lv) + form(R, d, { cx: 150, cy: 186, rx: 84, ry: 80, col: '#f3eedf', dark: '#d8cfb6', hi: '#ffffff', cuts: 3, keyW: 2.6,
    extra: block(R, clipped(d, `<path d="M40 100L260 100L260 168Q150 200 40 168Z" fill="#8e3a7e"/><path d="M40 168Q150 200 260 168L260 178Q150 214 40 178Z" fill="#c07ab0"/>`)) });
};
// ---- U -----------------------------------------------------------------------------
D.ugli = R => {
  const d = P(lumpy(R, 150, 180, 100, 90, 0.07, 22));
  let wr = '';
  for (let k = 0; k < 6; k++) wr += `<path d="M${f(110 + k * 16)} 98Q${f(118 + k * 14)} ${112} ${f(124 + k * 12)} ${f(124 + (k % 2) * 6)}" stroke="#7a8a22" stroke-width="2.4" fill="none"/>`;
  return form(R, d, { cx: 150, cy: 180, rx: 100, ry: 90, col: '#bdbb3e', dark: '#878a22', hi: '#e2d86a', cuts: 4,
      extra: block(R, clipped(d, ell(110, 230, 60, 40, '#e0a63a', 0, ' opacity=".6"'))) + wr +
        dots(R, 120, 50, 90, 250, 270, 1.3, '#9a9a2a', (x, y) => Math.hypot((x - 150) / 94, (y - 180) / 84) < 1) }) +
    block(R, stem(150, 94, 152, 82, 160, 74, 6, C.stem));
};
D.ube = R => {
  const tuber = P(rot(lumpy(R, 128, 150, 104, 46, 0.08, 22), -24, 128, 150));
  const cut = P(oval(222, 222, 52, 46, -10));
  return form(R, tuber, { cx: 128, cy: 150, rx: 100, ry: 60, col: '#6a5048', dark: '#3e2c28', hi: '#94786a', cuts: 0,
      extra: dots(R, 40, 30, 80, 230, 220, 1.6, '#3a2a24') + gouge(70, 170, 170, 112, 1.4, -6, '#8a6a5a') }) +
    block(R, `<path d="${cut}" fill="#4e3a34"/>`) +
    block(R, `<path d="${P(oval(222, 222, 46, 40, -10))}" fill="#7a2e9a"/>` + gouge(196, 214, 228, 196, 2, -4, '#a864c4') + gouge(214, 246, 246, 226, 1.4, 3, '#a864c4')) +
    block(R, `<path d="${cut}" fill="none" stroke="${KEY}" stroke-width="2.4"/>`);
};
// ---- V -----------------------------------------------------------------------------
D.victoriaplum = R => {
  const one = (x, y, s, deg) => {
    const d = P(oval(x, y, 54 * s, 68 * s, deg));
    return form(R, d, { cx: x, cy: y, rx: 54 * s, ry: 68 * s, col: '#a8304e', dark: '#62142e', hi: '#e2788a', cuts: 3,
      extra: block(R, clipped(d, ell(x - 20 * s, y + 10 * s, 26 * s, 40 * s, '#d8604a', deg, ' opacity=".55"'))) +
        `<path d="M${x} ${y - 66 * s}Q${x + 26 * s} ${y} ${x + 4 * s} ${y + 66 * s}" stroke="#62142e" stroke-width="2.4" fill="none" transform="rotate(${deg} ${x} ${y})"/>` }) +
      block(R, stem(x, y - 64 * s, x + 4, y - 80 * s, x + 12, y - 92 * s, 5, C.stem));
  };
  return one(110, 186, 1, -12) + one(198, 200, 0.95, 14) + block(R, leaf(210, 112, 70, 20, 50, C.leaf));
};
D.vineleaves = R => {
  // a grape leaf: five pointed lobes, palmate veins, a stalk
  const lobe = (deg, len, w) => rot(prof(150, 196 - len, 196, t => w * Math.pow(Math.sin(PI * t), 0.9) * (0.4 + 0.6 * t)), deg, 150, 196);
  const lobes = [[0, 150, 56], [-58, 128, 48], [58, 128, 48], [-118, 92, 40], [118, 92, 40]];
  let fill = '', veins = '';
  for (const [deg, len, w] of lobes) {
    fill += `<path d="${P(lobe(deg, len, w))}" fill="#4f8a34"/>`;
    const tip = rot([[150, 196 - len * 0.9]], deg, 150, 196)[0];
    veins += stem(150, 196, (150 + tip[0]) / 2, (196 + tip[1]) / 2 + 4, tip[0], tip[1], 2.4, '#b8d08a');
  }
  const back = (deg, len, w, col) => `<path d="${P(rot(prof(150, 200 - len, 200, t => w * Math.sin(PI * t)), deg, 150, 200))}" fill="${col}"/>`;
  return block(R, back(-30, 140, 50, '#2f5e22') + back(36, 136, 46, '#3a6e28')) +
    block(R, fill) + block(R, clipped(lobes.map(([d, l, w]) => P(lobe(d, l, w))).join(''), ell(196, 150, 80, 110, '#3a6c28', 20))) +
    veins + dots(R, 30, 60, 50, 240, 200, 1.2, '#8ab46a') +
    block(R, stem(150, 196, 152, 240, 160, 286, 7, '#7a8a3a'));
};
// ---- W -----------------------------------------------------------------------------
D.watermelon = R => {
  // a big slice: green skin, pale rind, red flesh with black seeds
  const arc = (r) => `M${150 - r} 110A${r} ${r} 0 0 0 ${150 + r} 110Z`;
  let seeds = '';
  for (let k = 0; k < 14; k++) { const a = PI * (0.12 + R() * 0.76), r = 30 + R() * 66; seeds += ell(150 + Math.cos(a) * r, 110 + Math.sin(a) * r, 3.4, 6, '#1a1210', Math.cos(a) * 30); }
  return block(R, `<path d="${arc(128)}" fill="#2f6b2a"/>` + `<path d="M22 110A128 128 0 0 0 278 110" stroke="#5a9a3e" stroke-width="3" fill="none"/>`) +
    block(R, `<path d="${arc(118)}" fill="#e6efc8"/>`) +
    block(R, `<path d="${arc(108)}" fill="#e2373c"/>` + gouge(60, 120, 120, 200, 2, 8, '#f07a7a') + seeds) +
    block(R, `<path d="M22 110L278 110" stroke="${KEY}" stroke-width="3"/>`);
};
D.watercress = R => {
  let st = '', lv = '';
  for (let k = 0; k < 7; k++) {
    const x = 150 + (k - 3) * 22, top = 110 + Math.abs(k - 3) * 14;
    st += stem(150, 290, 150 + (x - 150) * 0.5, 230, x, top, 3, '#7aa64a');
    for (let i = 0; i < 4; i++) {
      const y = top + i * 30, side = i % 2 ? 1 : -1;
      lv += bead(x + side * 14, y, 11 - i, '#3f8a32', '#25601e', false) + gouge(x + side * 8, y, x + side * 18, y - 3, 0.8, 1);
    }
    lv += bead(x, top - 10, 13, '#4a9a3a', '#2a6a22', false);
  }
  return block(R, st) + block(R, lv) + block(R, `<path d="M128 262Q150 272 172 262L170 276Q150 284 130 276Z" fill="#c9a35a"/>`);
};
// ---- X -----------------------------------------------------------------------------
D.ximenia = R => {
  const fr = (x, y, s) => {
    const d = P(oval(x, y, 34 * s, 42 * s, 10));
    return form(R, d, { cx: x, cy: y, rx: 34 * s, ry: 42 * s, col: '#e8602a', dark: '#a8301a', hi: '#fbb070', cuts: 2 }) +
      block(R, circ(x + 4 * s, y + 40 * s, 3, '#5a2a10'));
  };
  return block(R, stem(150, 40, 136, 90, 96, 140, 4, '#6a4a22') + stem(150, 40, 170, 100, 208, 150, 4, '#6a4a22') + stem(150, 40, 150, 110, 156, 172, 4, '#6a4a22') +
      leaf(150, 48, 90, 18, -50, C.leaf) + leaf(150, 48, 84, 16, 44, C.leafDark)) +
    fr(96, 178, 1) + fr(212, 188, 0.95) + fr(156, 222, 1.05);
};
D.xigua = R => {
  const d = P(lumpy(R, 150, 172, 108, 98, 0.015, 32));
  let st = '';
  for (let k = -4; k <= 4; k++) {
    let p = `M150 76`;
    for (let i = 1; i <= 8; i++) { const t = i / 8, y = 76 + 190 * t, x = 150 + Math.sin(PI * t) * k * 26 + Math.sin(i * 2.3 + k) * 5; p += `L${f(x)} ${f(y)}`; }
    st += `<path d="${p}" stroke="#1f4a1c" stroke-width="${10 - Math.abs(k)}" fill="none" stroke-linejoin="round"/>`;
  }
  return form(R, d, { cx: 150, cy: 172, rx: 108, ry: 98, col: '#6aa64a', dark: '#3f7a2e', hi: '#a8d07a', cuts: 3, extra: block(R, clipped(d, st)) }) +
    block(R, stem(150, 76, 156, 60, 170, 52, 6, '#7a6a2a'));
};
// ---- Y -----------------------------------------------------------------------------
D.yuzu = R => {
  const d = P(lumpy(R, 150, 180, 94, 84, 0.06, 20));
  return form(R, d, { cx: 150, cy: 180, rx: 94, ry: 84, col: '#f2c632', dark: '#c09218', hi: '#fde27a', cuts: 4,
      extra: dots(R, 140, 56, 96, 244, 264, 1.6, '#d6a822', (x, y) => Math.hypot((x - 150) / 88, (y - 180) / 78) < 1) +
        block(R, ell(150, 98, 18, 10, '#c6b438')) }) +
    block(R, stem(150, 98, 150, 84, 156, 74, 6, C.stem) + leaf(156, 80, 84, 26, 56, '#3f7a2a'));
};
D.yam = R => {
  const body = P(rot(lumpy(R, 140, 168, 116, 44, 0.07, 22), 22, 140, 168));
  const end = P(oval(244, 214, 20, 36, 22));
  let hairs = '';
  for (let k = 0; k < 14; k++) { const x = 50 + R() * 180, y = 120 + (x - 50) * 0.4 + (R() - 0.5) * 60; hairs += stem(x, y, x + 4, y - 4, x + 8 + R() * 4, y - 2, 1.2, '#4a2e1a'); }
  return form(R, body, { cx: 140, cy: 168, rx: 112, ry: 56, col: '#8a5a38', dark: '#5a3620', hi: '#b48058', cuts: 0, extra: hairs + gouge(70, 130, 200, 186, 1.4, -6, '#a87a52') }) +
    block(R, `<path d="${end}" fill="#f0e2c4"/>` + gouge(236, 200, 250, 228, 1.2, 2, '#d8c49a')) +
    block(R, `<path d="${end}" fill="none" stroke="${KEY}" stroke-width="2.2"/>`);
};
// ---- Z -----------------------------------------------------------------------------
D.jujube = R => {
  const fr = (x, y, deg, s) => {
    const d = P(oval(x, y, 34 * s, 48 * s, deg));
    return form(R, d, { cx: x, cy: y, rx: 34 * s, ry: 48 * s, col: '#9a3424', dark: '#5e1a12', hi: '#c8b448', cuts: 2,
      extra: block(R, clipped(d, ell(x - 14 * s, y - 16 * s, 22 * s, 30 * s, '#c4b246', deg, ' opacity=".8"'))) });
  };
  return block(R, stem(150, 46, 120, 80, 104, 122, 3, '#6a4a22') + stem(150, 46, 176, 90, 196, 132, 3, '#6a4a22') +
      leaf(150, 52, 70, 20, -66, C.leaf) + leaf(152, 52, 62, 18, 70, '#5a9a3a') + leaf(150, 52, 54, 16, 8, C.leafDark)) +
    fr(102, 176, -14, 1) + fr(196, 186, 12, 0.95) + fr(150, 236, 4, 0.9);
};
D.zucchini = R => {
  const pts = rot(prof(150, 30, 290, t => Math.pow(Math.sin(PI * t), 0.36) * (26 + 12 * t)), -50, 150, 160), d = P(pts);
  let st = '';
  for (let k = -2; k <= 2; k++) st += `<g transform="rotate(-50 150 160)"><path d="M${150 + k * 10} 40Q${150 + k * 12} 160 ${150 + k * 11} 282" stroke="#5e8a3a" stroke-width="2" fill="none" stroke-dasharray="10 6 22 5"/></g>`;
  const end = rot([[150, 30]], -50, 150, 160)[0], tip = rot([[150, 292]], -50, 150, 160)[0];
  const flower = [0, 1, 2, 3, 4].map(k => leaf(tip[0], tip[1], 34, 13, -40 + k * 30 + 90, k % 2 ? '#f2b632' : '#e89a20', '#fbe08a')).join('');
  return form(R, d, { cx: 150, cy: 160, rx: 120, ry: 40, col: '#2f5a26', dark: '#1c3c18', hi: '#5e8a3e', cuts: 0,
      extra: block(R, clipped(d, st)) + dots(R, 60, 40, 40, 260, 280, 1.4, '#8aaa5a', (x, y) => DK.inside(pts, x, y)) }) +
    block(R, stem(end[0], end[1], end[0] - 6, end[1] - 10, end[0] - 16, end[1] - 14, 12, '#8a9a4a')) + block(R, flower);
};

// letter -> [drawing, name] for the fruit and the vegetable (steering table)
const T = [
  ['A', 'apple', 'apple', 'avocado', 'avocado'], ['B', 'banana', 'banana', 'broccoli', 'broccoli'],
  ['C', 'cherry', 'cherry', 'carrot', 'carrot'], ['D', 'date', 'date', 'daikon', 'daikon'],
  ['E', 'elderberry', 'elderberry', 'eggplant', 'eggplant'], ['F', 'fig', 'fig', 'fennel', 'fennel'],
  ['G', 'grape', 'grape', 'garlic', 'garlic'], ['H', 'honeydew', 'honeydew', 'horseradish', 'horseradish'],
  ['I', 'icecreambean', 'ice-cream bean', 'iceberg', 'iceberg lettuce'], ['J', 'jackfruit', 'jackfruit', 'jalapeno', 'jalape\u00f1o'],
  ['K', 'kiwi', 'kiwi', 'kale', 'kale'], ['L', 'lemon', 'lemon', 'leek', 'leek'],
  ['M', 'mango', 'mango', 'marrow', 'marrow'], ['N', 'nectarine', 'nectarine', 'napacabbage', 'napa cabbage'],
  ['O', 'orange', 'orange', 'onion', 'onion'], ['P', 'pear', 'pear', 'pea', 'pea'],
  ['Q', 'quince', 'quince', 'quinoa', 'quinoa'], ['R', 'raspberry', 'raspberry', 'radish', 'radish'],
  ['S', 'strawberry', 'strawberry', 'spinach', 'spinach'], ['T', 'tangerine', 'tangerine', 'turnip', 'turnip'],
  ['U', 'ugli', 'ugli fruit', 'ube', 'ube'], ['V', 'victoriaplum', 'Victoria plum', 'vineleaves', 'vine leaves'],
  ['W', 'watermelon', 'watermelon', 'watercress', 'watercress'], ['X', 'ximenia', 'ximenia', 'xigua', 'xigua'],
  ['Y', 'yuzu', 'yuzu', 'yam', 'yam'], ['Z', 'jujube', 'ziziphus', 'zucchini', 'zucchini']
];
T.forEach(([L, fd, fn, vd, vn]) => { LC.LETTERS[L] = { fruit: [fd, fn], veg: [vd, vn] }; });
LC.TABLE = T;
})();
