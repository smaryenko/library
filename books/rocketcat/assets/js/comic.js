// ROCKET CAT: the comic kit and the page reader (from the approved style
// preview, books/preview/assets/js/comic.js).
// The look of a printed comic, drawn in code: ink outlines heavier on the
// shadow side, tapered brush strokes, flat print colours with one hard cel
// shadow and halftone dots, Ben-Day skies, hand lettering (an own uppercase
// alphabet and digits drawn as wobbly pen strokes), speech balloons, caption
// boxes, sound effects, speed / focus / motion lines, bursts, newsprint grain.
// A page is one comic page in panels. It is not drawn in the open book: while a
// comic page is up the CSS book is hidden and the page gets its own layer over
// the stage. Landscape page on desktop, tablets and phones held sideways; the
// portrait page only on a phone held upright. Space / Enter / a tap read on:
// the whole page, each panel in turn (zoomed, the others dimmed, its motion
// plays), and after the last panel the next press turns the page. The forward
// button turns the page at once.
// Plain script; nothing touches the DOM at load, so the page art also builds in
// node (tools/make-covers.py rocketcat uses it for the cover).
(function (root) {
'use strict';
const DK = root.DRAWKIT;
const { rng, smoothPath } = DK;

// ---- tune by eye -------------------------------------------------------------
const INK = '#1d1712';
const PAPER = '#f8efd9', GUTTER = '#fbf6e8';
const LINE = 3.2, BORDER = 5;
const SHADE = [6, 7];                   // cel shadow offset (light from the upper left)
const DOT_OPACITY = 0.38, GRAIN = 0.16;
const ZOOM_T = 700, DIM = 0.28, BLEED = 90;
const ZOOM_EASE = 'cubic-bezier(.65,0,.35,1)';
const C = {
  fur: '#f39a3d', furD: '#cf6f1c', stripe: '#a94f10', white: '#fff7ea', whiteD: '#e6d3bb',
  ear: '#f2a98f', nose: '#df6a5a', iris: '#9ccc3c', irisD: '#5f9a1c', mouth: '#6e1b12', tongue: '#e8665a',
  scarf: '#d8312a', scarfD: '#9e1d18', ball: '#e5372c', ballD: '#a8211a',
  sky: '#a8dcf2', skyDot: '#62b8e4', sky2: '#6fc0ea', sky2Dot: '#3d97cf', night: '#24366e', nightDot: '#16244f',
  space: '#141c3d', spaceDot: '#0b1128', dusk: '#f6b26b', duskDot: '#e88a3f',
  grass: '#6cc04a', grassD: '#3f8a2c', bush: '#3f9a3a', bushD: '#2a6e27', wood: '#cf8b4e', woodD: '#9a5f2e',
  wall: '#f4d28a', wallD: '#d9ae5f', glass: '#8fd0ee', sun: '#ffd23f', sunD: '#f5a524',
  moon: '#f6f0d2', moonD: '#d9cfa4', caption: '#ffe27a', burst: '#ffd23f', burst2: '#ff8a1f', sfx: '#ffd93b', sfxD: '#ff7a1a',
  bulb: '#fff27a', bulbD: '#f2c230',
  mouse: '#a9aeb6', mouseD: '#767c85', dog: '#b77b44', dogD: '#83532a', dogEar: '#6e4320', collar: '#d8312a',
  bird: '#3f93e0', birdD: '#2b67a8', beak: '#ffb22e',
  card: '#c9935a', cardD: '#9c6a39', rocket: '#d8312a', rocketD: '#9e1d18', fin: '#ffd23f', finD: '#e0a420',
  sea: '#3f8fd6', seaD: '#2b66a8', land: '#6cc04a', landD: '#3f8a2c', flame: '#ffb22e', flameD: '#ff6a1a',
  water: '#7fc8f0', waterD: '#3f97cf', helmet: '#d9f0ff', planeW: '#f4f4f0', goose: '#f4f1e8', gooseD: '#cfc6b3'
};
// Page templates: panel frames of the portrait DESIGN page (800 x 1130) and of the
// landscape page (1400 x 860), the same panels in reading order, with similar shapes
// in both, so one drawing fits both (fitted inside, the bleed fills the rest).
const TEMPLATES = {
  T5: {
    design: [[[28, 28], [772, 28], [772, 352], [28, 352]], [[28, 366], [414, 366], [374, 700], [28, 700]], [[428, 366], [772, 366], [772, 700], [388, 700]],
      [[28, 714], [540, 714], [540, 1102], [28, 1102]], [[554, 714], [772, 714], [772, 1102], [554, 1102]]],
    land: [[[28, 28], [860, 28], [826, 420], [28, 420]], [[874, 28], [1372, 28], [1372, 420], [840, 420]], [[28, 434], [470, 434], [470, 832], [28, 832]],
      [[484, 434], [1110, 434], [1110, 832], [484, 832]], [[1124, 434], [1372, 434], [1372, 832], [1124, 832]]]
  },
  T4: {
    design: [[[28, 28], [772, 28], [772, 352], [28, 352]], [[28, 366], [392, 366], [392, 700], [28, 700]], [[406, 366], [772, 366], [772, 700], [406, 700]],
      [[28, 714], [772, 714], [772, 1102], [28, 1102]]],
    land: [[[28, 28], [900, 28], [900, 420], [28, 420]], [[914, 28], [1372, 28], [1372, 420], [914, 420]], [[28, 434], [480, 434], [480, 832], [28, 832]],
      [[494, 434], [1372, 434], [1372, 832], [494, 832]]]
  },
  T3: {
    design: [[[28, 28], [392, 28], [392, 416], [28, 416]], [[406, 28], [772, 28], [772, 416], [406, 416]], [[28, 430], [772, 430], [772, 1102], [28, 1102]]],
    land: [[[28, 28], [486, 28], [486, 424], [28, 424]], [[28, 438], [486, 438], [486, 832], [28, 832]], [[500, 28], [1372, 28], [1372, 832], [500, 832]]]
  }
};
const SIZES = { portrait: [800, 1130], landscape: [1400, 860] };

const f1 = v => Math.round(v * 10) / 10;
const P = pts => pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' ');
let U = 'cm', N = 0;
const id = k => `${U}-${k}${++N}`;
const bbox = pts => { const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)]; };

// ---- brush strokes ---------------------------------------------------------------
function sample(pts, smooth = true, per = 8) {
  if (!smooth || pts.length < 3) {
    const out = [];
    for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < per; k++) { const t = k / per; out.push([pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t]); }
    out.push(pts[pts.length - 1]); return out;
  }
  const out = [], n = pts.length, at = i => pts[Math.max(0, Math.min(n - 1, i))];
  for (let i = 0; i < n - 1; i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    for (let k = 0; k < per; k++) {
      const t = k / per, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map(j => 0.5 * ((2 * p1[j]) + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3)));
    }
  }
  out.push(pts[n - 1]); return out;
}
function brush(pts, w, o = {}) {
  const S = sample(pts, o.smooth !== false), L = [], R = [];
  let len = 0; const acc = [0];
  for (let i = 1; i < S.length; i++) { len += Math.hypot(S[i][0] - S[i - 1][0], S[i][1] - S[i - 1][1]); acc.push(len); }
  for (let i = 0; i < S.length; i++) {
    const a = S[Math.max(0, i - 1)], b = S[Math.min(S.length - 1, i + 1)];
    let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
    const t = len ? acc[i] / len : 0;
    const prof = o.flat ? 1 : Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, (o.start || 0) + t * (1 - (o.start || 0) - (o.end || 0))))), 0.55);
    const hw = Math.max(0.15, w * 0.5 * (0.18 + 0.82 * prof));
    L.push([S[i][0] + nx * hw, S[i][1] + ny * hw]); R.push([S[i][0] - nx * hw, S[i][1] - ny * hw]);
  }
  return `<path d="M${P(L)} L${P(R.reverse())}Z" fill="${o.fill || INK}"${o.cls ? ` class="${o.cls}"` : ''}${o.op ? ` opacity="${o.op}"` : ''}/>`;
}
const line = (pts, w = 2, c = INK, extra = '') => `<polyline points="${P(pts)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;

// an inked, cel-shaded shape
function part(pts, base, shade, o = {}) {
  const d = o.d || smoothPath(pts, true), cid = id('c');
  const xs = pts.map(p => p[0]), ys = pts.map(p => p[1]);
  const x0 = Math.min(...xs) - 10, y0 = Math.min(...ys) - 10, x1 = Math.max(...xs) + 10, y1 = Math.max(...ys) + 10;
  const k = o.shade === undefined ? 1 : o.shade;
  let s = `<clipPath id="${cid}"><path d="${d}"/></clipPath><g clip-path="url(#${cid})">`;
  if (shade && k > 0) {
    s += `<path d="${d}" fill="${shade}"/><rect x="${f1(x0)}" y="${f1(y0)}" width="${f1(x1 - x0)}" height="${f1(y1 - y0)}" fill="url(#${U}-dots)" opacity="${DOT_OPACITY}"/>`;
    s += `<path d="${d}" fill="${base}" transform="translate(${f1(-SHADE[0] * k)} ${f1(-SHADE[1] * k)})"/>`;
  } else s += `<path d="${d}" fill="${base}"/>`;
  if (o.inner) s += o.inner;
  s += `</g>`;
  if (o.line !== false) s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${o.lw || LINE}" stroke-linejoin="round"/>`;
  if (o.weight && pts.length > 4) {
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2;
    const side = pts.filter(p => (p[0] - cx) * 0.6 + (p[1] - cy) > 0);
    if (side.length > 2) { side.sort((a, b) => Math.atan2(a[1] - cy, a[0] - cx) - Math.atan2(b[1] - cy, b[0] - cx)); s += brush(side, o.weight); }
  }
  return s;
}
const circlePts = (cx, cy, rx, ry, n = 20, rot = 0) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2, c = Math.cos(rot), s = Math.sin(rot), x = rx * Math.cos(a), y = ry * Math.sin(a);
  return [cx + x * c - y * s, cy + x * s + y * c];
});
const place = (x, y, s, inner, cls = '', rot = 0) => `<g class="${cls}" transform="translate(${f1(x)} ${f1(y)}) rotate(${rot}) scale(${s})">${inner}</g>`;

