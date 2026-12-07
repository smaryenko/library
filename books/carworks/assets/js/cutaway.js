// HOW A CAR WORKS: the cutaway kit shared by every page.
// Look: an engineer's illustration (dark ink line, flat metal tones with soft
// gradients, hatched cut walls, faint drafting-grid paper, one red accent).
//
//   const pg = CARKIT.page('cw');           // one picture being drawn
//   pg.out('en-move', svgString);           // add to a depth layer
//   pg.path(d, fill) / pg.rect(...) / pg.circ(...) / pg.line(d)
//   pg.label(x, y, 'Wheel', tx, ty, 'end')  // big bold label on a leader
//   pg.svg('data-cwcar')                    // the finished <svg> string
//   CARKIT.run({ attr, key, T, says, sayAt, labels, draw(u, set, q) })
//     one tap plays draw(u) for u = 0..1 once; each sentence of `says` lights
//     at its sayAt (others fade to 0.4, the <b> word red) together with the
//     picture label of the same index; a tap while running is ignored.
// Every moving part of a page is computed from that one u, so parts agree.
// Pages draw on a 400 x 300 board; depth layers en-back / en-block / en-move /
// en-label (the shared OBJ_DEPTH keys).
(function () {
'use strict';
const K = window.CARKIT;
const { clamp, f1 } = K;

// ---- tune by eye -------------------------------------------------------------
const RED = '#c8231e';
const INK = '#23262b', LINE = 1.2;
const LABEL_SIZE = 16;          // px, labels on the picture
const GRID_STEP = 20;           // drafting grid spacing
const DIM = 0.4;                // opacity of the sentences not being told
const C = {
  paper: '#f6f2e8', grid: '#e4ddcd', block: '#c9ccd0', blockD: '#a9adb3', head: '#bfc3c8',
  steel: '#d9dde2', steelD: '#8f969e', piston: '#e3e6ea', rod: '#b7bdc4', crank: '#9aa2ab',
  fuel: '#7fb6e6', squeeze: '#4f8ed0', bang: '#f39a2b', smoke: '#9a9a9a', hatch: '#7d838b',
  tyre: '#3a3d42', copper: '#c98a4b', battery: '#5f6a75', charge: '#6fae6a', light: '#fff2a8',
  tail: '#b5554f', water: '#7fb6e6', hot: '#f39a2b', shadow: '#d8d1c0'
};
K.RED = RED; K.INK = INK; K.LINE = LINE; K.C = C;
const ORDER = ['en-back', 'en-block', 'en-move', 'en-label'];

// the text page: every sentence always shown; k = the one being told (-1 none)
K.sayHtml = function (says, k) {
  return says.map((t, i) => `<span style="transition:opacity .3s;opacity:${k < 0 || i === k ? 1 : DIM}">${t.replace(/<b>/g, i === k ? `<b style="color:${RED}">` : '<b>')}</span>`).join(' ');
};

// a point t (0..1) along a polyline [[x, y], ...]
K.along = function (pts, t) {
  let total = 0; const seg = [];
  for (let i = 1; i < pts.length; i++) { const l = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(l); total += l; }
  let d = clamp(t, 0, 1) * total;
  for (let i = 0; i < seg.length; i++) {
    if (d <= seg[i] || i === seg.length - 1) {
      const k = seg[i] ? clamp(d / seg[i], 0, 1) : 0;
      return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k];
    }
    d -= seg[i];
  }
  return pts[pts.length - 1];
};
K.poly = pts => 'M' + pts.map(p => f1(p[0]) + ' ' + f1(p[1])).join('L');

// ---- one picture ---------------------------------------------------------------
let seq = 0;
K.page = function (prefix) {
  const uid = prefix + (++seq);
  const parts = {};
  const out = (part, s) => { parts[part] = (parts[part] || '') + s; };
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" ${extra}/>`;
  const rectD = (x0, y0, x1, y1) => `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;
  const pg = {
    uid, out, path, rectD,
    rect: (x0, y0, x1, y1, fill, extra) => path(rectD(x0, y0, x1, y1), fill, extra),
    circ: (cx, cy, r, fill, extra = '') => `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${fill}" stroke="${INK}" stroke-width="${LINE}" ${extra}/>`,
    line: (d, w = LINE, col = INK, extra = '') => `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`,
    hatch: `url(#${uid}-hatch)`, metal: `url(#${uid}-metal)`, metalV: `url(#${uid}-metalV)`,
    bore: `url(#${uid}-bore)`, glow: `url(#${uid}-glow)`, heat: `url(#${uid}-heat)`,
    glass: `url(#${uid}-glass)`, paint: `url(#${uid}-paint)`,
    // paper and a faint drafting grid
    paper() {
      let grid = '';
      for (let x = GRID_STEP / 2; x < 400; x += GRID_STEP) grid += `M${x} 0V300`;
      for (let y = GRID_STEP / 2; y < 300; y += GRID_STEP) grid += `M0 ${y}H400`;
      out('en-back', `<rect width="400" height="300" fill="${C.paper}"/><path d="${grid}" stroke="${C.grid}" stroke-width="0.5"/>`);
    },
    // a big label with a leader to (tx, ty); group data-cw="labg-<s>", text data-cw="lab-<s>"
    label(x, y, s, tx, ty, anchor = 'start') {
      const end = anchor === 'end' ? x + 6 : anchor === 'middle' ? x : x - 6;
      const ly = anchor === 'middle' ? (ty > y ? y + 4 : y - LABEL_SIZE - 2) : y - 5;
      out('en-label', `<g data-cw="labg-${s}"><path d="M${f1(end)} ${f1(ly)}L${f1(tx)} ${f1(ty)}" fill="none" stroke="${INK}" stroke-width="0.9"/><circle cx="${f1(tx)}" cy="${f1(ty)}" r="2.2" fill="${INK}"/>` +
        `<text x="${f1(x)}" y="${f1(y)}" text-anchor="${anchor}" class="${uid}-t" data-cw="lab-${s}">${s}</text></g>`);
    },
    // a soft ground shadow
    shadow: (cx, cy, rx, ry = 6) => `<ellipse cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="${C.shadow}" opacity="0.8"/>`,
    svg(attr, css = '') {
      const style = `.${uid}-t{font-family:Nunito, sans-serif;font-size:${LABEL_SIZE}px;font-weight:700;letter-spacing:.02em;fill:${INK}}
        .${uid}-s{font-family:Nunito, sans-serif;font-weight:800;fill:${RED}}${css}`;
      const body = ORDER.map(p => `<g data-part="${p}">${parts[p] || ''}</g>`).join('');
      return `<svg ${attr}="${uid}" viewBox="0 0 400 300" data-fit="0 0 400 300" data-hit="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <style>${style}</style>
    <defs>
      <pattern id="${uid}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="${C.block}"/><path d="M0 0V6" stroke="${C.hatch}" stroke-width="0.9"/>
      </pattern>
      <linearGradient id="${uid}-bore" x1="0" x2="1"><stop offset="0" stop-color="#8e949b"/><stop offset=".35" stop-color="#d7dade"/><stop offset="1" stop-color="#7f858c"/></linearGradient>
      <linearGradient id="${uid}-metal" x1="0" x2="1"><stop offset="0" stop-color="#b9bec4"/><stop offset=".4" stop-color="#f3f4f6"/><stop offset="1" stop-color="#a3a9b0"/></linearGradient>
      <linearGradient id="${uid}-metalV" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#b9bec4"/><stop offset=".4" stop-color="#f3f4f6"/><stop offset="1" stop-color="#a3a9b0"/></linearGradient>
      <linearGradient id="${uid}-glass" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#e6eff4"/><stop offset="1" stop-color="#b4c8d4"/></linearGradient>
      <linearGradient id="${uid}-paint" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#e4e8ec"/><stop offset=".55" stop-color="#cdd3d9"/><stop offset="1" stop-color="#aab2ba"/></linearGradient>
      <radialGradient id="${uid}-glow"><stop offset="0" stop-color="#fff6b0" stop-opacity="1"/><stop offset="1" stop-color="#fff6b0" stop-opacity="0"/></radialGradient>
      <radialGradient id="${uid}-heat"><stop offset="0" stop-color="${C.hot}" stop-opacity=".75"/><stop offset="1" stop-color="${C.hot}" stop-opacity="0"/></radialGradient>
    </defs>
    ${body}
  </svg>`;
    }
  };
  return pg;
};

