// TAKING CARE OF OUR PLANET: the Minicharts-look drawing kit. Ported from the
// approved preview page (books/preview/assets/js/minichart.js): a calm
// felt-tip outline in INK, soft paper washes that sit a hair off the line,
// one red pen accent, names in small capitals, values in a rounder hand,
// leaders with an open ring at the label and a dot on the thing.
// Palette and look follow the Minicharts skill (MIT,
// .kiro/reference/minicharts/); the code here is written from scratch.
//
//   const k = PLKIT.sheet('bath', seed)   // one 520 x 420 card
//   k.out('pl-main', svg)                 // parts: pl-paper pl-back pl-main pl-fx pl-label
//   k.lid / ink / wash / shape / T / leader / ring / arrow / bead
//   k.svg({ css, attrs })                 // the finished <svg> string
//   PLKIT.chart(...)                      // a "chart drawn as the thing" page
(function () {
'use strict';
const D = window.DRAWKIT;
const K = window.PLKIT = window.PLKIT || {};
const { rng, smoothPath, f1 } = D;

// ---- tune by eye -------------------------------------------------------------
// Minicharts palette (engine.js)
const INK = '#2a2b2f', RED = '#c66756', LN = '#8a8174', PAPER = '#f8f3e9';
const WASH = {
  sage: '#a0cab4', sky: '#bcccdb', blue: '#96adc7', rose: '#de9a89', gold: '#e2b34d',
  tan: '#e3c999', stone: '#c7cbcd', cream: '#f2e9d6', moss: '#a9bf8e', wood: '#c9a27a',
  plum: '#b9a3c2', pink: '#eabcb0', white: '#fbfaf6'
};
const WOBBLE = 0.55;        // pen wobble, px
const SHEET = [520, 420];   // card size
const FIT = '10 30 500 380';
const LIFT = 6;             // how far a touched chart part lifts, px
const PARTS = ['pl-paper', 'pl-back', 'pl-main', 'pl-fx', 'pl-label'];
Object.assign(K, { INK, RED, LN, PAPER, WASH, f1 });

// ---- point helpers -----------------------------------------------------------
K.arc = (cx, cy, rx, ry, a0, a1, n = 16) => Array.from({ length: n + 1 }, (_, i) => {
  const a = a0 + (a1 - a0) * i / n; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
K.oval = (cx, cy, rx, ry, n = 24) => Array.from({ length: n }, (_, i) => {
  const a = i / n * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
});
K.rrect = (x, y, w, h, r) => {
  const H = Math.PI / 2;
  return [].concat(
    K.arc(x + w - r, y + r, r, r, -H, 0, 4), K.arc(x + w - r, y + h - r, r, r, 0, H, 4),
    K.arc(x + r, y + h - r, r, r, H, 2 * H, 4), K.arc(x + r, y + r, r, r, 2 * H, 3 * H, 4));
};
K.rect = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
K.move = (pts, dx, dy) => pts.map(([x, y]) => [x + dx, y + dy]);
// a point a share t (0..1) of the way along a polyline
K.along = function (pts, t) {
  const L = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const d = D.clamp(t, 0, 1) * L[L.length - 1];
  for (let i = 1; i < pts.length; i++) {
    if (d <= L[i] || i === pts.length - 1) {
      const u = L[i] > L[i - 1] ? (d - L[i - 1]) / (L[i] - L[i - 1]) : 0;
      return [D.lerp(pts[i - 1][0], pts[i][0], u), D.lerp(pts[i - 1][1], pts[i][1], u)];
    }
  }
  return pts[0];
};
// the share of the way along the polyline at which point index i sits
K.shareAt = function (pts, i) {
  let a = 0, b = 0;
  for (let j = 1; j < pts.length; j++) {
    const l = Math.hypot(pts[j][0] - pts[j - 1][0], pts[j][1] - pts[j - 1][1]);
    b += l; if (j <= i) a += l;
  }
  return b ? a / b : 0;
};
// moves the bead(s) [data-bead=id] of the shown copies to share t of pts
K.moveBead = function (svgs, id, pts, t, show = true) {
  const [x, y] = K.along(pts, t);
  K.q(svgs, `[data-bead="${id}"]`).forEach(b => {
    b.setAttribute('cx', f1(x)); b.setAttribute('cy', f1(y));
    b.setAttribute('opacity', show ? '1' : '0');
  });
};

let seq = 0;
// ---- one card ----------------------------------------------------------------
K.sheet = function (name, seed = 7) {
  const uid = 'pl' + name + (++seq);
  const R = rng(seed);
  const parts = {};
  const c = s => `${uid}-${s}`;
  const out = (part, s) => { parts[part] = (parts[part] || '') + s; };
  // the pen: resample, wobble a little, smooth
  function pen(pts, closed, step = 10) {
    const src = closed ? pts.concat([pts[0]]) : pts, res = [];
    for (let i = 0; i < src.length - 1; i++) {
      const [ax, ay] = src[i], [bx, by] = src[i + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, by - ay) / step));
      for (let k = 0; k < n; k++) { const t = k / n; res.push([ax + (bx - ax) * t + (R() - 0.5) * WOBBLE * 2, ay + (by - ay) * t + (R() - 0.5) * WOBBLE * 2]); }
    }
    if (!closed) res.push(src[src.length - 1]);
    return smoothPath(res, closed);
  }
  const lid = (pts, w = 1.25, col = INK) => `<path d="${pen(pts, true)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"/>`;
  const ink = (pts, w = 1.1, col = INK, cls = '') => `<path${cls ? ` class="${cls}"` : ''} d="${pen(pts, false)}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  // a wash sits a hair off its outline, like colour laid by hand
  const wash = (pts, col, dx = 1.2, dy = 1) => `<path d="${smoothPath(pts.map(([x, y]) => [x + dx, y + dy]), true)}" fill="${col}" filter="url(#${uid}-wash)"/>`;
  // a straight-edged wash (boxes, panels): no smoothing of the corners
  const washS = (pts, col, dx = 1.2, dy = 1) => `<path d="${D.straight(pts.map(([x, y]) => [x + dx, y + dy]))}" fill="${col}" filter="url(#${uid}-wash)"/>`;
  const shape = (pts, col, w = 1.25) => wash(pts, col) + lid(pts, w);
  const box = (pts, col, w = 1.25) => washS(pts, col) + lid(pts, w);
  const T = (x, y, s, cls = 'cap', anchor = 'start', extra = '') => `<text x="${f1(x)}" y="${f1(y)}" class="${c(cls)}" text-anchor="${anchor}"${extra}>${s}</text>`;
  // leader: open ring at the label end (lx, ly), dot on the thing (mx, my)
  const leader = (lx, ly, mx, my) => {
    const bx = (lx + mx) / 2;
    return `<path d="M${f1(lx)} ${f1(ly)}C${f1(bx)} ${f1(ly)} ${f1(bx)} ${f1(my)} ${f1(mx)} ${f1(my)}" fill="none" stroke="${LN}" stroke-width="0.9"/>` +
      `<circle cx="${f1(lx)}" cy="${f1(ly)}" r="2.6" fill="${PAPER}" stroke="${LN}" stroke-width="0.9"/><circle cx="${f1(mx)}" cy="${f1(my)}" r="2" fill="${INK}"/>`;
  };
  // the red pen ring round a label; hidden until the page's CSS shows it
  const ring = (cx, cy, rx, ry, cls = '') => `<path class="${c('ring')}${cls ? ' ' + c(cls) : ''}" d="${pen(K.arc(cx, cy, rx, ry, -0.3, Math.PI * 2 - 0.1, 18), false, 14)}" fill="none" stroke="${RED}" stroke-width="1.6" stroke-linecap="round"/>`;
  // a red pen arrow along pts
  const arrow = (pts, w = 1.5, cls = '') => {
    const [ax, ay] = pts[pts.length - 2], [bx, by] = pts[pts.length - 1];
    const a = Math.atan2(by - ay, bx - ax), h = 9;
    const head = [[bx - Math.cos(a - 0.45) * h, by - Math.sin(a - 0.45) * h], [bx, by], [bx - Math.cos(a + 0.45) * h, by - Math.sin(a + 0.45) * h]];
    return `<g${cls ? ` class="${c(cls)}"` : ''}>${ink(pts, w, RED)}${ink(head, w, RED)}</g>`;
  };
  // the bead that walks along a red arrow (moved by K.moveBead)
  const bead = (id, x, y) => `<circle data-bead="${id}" cx="${f1(x)}" cy="${f1(y)}" r="5.5" fill="${RED}" stroke="${PAPER}" stroke-width="1.6" opacity="0"/>`;
  // plain paper card, with an optional floor line and soft shadow
  const paper = (floorY, shadow) => {
    out('pl-paper', `<rect width="${SHEET[0]}" height="${SHEET[1]}" fill="${PAPER}"/>`);
    if (shadow) out('pl-paper', `<ellipse cx="${shadow[0]}" cy="${floorY}" rx="${shadow[1]}" ry="9" fill="${INK}" opacity="0.08"/>`);
    if (floorY) out('pl-paper', ink([[30, floorY], [490, floorY]], 0.8, LN));
  };

  function svg({ css = '', attrs = '', fit = FIT, hit = FIT } = {}) {
    const base = `
      .${uid}-cap{font-family:Nunito, sans-serif;font-size:14px;font-variant:small-caps;letter-spacing:.05em;fill:${INK}}
      .${uid}-hand{font-family:Fredoka, Nunito, sans-serif;font-size:14px;fill:${LN}}
      .${uid}-head{font-family:Nunito, sans-serif;font-size:14px;font-weight:600;fill:${INK}}
      .${uid}-foot{font-family:Nunito, sans-serif;font-size:11px;font-style:italic;fill:${LN}}
      .${uid}-big{font-family:Fredoka, Nunito, sans-serif;font-size:22px;fill:${RED}}
      .${uid}-ring{opacity:0;stroke-dasharray:420;stroke-dashoffset:420;transition:stroke-dashoffset .5s ease, opacity .1s}
      .${uid}-fade{transition:opacity .4s ease}
      @media (prefers-reduced-motion: reduce){.${uid}-loop{animation:none !important}}`;
    const body = PARTS.map(p => `<g data-part="${p}">${parts[p] || ''}</g>`).join('');
    return `<svg data-pl-${name}="${uid}" data-step="0" data-sel="-1" ${attrs} viewBox="0 0 ${SHEET[0]} ${SHEET[1]}" data-fit="${fit}" data-hit="${hit}" xmlns="http://www.w3.org/2000/svg">
    <style>${base}${css}</style>
    <defs>
      <!-- the paper wash: colour a little uneven, like ink on card -->
      <filter id="${uid}-wash" x="-2%" y="-2%" width="104%" height="104%">
        <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="5" result="n"/>
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -0.7 1.15" result="a"/>
        <feComposite in="SourceGraphic" in2="a" operator="in"/>
      </filter>
    </defs>
    ${body}
  </svg>`;
  }
  // CSS that shows ring `cls` when the svg matches `sel` (e.g. '[data-step="2"]')
  const showRing = (sel, cls) => `svg${sel} .${c(cls)}{opacity:1;stroke-dashoffset:0}`;
  return { uid, name, c, R, out, pen, lid, ink, wash, washS, shape, box, T, leader, ring, arrow, bead, paper, svg, showRing };
};

// ---- "chart drawn as the thing" pages -------------------------------------------
// labels down the right: name in small caps, a little unit icon, "v of N" in
// the hand, a leader to item.mid, the red ring; each row is data-seg i.
K.chartLabels = function (k, items, { LX = 392, Y0 = 128, DY = 46, total, icon, rev = false }) {
  items.forEach((u, i) => {
    const row = rev ? items.length - 1 - i : i;
    const ly = Y0 + row * DY, [mx, my] = u.mid;
    const rx = Math.max(64, u.name.length * 4.1 + 12);
    k.out('pl-label', `<g class="${k.c('lab')} ${k.c('l' + i)}" data-seg="${i}">` +
      k.leader(LX - 8, ly - 4, mx, my) +
      k.T(LX, ly, u.name, 'cap') + icon(LX + 5, ly + 12) + k.T(LX + 14, ly + 17, `${u.v} of ${total}`, 'hand') +
      k.ring(LX + rx - 14, ly + 3, rx, 22, 'r' + i) + '</g>');
  });
};
// CSS: touched part lifts (item.lift [dx, dy], default up-left), the rest dims
K.chartCss = function (k, items) {
  const c = k.c;
  let css = `
    .${c('band')},.${c('lab')}{transition:transform .35s cubic-bezier(.3,1.5,.5,1), opacity .3s ease}
    svg:not([data-sel="-1"]) .${c('band')},svg:not([data-sel="-1"]) .${c('lab')}{opacity:.45}`;
  items.forEach((u, i) => {
    const [dx, dy] = u.lift || [-LIFT, -LIFT * 0.8];
    css += `svg[data-sel="${i}"] .${c('b' + i)}{opacity:1;transform:translate(${f1(dx)}px,${f1(dy)}px)}
      svg[data-sel="${i}"] .${c('l' + i)}{opacity:1}
      ${k.showRing(`[data-sel="${i}"]`, 'r' + i)}`;
  });
  return css;
};
// the tap state of a chart page: a part under the finger wins, otherwise the next one
K.chartTap = function (name, items, total, unit, firstSay) {
  let sel = -1;
  const show = (svgs, i) => {
    K.set(svgs, 'data-sel', i);
    K.setText('pl-' + name, i < 0 ? firstSay
      : `<b style="color:${RED}">${items[i].name}: ${items[i].v} of every ${total} ${unit}.</b> ${items[i].note}`);
  };
  K.tapPage('data-pl-' + name, {
    mount(svgs) { sel = -1; show(svgs, sel); },
    tap(svgs, host, e) {
      const hit = K.hit(e, host);
      sel = hit >= 0 ? (hit === sel ? -1 : hit) : (sel + 1 >= items.length ? -1 : sel + 1);
      show(svgs, sel);
    }
  });
};
K.LIFT = LIFT;
})();