// ---- hand lettering ---------------------------------------------------------------
const G = {
  A: [[[0, 10], [3, 0], [6, 10]], [[1.1, 6.5], [4.9, 6.5]]],
  B: [[[0, 0], [0, 10]], [[0, 0], [4, 0], [5.5, 1.2], [5.5, 3.8], [4, 5], [0, 5]], [[0, 5], [4.5, 5], [6, 6.3], [6, 8.7], [4.5, 10], [0, 10]]],
  C: [[[6, 1.6], [4.5, 0], [1.5, 0], [0, 2], [0, 8], [1.5, 10], [4.5, 10], [6, 8.4]]],
  D: [[[0, 0], [0, 10]], [[0, 0], [3.5, 0], [6, 2.5], [6, 7.5], [3.5, 10], [0, 10]]],
  E: [[[6, 0], [0, 0], [0, 10], [6, 10]], [[0, 5], [4.5, 5]]],
  F: [[[6, 0], [0, 0], [0, 10]], [[0, 5], [4.5, 5]]],
  G: [[[6, 1.6], [4.5, 0], [1.5, 0], [0, 2], [0, 8], [1.5, 10], [4.5, 10], [6, 8.4], [6, 5.6], [3.4, 5.6]]],
  H: [[[0, 0], [0, 10]], [[6, 0], [6, 10]], [[0, 5], [6, 5]]],
  I: [[[3, 0], [3, 10]], [[1, 0], [5, 0]], [[1, 10], [5, 10]]],
  J: [[[6, 0], [6, 8], [4.5, 10], [1.5, 10], [0, 8.4]]],
  K: [[[0, 0], [0, 10]], [[6, 0], [0, 6]], [[2, 4.4], [6, 10]]],
  L: [[[0, 0], [0, 10], [6, 10]]],
  M: [[[0, 10], [0, 0], [3, 6], [6, 0], [6, 10]]],
  N: [[[0, 10], [0, 0], [6, 10], [6, 0]]],
  O: [[[3, 0], [0.7, 1.2], [0, 5], [0.7, 8.8], [3, 10], [5.3, 8.8], [6, 5], [5.3, 1.2], [3, 0]]],
  P: [[[0, 10], [0, 0], [4, 0], [6, 1.5], [6, 4], [4, 5.5], [0, 5.5]]],
  Q: [[[3, 0], [0.7, 1.2], [0, 5], [0.7, 8.8], [3, 10], [5.3, 8.8], [6, 5], [5.3, 1.2], [3, 0]], [[3.8, 7.2], [6.4, 10.6]]],
  R: [[[0, 10], [0, 0], [4, 0], [6, 1.5], [6, 4], [4, 5.5], [0, 5.5]], [[3, 5.5], [6, 10]]],
  S: [[[6, 1.5], [4.5, 0], [1.5, 0], [0, 1.5], [0, 3.5], [1.5, 4.8], [4.5, 5.2], [6, 6.5], [6, 8.5], [4.5, 10], [1.5, 10], [0, 8.5]]],
  T: [[[0, 0], [6, 0]], [[3, 0], [3, 10]]],
  U: [[[0, 0], [0, 8], [1.5, 10], [4.5, 10], [6, 8], [6, 0]]],
  V: [[[0, 0], [3, 10], [6, 0]]],
  W: [[[0, 0], [1.5, 10], [3, 4], [4.5, 10], [6, 0]]],
  X: [[[0, 0], [6, 10]], [[6, 0], [0, 10]]],
  Y: [[[0, 0], [3, 5], [6, 0]], [[3, 5], [3, 10]]],
  Z: [[[0, 0], [6, 0], [0, 10], [6, 10]]],
  0: [[[3, 0], [0.6, 1.4], [0, 5], [0.6, 8.6], [3, 10], [5.4, 8.6], [6, 5], [5.4, 1.4], [3, 0]]],
  1: [[[1.2, 2], [3.4, 0], [3.4, 10]], [[1.2, 10], [5.4, 10]]],
  2: [[[0.4, 2], [1.8, 0], [4.4, 0], [6, 1.8], [5.6, 4], [0, 10], [6, 10]]],
  3: [[[0.4, 1.2], [2, 0], [4.6, 0], [6, 1.6], [5.6, 3.8], [3, 5], [5.8, 6.2], [6, 8.6], [4.4, 10], [1.6, 10], [0, 8.6]]],
  4: [[[4.6, 10], [4.6, 0], [0, 7], [6, 7]]],
  5: [[[5.6, 0], [0.8, 0], [0.4, 4.4], [3.6, 3.8], [6, 5.4], [6, 8.4], [4.4, 10], [1.4, 10], [0, 8.6]]],
  '!': [[[1, 0], [1, 7]], [[1, 9.7], [1, 9.75]]],
  '?': [[[0, 2], [1.5, 0], [4.5, 0], [6, 1.8], [6, 3.5], [3, 5.5], [3, 7]], [[3, 9.7], [3, 9.75]]],
  '.': [[[0.6, 9.7], [0.6, 9.75]]],
  ',': [[[1, 9.2], [0.3, 11]]],
  "'": [[[1, 0], [0.8, 2.6]]],
  '-': [[[0.5, 5.2], [4, 5.2]]],
  ':': [[[0.8, 3], [0.8, 3.05]], [[0.8, 9.7], [0.8, 9.75]]]
};
const ADV = { '!': 3, '.': 2.4, ',': 2.6, "'": 2.6, '-': 5.4, ' ': 4.2, ':': 2.6, 1: 6.6 };
function letters(text, size, seed = 1) {
  const u = size / 10, R = rng(seed);
  let x = 0, d = '';
  for (const ch of text.toUpperCase()) {
    const g = G[ch];
    if (g) {
      const tilt = (R() - 0.5) * 0.06, dy = (R() - 0.5) * 0.5;
      g.forEach(st => {
        d += 'M' + st.map(([gx, gy]) => { const jx = gx + (R() - 0.5) * 0.28, jy = gy + (R() - 0.5) * 0.28 + dy; return f1(x + (jx + jy * tilt) * u) + ' ' + f1(jy * u); }).join(' L');
      });
    }
    x += (ADV[ch] || 7.7) * u;
  }
  return { d, w: x - 1.7 * u };
}
// ---- lettering stays inside its panel ----------------------------------------------
// pageSvg sets FRAME while it draws a panel: the part of the drawing the shown frame really
// shows (in the drawing's own coordinates) and how the drawing is fitted into that frame.
// Balloons, captions and sound effects are shifted so their whole box keeps TXT_M clear inside
// it (several stuck out past the frame and were cut off when the reader zoomed into the
// panel), and captions are pinned to the corner / edge of the shown frame (in landscape the
// drawing is scaled into a wider frame, and a caption in the drawing's corner floated well
// inside the panel instead of sitting in its corner).
const TXT_M = 14;
let FRAME = null;
// left and right of a convex polygon at height y
function spanAt(poly, y) {
  let l = Infinity, r = -Infinity;
  for (let i = 0; i < poly.length; i++) {
    const [ax, ay] = poly[i], [bx, by] = poly[(i + 1) % poly.length];
    if ((y < Math.min(ay, by)) || (y > Math.max(ay, by)) || ay === by) continue;
    const x = ax + (bx - ax) * (y - ay) / (by - ay);
    l = Math.min(l, x); r = Math.max(r, x);
  }
  return l <= r ? [l, r] : null;
}
// the shift that brings the box [x0, y0, x1, y1] inside the current panel
function fitIn(x0, y0, x1, y1) {
  if (!FRAME) return [0, 0];
  const poly = FRAME.poly, ys = poly.map(p => p[1]), fy0 = Math.min(...ys) + TXT_M, fy1 = Math.max(...ys) - TXT_M;
  let dy = 0;
  if (y1 - y0 > fy1 - fy0) dy = (fy0 + fy1) / 2 - (y0 + y1) / 2;
  else if (y0 < fy0) dy = fy0 - y0; else if (y1 > fy1) dy = fy1 - y1;
  let l = -Infinity, r = Infinity;
  [y0 + dy, (y0 + y1) / 2 + dy, y1 + dy].forEach(y => { const s = spanAt(poly, Math.min(Math.max(y, fy0 - TXT_M + 0.01), fy1 + TXT_M - 0.01)); if (s) { l = Math.max(l, s[0] + TXT_M); r = Math.min(r, s[1] - TXT_M); } });
  let dx = 0;
  if (x1 - x0 > r - l) dx = (l + r) / 2 - (x0 + x1) / 2;
  else if (x0 < l) dx = l - x0; else if (x1 > r) dx = r - x1;
  return [dx, dy];
}
// a caption near an edge of the drawing's panel goes to that edge of the frame really shown
// (ANCHOR px or closer counts as "at the edge"); in design coordinates
const ANCHOR = 44;
function anchor(x0, y0, x1, y1) {
  if (!FRAME) return [0, 0];
  const { d, real, k, tx, ty } = FRAME;
  const gl = x0 - d[0], gr = d[0] + d[2] - x1, gt = y0 - d[1], gb = d[1] + d[3] - y1;
  let ax = 0, ay = 0;
  if (gl <= ANCHOR) ax = (real[0] - (d[0] * k + tx)) / k;
  else if (gr <= ANCHOR) ax = (real[0] + real[2] - ((d[0] + d[2]) * k + tx)) / k;
  if (gt <= ANCHOR) ay = (real[1] - (d[1] * k + ty)) / k;
  else if (gb <= ANCHOR) ay = (real[1] + real[3] - ((d[1] + d[3]) * k + ty)) / k;
  return [ax, ay];
}
// dev only: tools can read where every piece of lettering ended up
const logText = (kind, text, b) => { if (root.COMIC_TEXT_LOG && FRAME) root.COMIC_TEXT_LOG.push({ kind, text, box: b, frame: FRAME.poly }); };