// ---- shared drawings -------------------------------------------------------------
// a wheel (tyre, rim, five spokes, hub); turn it with rotate(deg cx cy)
K.wheel = function (cx, cy, r, name) {
  const spokes = [0, 1, 2, 3, 4].map(i => {
    const t = i / 5 * 6.283;
    return `<path d="M${f1(cx)} ${f1(cy)}L${f1(cx + Math.sin(t) * r * 0.7)} ${f1(cy - Math.cos(t) * r * 0.7)}" stroke="${C.steelD}" stroke-width="${f1(r * 0.11)}" stroke-linecap="round"/>`;
  }).join('');
  return `<g data-cw="${name}"><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r)}" fill="${C.tyre}" stroke="${INK}" stroke-width="${LINE}"/>` +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.72)}" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/>` + spokes +
    `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(r * 0.22)}" fill="${C.crank}" stroke="${INK}" stroke-width="${LINE}"/></g>`;
};

// the side-view car (faces right) used on several pages, 300 long, wheels on y 250
const CAR = K.CAR = { rx: 110, fx: 290, wy: 222, wr: 28, ground: 250 };
const CAR_BODY = 'M50 215V178Q50 160 68 158L122 152L152 112Q158 104 170 104H250Q262 104 270 112L302 150L336 155Q352 158 352 176V215H322A32 32 0 0 0 258 215H142A32 32 0 0 0 78 215Z';
// the body (data-cw = o.body) and the two wheels (o.rear, o.front)
K.carBody = function (pg, o = {}) {
  return `<g data-cw="${o.body || 'body'}">` +
    pg.path(CAR_BODY, pg.paint) +
    pg.path('M158 150L178 116H214V150Z', pg.glass) +
    pg.path('M222 116H250Q258 116 263 122L285 150H222Z', pg.glass) +
    pg.line('M218 110V212M150 158V212', 0.9) +
    pg.rect(196, 164, 208, 168, C.steelD) +
    pg.path('M340 163H352V176H343Z', C.light) +
    pg.path('M50 165H57V180H50Z', C.tail) +
    pg.line('M60 200H120M160 200H250M330 200H350', 0.7, C.steelD) + '</g>';
};
K.carWheels = (o = {}) => K.wheel(CAR.rx, CAR.wy, CAR.wr, o.rear || 'wr') + K.wheel(CAR.fx, CAR.wy, CAR.wr, o.front || 'wf');