function textBlock(lines, cx, cy, size, o = {}) {
  if (window.COMIC_NO_LETTERING) return '';   // covers: no text on preview images
  const lh = size * 1.55, out = [], tot = lines.length * lh - (lh - size);
  lines.forEach((ln, i) => {
    const L = letters(ln, size, 7 + i * 13 + ln.length);
    const x = o.left ? cx : cx - L.w / 2, y = cy - tot / 2 + i * lh;
    out.push(`<path d="${L.d}" transform="translate(${f1(x)} ${f1(y)})" fill="none" stroke="${o.col || INK}" stroke-width="${f1(size * 0.15)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  });
  return out.join('');
}
const widest = (lines, size) => Math.max(...lines.map(l => letters(l, size).w));
function balloon(lines, cx, cy, size, tail, cls = '') {
  if (window.COMIC_NO_LETTERING) return '';   // covers: no text on preview images
  const tw = widest(lines, size), th = lines.length * size * 1.55 - size * 0.55;
  const rx = tw / 2 + size * 1.5, ry = th / 2 + size * 1.25, R = rng(lines.join('').length * 31 + 5);
  // inside the panel (the tail still points at the speaker)
  { const [dx, dy] = fitIn(cx - rx - 2, cy - ry - 2, cx + rx + 2, cy + ry + 2); cx += dx; cy += dy; }
  logText('balloon', lines.join(' / '), [cx - rx, cy - ry, cx + rx, cy + ry]);
  const d = smoothPath(circlePts(cx, cy, rx, ry, 30).map(([x, y]) => [x + (R() - 0.5) * 2, y + (R() - 0.5) * 2]), true);
  let tailD = '';
  if (tail) {
    const a = Math.atan2(tail[1] - cy, tail[0] - cx);
    const b0 = [cx + Math.cos(a - 0.2) * rx * 0.82, cy + Math.sin(a - 0.2) * ry * 0.82], b1 = [cx + Math.cos(a + 0.2) * rx * 0.82, cy + Math.sin(a + 0.2) * ry * 0.82];
    const mid = [(b0[0] + tail[0]) / 2 + Math.sin(a) * 6, (b0[1] + tail[1]) / 2 - Math.cos(a) * 6];
    tailD = `M${f1(b0[0])} ${f1(b0[1])} Q${f1(mid[0])} ${f1(mid[1])} ${f1(tail[0])} ${f1(tail[1])} L${f1(b1[0])} ${f1(b1[1])}Z`;
  }
  return `<g class="${cls}"><g fill="#fff" stroke="${INK}" stroke-width="${f1(LINE * 0.9)}" stroke-linejoin="round"><path d="${tailD}"/><path d="${d}"/></g><g fill="#fff"><path d="${tailD}"/><path d="${d}"/></g>` + textBlock(lines, cx, cy, size) + `</g>`;
}
function caption(lines, x, y, size, cls = '') {
  if (window.COMIC_NO_LETTERING) return '';   // covers: no text on preview images
  const tw = widest(lines, size), th = lines.length * size * 1.55 - size * 0.55, w = tw + size * 1.6, h = th + size * 1.3;
  // pinned to the frame's edge it sits at, then kept inside the panel
  { const [ax, ay] = anchor(x, y, x + w, y + h); x += ax; y += ay; }
  { const [dx, dy] = fitIn(x, y, x + w, y + h); x = f1(x + dx); y = f1(y + dy); }
  logText('caption', lines.join(' / '), [x, y, x + w, y + h]);
  return `<g class="${cls}"><rect x="${x}" y="${y}" width="${f1(w)}" height="${f1(h)}" fill="${C.caption}" stroke="${INK}" stroke-width="2.6"/>` + textBlock(lines, x + size * 0.8, y + h / 2, size, { left: true }) + `</g>`;
}
function sfx(text, x, y, size, rot, cls = '', cols = [C.sfx, C.sfxD]) {
  if (window.COMIC_NO_LETTERING) return '';   // covers: no text on preview images
  const u = size / 10, R = rng(text.length * 7);
  let px = 0; const parts = [];
  [...text.toUpperCase()].forEach((ch, i) => {
    const g = G[ch]; if (!g) { px += (ADV[ch] || 7) * u; return; }
    const sc = 1 + i * 0.07, r = (R() - 0.5) * 14, dy = (i % 2 ? -1 : 1) * u * 0.8;
    parts.push({ d: g.map(st => 'M' + st.map(([gx, gy]) => f1(gx * u * sc) + ' ' + f1(gy * u * sc)).join(' L')).join(''), x: px, y: dy - (sc - 1) * 10 * u, r, w: 6 * u * sc });
    px += ((ADV[ch] || 7.7) + 1.6) * u * sc;
  });
  const layer = (w, c, dx = 0, dy = 0, op = 1) => parts.map(p =>
    `<path d="${p.d}" transform="translate(${f1(p.x + dx)} ${f1(p.y + dy)}) rotate(${f1(p.r)} ${f1(p.w / 2)} ${f1(5 * u)})" fill="none" stroke="${c}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`).join('');
  // its box (letters, the thick outline, the drop shadow, the letters' own small tilt), turned
  // by rot about x, y, then shifted inside the panel
  if (parts.length) {
    const half = (u * 3.4 + 12) / 2 + 3 * u;
    const lx0 = Math.min(...parts.map(p => p.x)) - half, lx1 = Math.max(...parts.map(p => p.x + p.w)) + half + 6;
    const ly0 = Math.min(...parts.map(p => p.y)) - half, ly1 = Math.max(...parts.map(p => p.y + p.w / 6 * 10)) + half + 7;
    const a = rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
    const pts = [[lx0, ly0], [lx1, ly0], [lx1, ly1], [lx0, ly1]].map(([X, Y]) => [x + X * ca - Y * sa, y + X * sa + Y * ca]);
    const b = [Math.min(...pts.map(p => p[0])), Math.min(...pts.map(p => p[1])), Math.max(...pts.map(p => p[0])), Math.max(...pts.map(p => p[1]))];
    const [dx, dy] = fitIn(...b);
    x = f1(x + dx); y = f1(y + dy);
    logText('sfx', text, [b[0] + dx, b[1] + dy, b[2] + dx, b[3] + dy]);
  }
  const gid = id('g');
  // the motion class goes on an OUTER group: a CSS animation's transform replaces the
  // transform attribute of its own element, so with both on one <g> the pop-in threw the
  // sound effect to the panel's corner (it vanished whenever its panel was the zoomed one)
  return `<g class="${cls}"><g transform="translate(${x} ${y}) rotate(${rot})"><linearGradient id="${gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${cols[0]}"/><stop offset="1" stop-color="${cols[1]}"/></linearGradient>` +
    layer(u * 3.4 + 12, INK, 6, 7) + layer(u * 3.4 + 9, INK) + layer(u * 3.4, `url(#${gid})`) + layer(u * 0.9, '#fff', -u * 0.5, -u * 0.6, 0.75) + `</g></g>`;
}

// ---- props --------------------------------------------------------------------------
function ball(cx, cy, r, cls = '') {
  const inner = `<path d="M${f1(cx - r)} ${f1(cy + r * 0.1)} Q${f1(cx)} ${f1(cy - r * 0.55)} ${f1(cx + r)} ${f1(cy + r * 0.1)}" fill="none" stroke="#fff" stroke-width="${f1(r * 0.28)}"/>` +
    `<ellipse cx="${f1(cx - r * 0.4)}" cy="${f1(cy - r * 0.45)}" rx="${f1(r * 0.22)}" ry="${f1(r * 0.13)}" fill="#fff" opacity="0.85" transform="rotate(-30 ${f1(cx - r * 0.4)} ${f1(cy - r * 0.45)})"/>`;
  return `<g class="${cls}">${part(circlePts(cx, cy, r, r, 18), C.ball, C.ballD, { inner, shade: r / 26, weight: r > 14 ? 3 : 0 })}</g>`;
}
function cloud(cx, cy, w, cls = '', col = '#fff', shadeCol = '#cfe9f6') {
  const R = rng(Math.round(cx * 7 + cy)), cs = [];
  for (let i = 0; i < 5; i++) { const t = i / 4; cs.push([cx - w / 2 + w * t, cy - Math.sin(Math.PI * t) * w * 0.12, w * (0.16 + 0.1 * Math.sin(Math.PI * t) + R() * 0.03)]); }
  cs.push([cx, cy + w * 0.06, w * 0.24]);
  const ring = cs.map(c => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(c[2])}"/>`).join('');
  return `<g class="${cls}"><g fill="${col}" stroke="${INK}" stroke-width="${LINE}">${ring}</g><g fill="${col}">${ring}</g>` +
    `<g fill="${shadeCol}">${cs.map(c => `<circle cx="${f1(c[0] + c[2] * 0.18)}" cy="${f1(c[1] + c[2] * 0.25)}" r="${f1(c[2] * 0.75)}"/>`).join('')}</g>` +
    `<g fill="${col}">${cs.map(c => `<circle cx="${f1(c[0] - c[2] * 0.08)}" cy="${f1(c[1] - c[2] * 0.12)}" r="${f1(c[2] * 0.78)}"/>`).join('')}</g></g>`;
}
function sun(cx, cy, r) {
  let rays = '';
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2, a0 = a - 0.11, a1 = a + 0.11;
    rays += `<polygon points="${P([[cx + Math.cos(a0) * r * 1.2, cy + Math.sin(a0) * r * 1.2], [cx + Math.cos(a) * r * 1.75, cy + Math.sin(a) * r * 1.75], [cx + Math.cos(a1) * r * 1.2, cy + Math.sin(a1) * r * 1.2]])}" fill="${C.sun}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  }
  return `<g>${rays}${part(circlePts(cx, cy, r, r, 20), C.sun, C.sunD, { weight: 3 })}</g>`;
}
// Ben-Day sky: base + dots that grow toward the top. dots: 'dotsSky' | 'dotsSky2' | 'dotsNight' | 'dotsSpace' | 'dotsDusk'
function sky(x0, y0, x1, y1, base, dotsId) {
  let s = `<rect x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}" fill="${base}"/>`;
  const h = (y1 - y0) / 3;
  for (let i = 0; i < 3; i++) s += `<rect x="${x0}" y="${f1(y0 + i * h)}" width="${x1 - x0}" height="${f1(h + 1)}" fill="url(#${U}-${dotsId}${i})"/>`;
  return s;
}
function stars(x0, y0, x1, y1, n, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), r = 1.5 + R() * 3;
    s += R() < 0.2 ? sparkle(x, y, r * 3) : `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="#fff"/>`;
  }
  return s;
}
function fence(x0, x1, top, bottom) {
  let s = `<rect x="${x0}" y="${f1(top + (bottom - top) * 0.25)}" width="${x1 - x0}" height="12" fill="${C.woodD}" stroke="${INK}" stroke-width="2.4"/><rect x="${x0}" y="${f1(top + (bottom - top) * 0.7)}" width="${x1 - x0}" height="12" fill="${C.woodD}" stroke="${INK}" stroke-width="2.4"/>`;
  const R = rng(x0 + top);
  for (let x = x0 - 8; x < x1; x += 40) {
    const t = top + (R() - 0.5) * 6, pts = [[x + 3, t + 14], [x + 18, t], [x + 33, t + 14], [x + 33, bottom], [x + 3, bottom]];
    s += `<polygon points="${P(pts)}" fill="${C.wood}"/><polygon points="${P([[x + 26, t + 8], [x + 33, t + 14], [x + 33, bottom], [x + 26, bottom]])}" fill="${C.woodD}"/>`;
    s += `<polygon points="${P(pts)}" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
    s += brush([[x + 12, t + 22], [x + 13, t + 46], [x + 11, t + 70]], 1.6) + brush([[x + 20, bottom - 30], [x + 21, bottom - 10]], 1.4);
  }
  return s;
}
function grass(x0, x1, top, bottom, seed) {
  const R = rng(seed), pts = [[x0, bottom], [x0, top + 6]];
  for (let x = x0; x <= x1; x += 9) pts.push([x, top + (x / 9 % 2 ? -6 - R() * 8 : 4)]);
  pts.push([x1, top + 6], [x1, bottom]);
  let s = `<polygon points="${P(pts)}" fill="${C.grass}"/><rect x="${x0}" y="${f1(top + (bottom - top) * 0.55)}" width="${x1 - x0}" height="${f1(bottom - top)}" fill="url(#${U}-dotsGrass)" opacity="0.5"/>`;
  s += `<polyline points="${P(pts.slice(1, -1))}" fill="none" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>`;
  for (let i = 0; i < (x1 - x0) / 26; i++) {
    const x = x0 + R() * (x1 - x0), y = top + 16 + R() * (bottom - top - 20);
    s += brush([[x - 5, y + 6], [x - 3, y - 4]], 2.2) + brush([[x + 2, y + 6], [x + 3, y - 7]], 2.2) + brush([[x + 8, y + 6], [x + 9, y - 2]], 2);
  }
  return s;
}
function bush(cx, cy, w, seed) {
  const R = rng(seed), cs = [];
  for (let i = 0; i < 6; i++) { const t = i / 5; cs.push([cx - w / 2 + w * t, cy - Math.sin(Math.PI * t) * w * 0.25 + R() * 6, w * (0.15 + 0.06 * Math.sin(Math.PI * t))]); }
  const ring = cs.map(c => `<circle cx="${f1(c[0])}" cy="${f1(c[1])}" r="${f1(c[2])}"/>`).join('');
  return `<g fill="${C.bushD}" stroke="${INK}" stroke-width="${LINE}">${ring}</g><g fill="${C.bushD}">${ring}</g><g fill="${C.bush}">${cs.map(c => `<circle cx="${f1(c[0] - c[2] * 0.15)}" cy="${f1(c[1] - c[2] * 0.2)}" r="${f1(c[2] * 0.8)}"/>`).join('')}</g>` +
    cs.map(c => brush([[c[0] - c[2] * 0.4, c[1] - c[2] * 0.1], [c[0] - c[2] * 0.1, c[1] - c[2] * 0.45]], 2.4, { fill: '#8fd46a' })).join('');
}
function house(x0, x1, top, bottom) {
  let s = part([[x0, top], [x1, top], [x1, bottom], [x0, bottom]], C.wall, C.wallD, { d: `M${x0} ${top}H${x1}V${bottom}H${x0}Z`, shade: 1.4 });
  for (let y = top + 22; y < bottom; y += 22) s += line([[x0, y], [x1, y]], 1.6, C.wallD);
  s += `<polygon points="${P([[x0 - 10, top], [x1 + 18, top], [x1 + 8, top - 18], [x0, top - 18]])}" fill="#b7452f" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"/>`;
  const wx = x0 + 22, wy = top + 40, ww = (x1 - x0) - 48, wh = 74;
  s += `<rect x="${wx - 6}" y="${wy - 6}" width="${ww + 12}" height="${wh + 12}" fill="#fff" stroke="${INK}" stroke-width="${LINE}"/><rect x="${wx}" y="${wy}" width="${ww}" height="${wh}" fill="${C.glass}" stroke="${INK}" stroke-width="2"/>`;
  s += line([[wx + ww / 2, wy], [wx + ww / 2, wy + wh]], 3.5, '#fff') + line([[wx, wy + wh / 2], [wx + ww, wy + wh / 2]], 3.5, '#fff') + brush([[wx + 6, wy + 30], [wx + 22, wy + 8]], 4, { fill: '#fff', op: 0.9 });
  return s;
}
function burst(cx, cy, R0, r0, n, seed, c1 = C.burst, c2 = C.burst2) {
  const R = rng(seed), pts = [], pts2 = [];
  for (let i = 0; i < n * 2; i++) {
    const a = i / (n * 2) * Math.PI * 2, rr = (i % 2 ? r0 : R0) * (0.85 + R() * 0.3);
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]); pts2.push([cx + Math.cos(a) * rr * 0.62, cy + Math.sin(a) * rr * 0.62]);
  }
  return `<polygon points="${P(pts)}" fill="${c1}" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"/><polygon points="${P(pts2)}" fill="${c2}" opacity="0.85"/>`;
}
function smallBird(cx, cy, s, cls = '') {
  return `<g class="${cls}" transform="translate(${cx} ${cy}) scale(${s})">` + part(circlePts(0, 0, 13, 8, 14), '#fff', '#d5e3ea', { lw: 2.4 }) +
    `<g class="${cls}-wing">${part([[-4, -2], [-22, -22], [-6, -14], [4, -4]], '#fff', '#d5e3ea', { lw: 2.4, shade: 0.5 })}</g>` +
    `<polygon points="12,-3 22,0 12,3" fill="${C.sun}" stroke="${INK}" stroke-width="2"/><circle cx="7" cy="-3" r="1.8" fill="${INK}"/></g>`;
}
function moon(cx, cy, r) {
  let s = part(circlePts(cx, cy, r, r, 22), C.moon, C.moonD, { shade: r / 40, weight: 3 });
  [[-0.3, -0.25, 0.22], [0.35, 0.1, 0.16], [-0.05, 0.42, 0.13], [0.2, -0.45, 0.1]].forEach(([x, y, k]) => { s += `<circle cx="${f1(cx + x * r)}" cy="${f1(cy + y * r)}" r="${f1(k * r)}" fill="${C.moonD}" stroke="${INK}" stroke-width="1.6" opacity="0.9"/>`; });
  return s;
}
function sparkle(cx, cy, r, cls = '') {
  return `<g class="${cls}"><path d="M${f1(cx)} ${f1(cy - r)}Q${f1(cx + r * 0.16)} ${f1(cy - r * 0.16)} ${f1(cx + r)} ${f1(cy)}Q${f1(cx + r * 0.16)} ${f1(cy + r * 0.16)} ${f1(cx)} ${f1(cy + r)}Q${f1(cx - r * 0.16)} ${f1(cy + r * 0.16)} ${f1(cx - r)} ${f1(cy)}Q${f1(cx - r * 0.16)} ${f1(cy - r * 0.16)} ${f1(cx)} ${f1(cy - r)}Z" fill="#fff" stroke="${INK}" stroke-width="2"/></g>`;
}
function bulb(cx, cy, r, cls = '') {
  let s = `<g class="${cls}"><circle cx="${cx}" cy="${cy}" r="${r * 2.1}" fill="url(#${U}-glow)"/>`, rays = '';
  for (let i = 0; i < 9; i++) { const a = -Math.PI / 2 + (i - 4) * 0.36; rays += brush([[cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r * 1.35], [cx + Math.cos(a) * r * 2, cy + Math.sin(a) * r * 2]], 5, { fill: C.bulb }); }
  s += `<g class="${cls}-rays">${rays}</g>` + part(circlePts(cx, cy, r, r * 1.05, 18), C.bulb, C.bulbD, { weight: 2.4, shade: r / 30 });
  s += `<rect x="${cx - r * 0.45}" y="${cy + r * 0.95}" width="${r * 0.9}" height="${r * 0.55}" rx="3" fill="#b9bec4" stroke="${INK}" stroke-width="2.4"/>`;
  return s + brush([[cx - r * 0.55, cy - r * 0.1], [cx - r * 0.35, cy - r * 0.6]], 5, { fill: '#fff' }) + '</g>';
}
// lines rushing in to a point (manga focus lines)
function focusLines(cx, cy, n, r0, r1, col = '#fff', seed = 19, op = 0.9) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a = i / n * Math.PI * 2 + R() * 0.05, w = 0.012 + R() * 0.02, rr = r0 + R() * r0 * 0.5;
    s += `<polygon points="${P([[cx + Math.cos(a - w) * r1, cy + Math.sin(a - w) * r1], [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr], [cx + Math.cos(a + w) * r1, cy + Math.sin(a + w) * r1]])}" fill="${col}" opacity="${op}"/>`;
  }
  return s;
}
function speedLines(x0, y0, x1, y1, n, seed, dir = 'down', col = '#fff') {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0), l = 40 + R() * 90;
    s += dir === 'down' ? brush([[x, y], [x + 2, y + l]], 2 + R() * 2, { fill: col, op: 0.75 }) : brush([[x, y], [x + l, y + 2]], 2 + R() * 2, { fill: col, op: 0.75 });
  }
  return s;
}
// the cardboard rocket: points up, base at 0, 0, about 300 tall at s = 1; windows: list of inner drawings for the portholes
function rocket(windows = [], o = {}) {
  const body = [[0, -300], [34, -250], [56, -170], [62, -80], [56, -10], [-56, -10], [-62, -80], [-56, -170], [-34, -250]];
  let s = '';
  // fins
  s += part([[-56, -90], [-104, -20], [-100, 18], [-56, -20]], C.fin, C.finD, { weight: 2.6 });
  s += part([[56, -90], [104, -20], [100, 18], [56, -20]], C.fin, C.finD, { weight: 2.6 });
  // painted stars and tape over the body
  const inner = [[-30, -200, 12], [30, -130, 10], [-26, -60, 9], [34, -40, 8]].map(([x, y, r]) => starShape(x, y, r, C.fin)).join('') +
    `<rect x="-70" y="-160" width="140" height="10" fill="#e9d9b5" opacity="0.9"/>` + brush([[-40, -280], [-20, -296]], 4, { fill: '#fff', op: 0.6 }) +
    brush([[-48, -200], [-54, -120]], 5, { fill: '#fff', op: 0.35 });
  s += part(body, o.col || C.rocket, o.colD || C.rocketD, { inner, weight: 3.4 });
  s += part([[0, -300], [20, -272], [-20, -272]], C.fin, C.finD, { shade: 0.5 });
  // portholes
  const ports = [[0, -215], [0, -130], [0, -60]].slice(0, Math.max(1, windows.length || 1));
  ports.forEach(([x, y], i) => {
    const cid = id('w');
    s += `<circle cx="${x}" cy="${y}" r="27" fill="#e9eef2" stroke="${INK}" stroke-width="${LINE}"/>`;
    s += `<clipPath id="${cid}"><circle cx="${x}" cy="${y}" r="20"/></clipPath><circle cx="${x}" cy="${y}" r="20" fill="${C.glass}"/>`;
    if (windows[i]) s += `<g clip-path="url(#${cid})">${windows[i](x, y)}</g>`;
    s += `<circle cx="${x}" cy="${y}" r="20" fill="none" stroke="${INK}" stroke-width="2.4"/>` + brush([[x - 12, y - 4], [x - 6, y - 13]], 3.6, { fill: '#fff', op: 0.8 });
  });
  // nozzle
  s += part([[-30, -10], [30, -10], [40, 18], [-40, 18]], '#9aa0a8', '#6f757d', { shade: 0.6 });
  return s;
}
function starShape(x, y, r, col) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr]); }
  return `<polygon points="${P(pts)}" fill="${col}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round"/>`;
}
function flame(cx, cy, w, h, cls = '') {
  const outer = [[cx - w / 2, cy], [cx - w * 0.3, cy + h * 0.5], [cx - w * 0.12, cy + h * 0.8], [cx, cy + h], [cx + w * 0.12, cy + h * 0.8], [cx + w * 0.3, cy + h * 0.5], [cx + w / 2, cy]];
  const inner = outer.map(([x, y]) => [cx + (x - cx) * 0.55, cy + (y - cy) * 0.6]);
  return `<g class="${cls}">${part(outer, C.flame, C.flameD, { shade: 0.8 })}${part(inner, '#fff3a6', null, { line: false })}</g>`;
}
function smoke(cx, cy, w, seed, cls = '') { return cloud(cx, cy, w, cls, '#f1ede4', '#d6d0c2'); }
function earth(cx, cy, r, cls = '') {
  const land = [[-0.5, -0.4, 0.32, 0.22], [0.2, 0.1, 0.28, 0.34], [-0.2, 0.5, 0.22, 0.14], [0.55, -0.45, 0.16, 0.12]]
    .map(([x, y, rx, ry], i) => `<path d="${smoothPath(circlePts(cx + x * r, cy + y * r, rx * r, ry * r, 14, i).map(([px, py], k) => [px + Math.sin(k * 2.1 + i) * r * 0.03, py + Math.cos(k * 1.7) * r * 0.03]), true)}" fill="${C.land}" stroke="${INK}" stroke-width="2"/>`).join('');
  const clouds = [[-0.1, -0.15], [0.4, 0.4], [-0.55, 0.15]].map(([x, y]) => brush([[cx + (x - 0.15) * r, cy + y * r], [cx + (x + 0.15) * r, cy + (y - 0.03) * r]], r * 0.06, { fill: '#fff', op: 0.85 })).join('');
  return `<g class="${cls}">${part(circlePts(cx, cy, r, r, 30), C.sea, C.seaD, { inner: land + clouds, shade: r / 50, weight: 3 })}</g>`;
}
function plane(cx, cy, s, faces = [], cls = '') {
  let g = part([[-120, -14], [100, -18], [130, -4], [100, 14], [-110, 14], [-140, -34], [-118, -34]], C.planeW, '#d5d9dc', { weight: 2.6 });
  g += part([[-30, 4], [20, 4], [-10, 60], [-40, 60]], '#d5d9dc', '#aab0b6', { shade: 0.5 });
  for (let i = 0; i < 6; i++) {
    const x = -80 + i * 28;
    g += `<circle cx="${x}" cy="-4" r="8" fill="${C.glass}" stroke="${INK}" stroke-width="2"/>`;
    if (faces[i]) g += `<circle cx="${x}" cy="-3" r="5" fill="${faces[i]}"/><circle cx="${x - 1.6}" cy="-4.4" r="0.9" fill="${INK}"/><circle cx="${x + 1.6}" cy="-4.4" r="0.9" fill="${INK}"/>`;
  }
  g += line([[-130, 2], [118, -2]], 3, C.scarf);
  return `<g class="${cls}" transform="translate(${cx} ${cy}) scale(${s})">${g}</g>`;
}
function goose(cx, cy, s, flip = 1, cls = '') {
  let g = part([[-30, 0], [-10, -12], [20, -10], [34, 0], [20, 10], [-14, 10]], C.goose, C.gooseD, { lw: 2.6 });
  g += brush([[26, -4], [44, -20], [56, -22]], 10, { fill: INK, flat: true }) + `<polygon points="56,-26 68,-21 56,-17" fill="${C.beak}" stroke="${INK}" stroke-width="2"/>` +
    `<circle cx="52" cy="-23" r="2.2" fill="#fff"/><circle cx="52" cy="-23" r="1" fill="${INK}"/>`;
  g += `<g class="${cls}-wing">${part([[-6, -6], [-24, -46], [10, -26], [12, -8]], C.goose, C.gooseD, { lw: 2.4, shade: 0.6 })}</g>`;
  return `<g class="${cls}" transform="translate(${cx} ${cy}) scale(${s * flip} ${s})">${g}</g>`;
}
function satellite(cx, cy, s, cls = '') {
  let g = `<rect x="-90" y="-16" width="60" height="32" fill="#2b4d8f" stroke="${INK}" stroke-width="2.6"/><rect x="30" y="-16" width="60" height="32" fill="#2b4d8f" stroke="${INK}" stroke-width="2.6"/>`;
  for (let i = 1; i < 4; i++) g += line([[-90 + i * 15, -16], [-90 + i * 15, 16]], 1.6, '#8fb3e8') + line([[30 + i * 15, -16], [30 + i * 15, 16]], 1.6, '#8fb3e8');
  g += line([[-30, 0], [-20, 0]], 3) + line([[20, 0], [30, 0]], 3);
  g += part([[-20, -22], [20, -22], [20, 22], [-20, 22]], '#d9dde2', '#a9aeb6', { d: 'M-20 -22H20V22H-20Z', shade: 0.6 });
  g += line([[0, -22], [0, -40]], 2.4) + `<circle cx="0" cy="-42" r="4" fill="${C.scarf}" stroke="${INK}" stroke-width="2"/>`;
  return `<g class="${cls}" transform="translate(${cx} ${cy}) scale(${s}) rotate(-18)">${g}</g>`;
}
function parachute(cx, cy, w, cls = '') {
  const h = w * 0.55, pts = [];
  for (let i = 0; i <= 12; i++) { const a = Math.PI + i / 12 * Math.PI; pts.push([cx + Math.cos(a) * w / 2, cy + Math.sin(a) * h]); }
  for (let i = 4; i >= 0; i--) { const x = cx - w / 2 + (w * (i + 0.5)) / 5; pts.push([x + w * 0.1, cy + 6], [x, cy - 4]); }
  let s = part(pts, '#fff', '#dfe6ea', { weight: 3, inner: [0, 1, 2, 3, 4].map(i => i % 2 ? '' : `<path d="M${f1(cx - w / 2 + w * i / 5)} ${cy + 10}L${f1(cx)} ${f1(cy - h)}L${f1(cx - w / 2 + w * (i + 1) / 5)} ${cy + 10}Z" fill="${C.scarf}"/>`).join('') });
  return `<g class="${cls}">${s}</g>`;
}
function splash(cx, cy, w, h, cls = '') {
  let s = '';
  const R = rng(9);
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.28, l = h * (0.6 + R() * 0.4);
    const tip = [cx + Math.cos(a) * l * 0.6, cy + Math.sin(a) * l];
    s += part([[cx + (i - 4) * w * 0.05 - 10, cy], tip, [cx + (i - 4) * w * 0.05 + 10, cy]], C.water, C.waterD, { lw: 2.6, shade: 0.4, d: `M${f1(cx + (i - 4) * w * 0.05 - 12)} ${cy} Q${f1(tip[0] - 8)} ${f1((cy + tip[1]) / 2)} ${f1(tip[0])} ${f1(tip[1])} Q${f1(tip[0] + 8)} ${f1((cy + tip[1]) / 2)} ${f1(cx + (i - 4) * w * 0.05 + 12)} ${cy}Z` });
    s += `<circle cx="${f1(tip[0] + (R() - 0.5) * 30)}" cy="${f1(tip[1] - 12 - R() * 20)}" r="${f1(5 + R() * 5)}" fill="${C.water}" stroke="${INK}" stroke-width="2"/>`;
  }
  return `<g class="${cls}">${s}</g>`;
}
function drops(cx, cy, r, n, seed) {
  const R = rng(seed); let s = '';
  for (let i = 0; i < n; i++) {
    const a = R() * Math.PI * 2, d = r * (0.8 + R() * 0.5), x = cx + Math.cos(a) * d, y = cy + Math.sin(a) * d * 0.8;
    s += part([[x, y - 9], [x + 6, y + 2], [x, y + 7], [x - 6, y + 2]], C.water, C.waterD, { shade: 0.3, lw: 2 });
  }
  return s;
}
function bone(cx, cy, s, rot = 0, cls = '') {
  const g = part([[-26, -5], [26, -5], [26, 5], [-26, 5]], '#fbf3e2', '#ddd0b2', { d: 'M-24 -5H24A8 8 0 1 1 30 -12A8 8 0 1 1 30 12A8 8 0 1 1 24 5H-24A8 8 0 1 1 -30 12A8 8 0 1 1 -30 -12A8 8 0 1 1 -24 -5Z', shade: 0.4 });
  return `<g class="${cls}" transform="translate(${cx} ${cy}) rotate(${rot}) scale(${s})">${g}</g>`;
}
function moonGround(x0, x1, top, bottom, seed) {
  const R = rng(seed), pts = [[x0, bottom], [x0, top]];
  for (let x = x0; x <= x1; x += 30) pts.push([x, top + Math.sin(x * 0.02) * 10 + (R() - 0.5) * 6]);
  pts.push([x1, top], [x1, bottom]);
  let s = part(pts, '#d9d4c3', '#a9a28c', { shade: 1.2, d: 'M' + P(pts) + 'Z' });
  for (let i = 0; i < (x1 - x0) / 70; i++) {
    const x = x0 + R() * (x1 - x0), y = top + 30 + R() * (bottom - top - 40), r = 14 + R() * 26;
    s += `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(r)}" ry="${f1(r * 0.35)}" fill="#a9a28c" stroke="${INK}" stroke-width="2"/><ellipse cx="${f1(x + 2)}" cy="${f1(y + 2)}" rx="${f1(r * 0.75)}" ry="${f1(r * 0.22)}" fill="#bdb6a0"/>`;
  }
  return s;
}

// ---- page building ----------------------------------------------------------------------
const PAGES = [];          // story.js pushes { template, panels: [fn(u) -> svg], alt }
function defs(u) {
  const dot = (name, col, r, gap) => `<pattern id="${u}-${name}" width="${gap}" height="${gap}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="${gap / 2}" cy="${gap / 2}" r="${r}" fill="${col}"/></pattern>`;
  return dot('dots', INK, 1.5, 6) +
    [2.3, 1.7, 1.1].map((r, i) => dot('dotsSky' + i, C.skyDot, r, 7.5)).join('') +
    [2.4, 1.8, 1.2].map((r, i) => dot('dotsSky2' + i, C.sky2Dot, r, 7.5)).join('') +
    [2.2, 1.8, 1.4].map((r, i) => dot('dotsNight' + i, C.nightDot, r, 7)).join('') +
    [2.2, 1.9, 1.6].map((r, i) => dot('dotsSpace' + i, C.spaceDot, r, 7)).join('') +
    [2.4, 1.8, 1.2].map((r, i) => dot('dotsDusk' + i, C.duskDot, r, 7.5)).join('') +
    dot('dotsGrass', C.grassD, 1.6, 7) +
    `<radialGradient id="${u}-glow"><stop offset="0" stop-color="#fff6a0" stop-opacity="0.95"/><stop offset="1" stop-color="#fff6a0" stop-opacity="0"/></radialGradient>` +
    // the paper grain: in the browser a small ready-made noise tile (an image pattern); a live
    // feTurbulence filter blended over the whole page was recomputed on the CPU at every repaint
    // (each panel animation), which made the book crawl on iPads. Node (covers) keeps the filter.
    (GRAIN_TILE
      ? `<pattern id="${u}-grainp" width="${GRAIN_PX}" height="${GRAIN_PX}" patternUnits="userSpaceOnUse"><image href="${GRAIN_TILE}" width="${GRAIN_PX}" height="${GRAIN_PX}"/></pattern>`
      : `<filter id="${u}-grain" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n"/>` +
        `<feColorMatrix in="n" type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.38  0 0 0 0 0.28  0 0 0 ${GRAIN * 2.2} 0"/></filter>`);
}
// the grain tile (browser only): brown specks of the filter's colour and strength, plain alpha
let GRAIN_TILE = null;
const GRAIN_PX = 160;
function makeGrainTile() {
  if (GRAIN_TILE || typeof document === 'undefined') return;
  try {
    const c = document.createElement('canvas'); c.width = c.height = GRAIN_PX;
    const x = c.getContext('2d'), img = x.createImageData(GRAIN_PX, GRAIN_PX), d = img.data, R = rng(3);
    for (let i = 0; i < GRAIN_PX * GRAIN_PX; i++) {
      const v = 0.5 + (R() + R() - 1) * 0.45;                 // like the fractal noise: mostly mid, some light / dark
      d[i * 4] = 115; d[i * 4 + 1] = 97; d[i * 4 + 2] = 71; d[i * 4 + 3] = Math.round(255 * clamp01(v) * GRAIN * 2.2 * 0.85);
    }
    x.putImageData(img, 0, 0);
    GRAIN_TILE = c.toDataURL('image/png');
  } catch (e) { GRAIN_TILE = null; }
}
const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
function pageSvg(u, layout, pageIndex, extraCss = '') {
  U = u; N = 0;
  const pg = PAGES[pageIndex], T = TEMPLATES[pg.template];
  const [W, H] = SIZES[layout], frames = layout === 'portrait' ? T.design : T.land;
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">`;
  s += `<defs>${defs(u)}${frames.map((p, i) => `<clipPath id="${u}-pc${i}"><polygon points="${P(p)}"/></clipPath>`).join('')}</defs><style>${css(u)}${(pg.css || (() => ''))(u)}${extraCss}</style>`;
  s += `<rect width="${W}" height="${H}" fill="${GUTTER}"/>`;
  pg.panels.forEach((b, i) => {
    const [dx, dy, dw, dh] = bbox(T.design[i]), [fx, fy, fw, fh] = bbox(frames[i]);
    const k = Math.min(fw / dw, fh / dh), tx = fx + (fw - dw * k) / 2 - dx * k, ty = fy + (fh - dh * k) / 2 - dy * k;
    // poly: the part of the drawing really shown = the shown frame, mapped back into the drawing
    FRAME = { poly: frames[i].map(([x, y]) => [(x - tx) / k, (y - ty) / k]), d: [dx, dy, dw, dh], real: [fx, fy, fw, fh], k, tx, ty };
    const drawn = b(u, T.design[i]);
    FRAME = null;
    s += `<g class="cm-panel ${u}-panel" data-panel="${i}"><g clip-path="url(#${u}-pc${i})"><g transform="translate(${f1(tx)} ${f1(ty)}) scale(${k.toFixed(4)})">${drawn}</g></g>` +
      `<polygon points="${P(frames[i])}" fill="none" stroke="${INK}" stroke-width="${BORDER}" stroke-linejoin="miter"/></g>`;
  });
  s += GRAIN_TILE
    ? `<rect width="${W}" height="${H}" fill="url(#${u}-grainp)" pointer-events="none"/>`
    : `<rect width="${W}" height="${H}" filter="url(#${u}-grain)" style="mix-blend-mode:multiply" pointer-events="none"/>`;
  s += `<rect x="3" y="3" width="${W - 6}" height="${H - 6}" fill="none" stroke="${PAPER}" stroke-width="6"/>`;
  return s + '</svg>';
}
// the shared motions: they play when a panel gets `cm-on`, and end on the drawn pose
function css(u) {
  const fb = 'transform-box:fill-box;';
  return `
  .${u}-panel{transition:opacity .45s ease}
  .cm-reading .${u}-panel{opacity:${DIM}} .cm-reading .${u}-panel.cm-on{opacity:1}
  .cm-on .${u}-bub{${fb}transform-origin:50% 50%;animation:${u}-pop .45s cubic-bezier(.3,1.6,.5,1) .35s both}
  .cm-on .${u}-sfx{${fb}transform-origin:50% 50%;animation:${u}-sfx .5s cubic-bezier(.3,1.7,.5,1) .15s both}
  .cm-on .${u}-burst{${fb}transform-origin:50% 50%;animation:${u}-burst .6s ease-out both}
  .cm-on .${u}-jolt{animation:${u}-jolt .45s ease-out .1s both}
  .cm-on .${u}-hop{animation:${u}-hop .7s cubic-bezier(.3,1.5,.5,1) .1s both}
  .cm-on .${u}-rise{animation:${u}-rise 1.6s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-fall{animation:${u}-fall 1.2s cubic-bezier(.5,0,.8,.6) both}
  .cm-on .${u}-slideL{animation:${u}-slideL 1.6s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-slideR{animation:${u}-slideR 1.6s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-speed{animation:${u}-stream .5s linear 4}
  .cm-on .${u}-shake{animation:${u}-shake .12s linear 8}
  .cm-on .${u}-spin{${fb}transform-origin:50% 50%;animation:${u}-spin 3s linear both}
  .cm-on .${u}-float{animation:${u}-float 2.4s ease-in-out both}
  .cm-on .${u}-grow{${fb}transform-origin:50% 50%;animation:${u}-grow 1.4s cubic-bezier(.2,.9,.3,1) both}
  .cm-on .${u}-twinkle{${fb}transform-origin:50% 50%;animation:${u}-twinkle .7s ease-in-out 3}
  .cm-on .${u}-flap-wing{${fb}transform-origin:80% 100%;animation:${u}-flap .3s ease-in-out 6}
  .cm-on .${u}-bulb{${fb}transform-origin:50% 60%;animation:${u}-bulb .9s steps(1,end) .3s both}
  .cm-on .${u}-focus{${fb}transform-origin:50% 50%;animation:${u}-focus .7s ease-out both}
  @keyframes ${u}-pop{0%{transform:scale(.15);opacity:0}100%{transform:scale(1);opacity:1}}
  @keyframes ${u}-sfx{0%{transform:scale(0) rotate(-20deg)}100%{transform:scale(1)}}
  @keyframes ${u}-burst{0%{transform:scale(.4) rotate(-12deg)}100%{transform:none}}
  @keyframes ${u}-jolt{0%{transform:translate(0,14px)}40%{transform:translate(0,-10px)}100%{transform:none}}
  @keyframes ${u}-hop{0%{transform:none}40%{transform:translate(0,-34px)}100%{transform:none}}
  @keyframes ${u}-rise{0%{transform:translate(0,230px)}100%{transform:none}}
  @keyframes ${u}-fall{0%{transform:translate(0,-260px)}100%{transform:none}}
  @keyframes ${u}-slideL{0%{transform:translate(-260px,0)}100%{transform:none}}
  @keyframes ${u}-slideR{0%{transform:translate(260px,0)}100%{transform:none}}
  @keyframes ${u}-stream{0%{transform:translate(0,-90px)}100%{transform:none}}
  @keyframes ${u}-shake{0%{transform:translate(0,0)}25%{transform:translate(4px,-2px)}50%{transform:translate(-3px,2px)}75%{transform:translate(2px,3px)}100%{transform:none}}
  @keyframes ${u}-spin{0%{transform:rotate(-40deg)}100%{transform:none}}
  @keyframes ${u}-float{0%{transform:translate(0,30px)}50%{transform:translate(0,-12px)}100%{transform:none}}
  @keyframes ${u}-grow{0%{transform:scale(.4)}100%{transform:none}}
  @keyframes ${u}-twinkle{0%,100%{transform:scale(1)}50%{transform:scale(1.6)}}
  @keyframes ${u}-flap{0%,100%{transform:none}50%{transform:scaleY(-.7)}}
  @keyframes ${u}-bulb{0%{opacity:0}20%{opacity:1}35%{opacity:0}50%{opacity:1}65%{opacity:.2}80%,100%{opacity:1}}
  @keyframes ${u}-focus{0%{transform:scale(1.25);opacity:.3}100%{transform:none;opacity:1}}
  @media (prefers-reduced-motion:reduce){.cm-on *{animation:none!important}}`;
}