// ---- one tap plays the page once ---------------------------------------------------
K.run = function (cfg) {
  let t0 = 0, running = false, shown = -2, svgsNow = [];
  const q = sel => { const r = []; svgsNow.forEach(s => s.querySelectorAll(sel).forEach(n => r.push(n))); return r; };
  const set = (name, a, v) => q(`[data-cw="${name}"]`).forEach(n => n.setAttribute(a, String(v)));
  function paint(u) {
    const k = u > 0 && u < 1 ? cfg.sayAt.reduce((m, t, i) => (u >= t ? i : m), 0) : -1;
    (cfg.labels || []).forEach((n, i) => { if (n) q(`[data-cw="lab-${n}"]`).forEach(el => { el.style.fill = i === k ? RED : ''; }); });
    if (k !== shown) { shown = k; K.setText(cfg.key, K.sayHtml(cfg.says, k)); }
    cfg.draw(u, set, q);
  }
  function loop(now) {
    if (!running) return;
    const u = clamp((now / 1000 - t0) / cfg.T, 0, 1);
    paint(u);
    if (u < 1 && svgsNow[0] && svgsNow[0].isConnected) requestAnimationFrame(loop); else running = false;
  }
  K.tapPage(cfg.attr, {
    mount(svgs) { svgsNow = svgs; running = false; shown = -2; paint(0); },
    tap(svgs) {
      svgsNow = svgs;
      if (running) return;   // let the motion finish
      t0 = performance.now() / 1000; running = true;
      requestAnimationFrame(loop);
    }
  });
};
window.CARWORKS_ART = window.CARWORKS_ART || {};
})();