root.COMIC = { INK, LINE, C, BLEED, TEMPLATES, PAGES, f1, P, id: k => id(k), rng, smoothPath, bbox,
  sample, brush, line, part, circlePts, place, letters, textBlock, balloon, caption, sfx,
  ball, cloud, sun, sky, stars, fence, grass, bush, house, burst, smallBird, moon, sparkle, bulb, focusLines, speedLines,
  rocket, starShape, flame, smoke, earth, plane, goose, satellite, parachute, splash, drops, bone, moonGround, pageSvg };

// ---- the reader (browser only) ------------------------------------------------------------
if (typeof document === 'undefined') return;
let seq = 0, cur = null;
makeGrainTile();                         // the paper grain as a ready-made tile (see defs)
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const pickLayout = () => (innerWidth < 820 && innerHeight > innerWidth) ? 'portrait' : 'landscape';
function freeBox() {
  let top = 12, left = 12, right = 12, bottom = 12;
  const lib = document.querySelector('.library-btn'), nav = document.querySelector('.page-nav'), mus = document.querySelector('.music-btn');
  const musR = mus && mus.offsetParent ? mus.getBoundingClientRect() : null, r = nav ? nav.getBoundingClientRect() : null;
  if (r && r.right < innerWidth * 0.4 && r.top < innerHeight * 0.6) {
    left = Math.max(left, r.right + 10, lib ? lib.getBoundingClientRect().right + 10 : 0);
    if (musR) right = Math.max(right, innerWidth - musR.left + 10);
  } else {
    if (lib) top = Math.max(top, lib.getBoundingClientRect().bottom + 10);
    if (musR) top = Math.max(top, musR.bottom + 10);
    if (r) bottom = Math.max(bottom, innerHeight - r.top + 10);
  }
  return { top, left, right, bottom };
}
// warm: the engine's prerender of the NEXT page parked its placeholder; the page
// is drawn and laid out now but kept invisible (no body.cm-up) until show()
function mount(ph, warm) {
  const host = ph.closest('.obj-host'), pageIndex = +ph.getAttribute('data-comic');
  const pg = PAGES[pageIndex], u = 'cm' + (++seq);
  const live = document.createElement('div');
  live.className = 'cm-live'; live.tabIndex = 0;
  live.setAttribute('role', 'img');
  live.setAttribute('aria-label', (pg.alt || 'A comic page.') + ' Tap or press Space to read it panel by panel.');
  if (warm) { live.style.visibility = 'hidden'; live.setAttribute('aria-hidden', 'true'); live.tabIndex = -1; }
  document.body.appendChild(live);
  if (!warm) document.body.classList.add('cm-up');
  // the page's shadow: a plain box-shadow on a div behind the page (a filter: drop-shadow on the
  // page itself was re-filtered at every animation frame, very slow on iPads)
  const shade = document.createElement('div');
  shade.className = 'cm-shade';
  if (warm) shade.style.visibility = 'hidden';
  document.body.appendChild(shade);
  let name = '', svg = null, panels = [], frames = null, size = null, step = -1, read = false, vb = [0, 0, 1, 1], raf = 0, anim = null, goal = null;
  const place = () => { const f = freeBox(); Object.assign(live.style, { top: f.top + 'px', left: f.left + 'px', right: f.right + 'px', bottom: f.bottom + 'px' }); };
  // the shadow under what shows of the page when the view box v (fitted to the live box) is up
  // It moves by a GPU transform from its old box to the new one (a transition on left / top /
  // width / height repainted the big blurred shadow at every frame).
  let shadeBox = null, shadeAnim = null;
  const shadeTo = (v, move) => {
    const r = live.getBoundingClientRect(); if (!r.width || !size) return;
    const f = fit(v), k = r.width / f[2];
    const x0 = Math.max(r.left, r.left + (0 - f[0]) * k), y0 = Math.max(r.top, r.top + (0 - f[1]) * k);
    const x1 = Math.min(r.right, r.left + (size[0] - f[0]) * k), y1 = Math.min(r.bottom, r.top + (size[1] - f[1]) * k);
    const nb = [x0, y0, Math.max(1, x1 - x0), Math.max(1, y1 - y0)], ob = shadeBox;
    shadeBox = nb;
    if (shadeAnim) { shadeAnim.cancel(); shadeAnim = null; }
    Object.assign(shade.style, { left: nb[0] + 'px', top: nb[1] + 'px', width: nb[2] + 'px', height: nb[3] + 'px' });
    if (move && ob && !REDUCED && shade.animate) {
      const from = `translate(${f1(ob[0] - nb[0])}px, ${f1(ob[1] - nb[1])}px) scale(${(ob[2] / nb[2]).toFixed(4)}, ${(ob[3] / nb[3]).toFixed(4)})`;
      shadeAnim = shade.animate([{ transform: from }, { transform: 'none' }], { duration: ZOOM_T, easing: ZOOM_EASE });
    }
  };
  const box = i => { if (i < 0) return [0, 0, size[0], size[1]]; const [x, y, w, h] = bbox(frames[i]); return [x - 14, y - 14, w + 28, h + 28]; };
  const fit = b => {
    const r = live.getBoundingClientRect(), a = (r.width || 1) / (r.height || 1);
    let [x, y, w, h] = b;
    if (w / h < a) { const nw = h * a; x -= (nw - w) / 2; w = nw; } else { const nh = w / a; y -= (nh - h) / 2; h = nh; }
    return [x, y, w, h];
  };
  const setVB = v => { vb = v; svg.setAttribute('viewBox', v.map(f1).join(' ')); };
  // end a zoom: the transform off and the target view box on, in the same task (one frame)
  const stopZoom = () => {
    if (!anim) return;
    const a = anim; anim = null;
    svg.style.transform = '';
    if (goal) setVB(goal);
    a.cancel();
  };
  function render() {
    const n = pickLayout(); place();
    stopZoom();
    if (n === name && svg) { setVB(step < 0 ? [0, 0, size[0], size[1]] : fit(box(step))); shadeTo(vb); return; }
    name = n; size = SIZES[n]; frames = n === 'portrait' ? TEMPLATES[pg.template].design : TEMPLATES[pg.template].land;
    live.innerHTML = pageSvg(u, n, pageIndex);
    svg = live.querySelector('svg'); panels = [...svg.querySelectorAll('.cm-panel')];
    live.classList.toggle('cm-reading', step >= 0);
    panels.forEach((p, i) => p.classList.toggle('cm-on', i === step));
    setVB(step < 0 ? [0, 0, size[0], size[1]] : fit(box(step)));
    shadeTo(vb);
  }
  // The zoom from one view box to the next. It used to set the viewBox at every frame, so the
  // whole page was drawn again ~40 times per zoom (far too slow on an iPad). Now the page is
  // drawn ONCE with a view box holding both boxes, the zoom itself is a GPU transform of that
  // picture (Web Animations, composited), and at the end the target view box is set (drawn
  // once more, sharp). A zoom in shows a little soft for its 0.7 s, then sharpens.
  function go(to) {
    stopZoom();
    step = to;
    const from = fit(vb), target = step < 0 ? [0, 0, size[0], size[1]] : fit(box(step));
    live.classList.toggle('cm-reading', step >= 0);
    panels.forEach((p, i) => { p.classList.remove('cm-on'); if (i === step) { void live.offsetWidth; p.classList.add('cm-on'); } });
    cancelAnimationFrame(raf);
    shadeTo(target, true);
    const r = live.getBoundingClientRect();
    if (REDUCED || !svg.animate || !r.width) { setVB(target); return; }
    const to2 = fit(target);
    const x0 = Math.min(from[0], to2[0]), y0 = Math.min(from[1], to2[1]);
    const base = fit([x0, y0, Math.max(from[0] + from[2], to2[0] + to2[2]) - x0, Math.max(from[1] + from[3], to2[1] + to2[3]) - y0]);
    const px = r.width / base[2];                             // screen px per view-box unit of the base
    // the transform of the base picture that shows the box v (both fitted to the live box)
    const T = v => { const s = base[2] / v[2]; return `translate(${f1(-(v[0] - base[0]) * px * s)}px, ${f1(-(v[1] - base[1]) * px * s)}px) scale(${s.toFixed(5)})`; };
    // The blink: the view box went to `base` a frame before the animation's first transform
    // was applied (the whole page flashed up small), and the page's GPU layer was made and
    // dropped for every zoom. Now the start transform is set inline in the SAME task as the
    // view box, and the svg stays on its own layer for good (will-change in the CSS).
    svg.style.transform = T(from);
    setVB(base);
    goal = target;
    anim = svg.animate([{ transform: T(from) }, { transform: T(to2) }], { duration: ZOOM_T, easing: ZOOM_EASE, fill: 'forwards' });
    anim.onfinish = stopZoom;
  }
  // Space / Enter / a tap: whole page -> each panel -> the next one turns the page
  const turn = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  const next = () => {
    if (step < 0 && read) { turn(); return; }
    if (step + 1 < frames.length) go(step + 1); else turn();   // after the last panel: straight on to the next page
  };
  const stop = e => e.stopPropagation();
  let down = null;
  live.addEventListener('pointerdown', e => { stop(e); down = { x: e.clientX, y: e.clientY }; });
  live.addEventListener('pointerup', e => {
    stop(e); if (!down) return;
    const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
    if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy)) window.dispatchEvent(new KeyboardEvent('keydown', { key: dx < 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
    else if (Math.hypot(dx, dy) < 10) next();
  });
  live.addEventListener('pointercancel', () => { down = null; });
  ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => live.addEventListener(t, stop));
  live.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); stop(e); if (!e.repeat) next(); } });
  const onActivate = e => { if (e.target && host && host.contains(e.target)) next(); };
  window.addEventListener('picture-activate', onActivate);
  window.addEventListener('resize', render);
  render();
  function show() {
    document.body.classList.add('cm-up');
    live.style.visibility = shade.style.visibility = '';
    live.removeAttribute('aria-hidden');
    live.tabIndex = 0;
    render();   // the free box can differ once the book is hidden (cm-up)
  }
  if (!warm) show();
  return { ph, show, destroy() {
    cancelAnimationFrame(raf); if (anim) anim.cancel(); if (shadeAnim) shadeAnim.cancel();
    window.removeEventListener('picture-activate', onActivate); window.removeEventListener('resize', render);
    live.remove(); shade.remove();
    if (!cur) document.body.classList.remove('cm-up');
  } };
}
// Page to page without a blink: the old page used to be removed the moment its placeholder
// left the DOM, before the new one was mounted, so the engine's empty book showed for a frame
// or two. Now the new page is mounted first and the old one removed two frames later (once
// the new one has painted); with no comic placeholder at all (mid-turn) the old one stays up
// for up to LOST_MS, then goes.
const LOST_MS = 700;
let lostTimer = 0;
const later = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
let warm = null;   // the hidden page for the engine's parked next page
new MutationObserver(() => {
  const all = [...document.querySelectorAll('.obj-host .layer > svg[data-comic]')];
  const ph = all.find(s => !s.closest('.obj-prerender'));
  const parked = all.find(s => s.closest('.obj-prerender') && !s.closest('[data-parked-prev]'));   // the engine's next page, not the one just left
  // the parked copy was dropped (another page was chosen) or replaced
  if (warm && warm.ph !== ph && warm.ph !== parked) { warm.destroy(); warm = null; }
  if (parked && !warm) warm = mount(parked, true);
  if (cur && ph === cur.ph) { clearTimeout(lostTimer); lostTimer = 0; return; }
  if (ph) {
    clearTimeout(lostTimer); lostTimer = 0;
    const old = cur;
    if (warm && warm.ph === ph) { cur = warm; warm = null; cur.show(); }
    else cur = mount(ph);
    if (old) later(() => old.destroy());
    return;
  }
  if (cur && !lostTimer) lostTimer = setTimeout(() => { lostTimer = 0; const old = cur; cur = null; if (old) old.destroy(); }, LOST_MS);
}).observe(document.documentElement, { childList: true, subtree: true });
document.head.insertAdjacentHTML('beforeend', `<style>
.cm-up .book,.cm-up .obj-slot.is-caption{visibility:hidden!important}
.cm-live{position:fixed;z-index:11;pointer-events:auto;touch-action:none;outline:none;cursor:pointer;-webkit-user-select:none;user-select:none;overflow:hidden}
.cm-live svg{width:100%;height:100%;display:block;transform-origin:0 0;will-change:transform;backface-visibility:hidden}
.cm-shade{position:fixed;z-index:10;pointer-events:none;box-shadow:0 6px 16px rgba(40,25,10,.4);transform-origin:0 0;will-change:transform}
</style>`);
root.buildComic = i => `<svg data-comic="${i}" viewBox="0 0 1400 860" data-fit="0 0 1400 860" xmlns="http://www.w3.org/2000/svg"><rect width="1400" height="860" fill="none"/></svg>`;
})(typeof window !== 'undefined' ? window : globalThis);
