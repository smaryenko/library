// HOW A CAR WORKS, page "The engine": ported as is from the APPROVED style
// preview (books/preview/assets/js/carengine.js), now on CARKIT.
// One cylinder, a chain to a wheel (like a bike), three labels. Each tap: a
// puff pushes the piston down, the crank turns the chain and the wheel once
// round, the old gas puffs out. Every moving part is computed from the crank
// angle, so the piston, rod, crank and valves always agree.
(function () {
'use strict';
const P = window.CARKIT;
const { clamp, ease, f1 } = P;

// ---- tune by eye -------------------------------------------------------------
const STROKE_T = 2.4;          // s per step (half a crank turn)
const CX = 150, CY = 236;      // crank centre
const CR = 26, ROD = 78;       // crank radius, rod length
const BORE = 64;               // cylinder width
const PISTON_H = 30;
const VALVE_OPEN = 7;          // px a valve drops when open
const RED = '#c8231e';
const INK = '#23262b', LINE = 1.2;
const C = {
  paper: '#f6f2e8', grid: '#e4ddcd', block: '#c9ccd0', blockD: '#a9adb3', head: '#bfc3c8',
  steel: '#d9dde2', steelD: '#8f969e', piston: '#e3e6ea', rod: '#b7bdc4', crank: '#9aa2ab',
  fuel: '#7fb6e6', squeeze: '#4f8ed0', bang: '#f39a2b', smoke: '#9a9a9a', hatch: '#7d838b'
};
// all three sentences are always on the text page; one tap plays one turn and
// lights each sentence (and its label on the picture) as that part moves
const SAYS = [
  'Puff! The <b>piston</b> goes down.',
  'It turns the <b>crank</b>.',
  'The crank turns the <b>wheel</b>.'
];
const SAY_AT = [0, 0.3, 0.62];   // when in the turn (0..1) each sentence lights up
const LABELS = ['Piston', 'Crank', 'Wheel'];
function sayHtml(k) {
  return SAYS.map((t, i) => `<span style="transition:opacity .3s;opacity:${k < 0 || i === k ? 1 : 0.4}">${t.replace(/<b>/g, i === k ? `<b style="color:${RED}">` : '<b>')}</span>`).join(' ');
}
const WX = 322, WY = 214, WR = 46, SPR = 11;   // the wheel, and the chain sprockets

const TOP = CY - CR - ROD - PISTON_H / 2 - 10;   // chamber roof (piston top at the top = TOP + 10)
const L = CX - BORE / 2, Rr = CX + BORE / 2;
// piston pin height from the crank angle (0 = top)
const pinY = a => CY - (CR * Math.cos(a) + Math.sqrt(ROD * ROD - Math.pow(CR * Math.sin(a), 2)));
const PIN0 = pinY(0);

let seq = 0;
window.CARWORKS_ART.engine = function () {
  const uid = 'en' + (++seq);
  const parts = {};
  const out = (part, s) => { parts[part] = (parts[part] || '') + s; };
  const path = (d, fill, extra = '') => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round" ${extra}/>`;
  const rectD = (x0, y0, x1, y1) => `M${f1(x0)} ${f1(y0)}H${f1(x1)}V${f1(y1)}H${f1(x0)}Z`;

  // paper and a faint drafting grid
  let grid = '';
  for (let x = 10; x < 400; x += 20) grid += `M${x} 0V300`;
  for (let y = 10; y < 300; y += 20) grid += `M0 ${y}H400`;
  out('en-back', `<rect width="400" height="300" fill="${C.paper}"/><path d="${grid}" stroke="${C.grid}" stroke-width="0.5"/>`);

  // engine block, cut open: hatched walls left and right of the bore
  const WALL = 16, BOT = CY - 6;
  for (const [x0, x1] of [[L - WALL, L], [Rr, Rr + WALL]]) out('en-block', path(rectD(x0, TOP - 2, x1, BOT), `url(#${uid}-hatch)`));
  // crankcase (cut) round the crank
  out('en-block', path(`M${L - WALL} ${BOT}L${L - 34} ${CY + 18}Q${CX} ${CY + 66} ${Rr + 34} ${CY + 18}L${Rr + WALL} ${BOT}Z`, `url(#${uid}-hatch)`));
  out('en-block', `<path d="M${L - 20} ${CY + 20}Q${CX} ${CY + 56} ${Rr + 20} ${CY + 20}L${Rr} ${BOT + 2}H${L}Z" fill="#7a8088" opacity="0.35"/>`);
  // bore (inside of the cylinder)
  out('en-block', `<rect x="${L}" y="${TOP}" width="${BORE}" height="${BOT - TOP}" fill="url(#${uid}-bore)"/>`);
  // head with two ports: air + fuel in on the left, exhaust out on the right
  const HT = TOP - 26;
  out('en-block', path(`M${L - WALL - 4} ${TOP}V${HT}H${Rr + WALL + 4}V${TOP}H${Rr - 10}L${Rr - 14} ${TOP - 8}H${L + 14}L${L + 10} ${TOP}Z`, C.head));
  out('en-block', path(`M${L - 64} ${HT + 4}H${L + 8}L${L + 18} ${TOP - 8}H${L + 8}L${L} ${HT + 18}H${L - 64}Z`, C.steel));
  out('en-block', path(`M${Rr + 64} ${HT + 4}H${Rr - 8}L${Rr - 18} ${TOP - 8}H${Rr - 8}L${Rr} ${HT + 18}H${Rr + 64}Z`, C.steel));
  // spark plug in the middle of the roof
  out('en-block', path(rectD(CX - 5, HT - 22, CX + 5, HT), '#f1ece0') + path(rectD(CX - 7, HT - 4, CX + 7, TOP - 8), C.steelD));

  // ---- moving parts (positions set from the crank angle by update()) -------
  // gas in the chamber (above the piston), its colour shows the step
  out('en-move', `<rect data-en="gas" x="${L}" y="${TOP - 8}" width="${BORE}" height="20" fill="${C.fuel}" opacity="0"/>`);
  out('en-move', `<g data-en="spark" opacity="0"><circle cx="${CX}" cy="${TOP - 4}" r="9" fill="#fff6b0"/><path d="M${CX} ${TOP - 12}l3 7l-5 2l4 8" fill="none" stroke="${RED}" stroke-width="1.6"/></g>`);
  // flow dots in the ports
  out('en-move', `<g data-en="in" opacity="0">${[0, 1, 2, 3].map(i => `<circle class="${uid}-flowin" style="animation-delay:${i * -0.25}s" cx="${L - 56}" cy="${HT + 11}" r="2.6" fill="${C.fuel}"/>`).join('')}</g>`);
  out('en-move', `<g data-en="out" opacity="0">${[0, 1, 2, 3].map(i => `<circle class="${uid}-flowout" style="animation-delay:${i * -0.25}s" cx="${Rr}" cy="${HT + 11}" r="3.2" fill="${C.smoke}"/>`).join('')}</g>`);
  // valves: a stem and a mushroom head in each port
  const valve = (x, side) => `<g data-en="valve-${side}">` +
    path(rectD(x - 2, HT - 18, x + 2, TOP - 9), C.steelD) +
    path(`M${x - 11} ${TOP - 8}H${x + 11}L${x + 3} ${TOP - 13}H${x - 3}Z`, C.steel) +
    path(rectD(x - 6, HT - 22, x + 6, HT - 18), C.steelD) + '</g>';
  out('en-move', valve(L + 13, 'in') + valve(Rr - 13, 'out'));
  // crank: a disc with a counterweight, turned about CX, CY
  out('en-move', `<g data-en="crank">` +
    path(`M${CX - 30} ${CY + 6}A30 30 0 0 0 ${CX + 30} ${CY + 6}L${CX + 10} ${CY - 4}H${CX - 10}Z`, C.crank) +
    path(`M${CX - 8} ${CY}V${CY - CR}A8 8 0 0 1 ${CX + 8} ${CY - CR}V${CY}Z`, C.crank) +
    `<circle cx="${CX}" cy="${CY}" r="6" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/></g>`);
  // connecting rod (drawn as a thick capsule from pin to crank pin)
  out('en-move', `<path data-en="rod" d="" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/>` +
    `<path data-en="rod2" d="" fill="none" stroke="${C.rod}" stroke-width="10.6" stroke-linecap="round"/>` +
    `<circle data-en="cpin" r="4" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/>`);
  // piston with rings and the pin
  out('en-move', `<g data-en="piston">` +
    path(rectD(L + 1, PIN0 - PISTON_H / 2 - 6, Rr - 1, PIN0 + PISTON_H / 2 - 6), `url(#${uid}-piston)`) +
    `<path d="M${L + 1} ${PIN0 - 15}H${Rr - 1}M${L + 1} ${PIN0 - 10}H${Rr - 1}" stroke="${INK}" stroke-width="0.8"/>` +
    `<circle cx="${CX}" cy="${PIN0}" r="4.5" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/></g>`);

  // ---- the wheel, driven by a chain from the crank (like a bike) ----------
  out('en-move', `<path data-en="chain" d="M${CX} ${CY - SPR}H${WX}A${SPR} ${SPR} 0 0 1 ${WX} ${WY + SPR}H${CX}A${SPR} ${SPR} 0 0 1 ${CX} ${CY - SPR}" fill="none" stroke="${INK}" stroke-width="3" stroke-dasharray="3 2"/>`);
  out('en-move', `<g data-en="wheel"><circle cx="${WX}" cy="${WY}" r="${WR}" fill="#3a3d42" stroke="${INK}" stroke-width="${LINE}"/>` +
    `<circle cx="${WX}" cy="${WY}" r="${WR - 12}" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/>` +
    [0, 1, 2, 3, 4].map(i => { const t = i / 5 * 6.283; return `<path d="M${WX} ${WY}L${f1(WX + Math.sin(t) * (WR - 13))} ${f1(WY - Math.cos(t) * (WR - 13))}" stroke="${C.steelD}" stroke-width="5" stroke-linecap="round"/>`; }).join('') +
    `<circle cx="${WX}" cy="${WY}" r="${SPR}" fill="${C.crank}" stroke="${INK}" stroke-width="${LINE}"/></g>`);
  // a grey puff that leaves the exhaust on the way up
  out('en-move', `<g data-en="puff" opacity="0"><circle cx="${Rr + 70}" cy="${HT + 10}" r="9" fill="${C.smoke}"/><circle cx="${Rr + 84}" cy="${HT + 2}" r="7" fill="${C.smoke}"/></g>`);
  // three big labels only
  const lab = (x, y, s, tx, ty, anchor) => {
    const end = anchor === 'end' ? x + 6 : anchor === 'middle' ? x : x - 6;
    out('en-label', `<path d="M${end} ${anchor === 'middle' ? y + 4 : y - 5}L${tx} ${ty}" fill="none" stroke="${INK}" stroke-width="0.9"/><circle cx="${tx}" cy="${ty}" r="2.2" fill="${INK}"/>` +
      `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${uid}-t" data-en="lab-${s}">${s}</text>`);
  };
  lab(70, 140, 'Piston', L + 10, PIN0 - 10, 'end');
  lab(70, 270, 'Crank', CX - 22, CY + 10, 'end');
  lab(322, 150, 'Wheel', WX, WY - WR + 4, 'middle');

  const css = `
    .${uid}-t{font-family:Nunito, sans-serif;font-size:16px;font-weight:700;letter-spacing:.02em;fill:${INK}}
    .${uid}-flowin{animation:${uid}-fi 1s linear infinite}
    .${uid}-flowout{animation:${uid}-fo 1s linear infinite}
    @keyframes ${uid}-fi{from{transform:translateX(0);opacity:0}20%{opacity:1}to{transform:translateX(58px);opacity:.2}}
    @keyframes ${uid}-fo{from{transform:translateX(0);opacity:0}20%{opacity:1}to{transform:translateX(58px);opacity:0}}
    @media (prefers-reduced-motion: reduce){.${uid}-flowin,.${uid}-flowout{animation:none}}`;
  const ORDER = ['en-back', 'en-block', 'en-move', 'en-label'];
  const body = ORDER.map(p => `<g data-part="${p}">${parts[p] || ''}</g>`).join('');
  return `<svg data-carengine="${uid}" viewBox="0 0 400 300" data-fit="0 0 400 300" data-hit="0 0 400 300" xmlns="http://www.w3.org/2000/svg">
    <style>${css}</style>
    <defs>
      <pattern id="${uid}-hatch" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <rect width="6" height="6" fill="${C.block}"/><path d="M0 0V6" stroke="${C.hatch}" stroke-width="0.9"/>
      </pattern>
      <linearGradient id="${uid}-bore" x1="0" x2="1"><stop offset="0" stop-color="#8e949b"/><stop offset=".35" stop-color="#d7dade"/><stop offset="1" stop-color="#7f858c"/></linearGradient>
      <linearGradient id="${uid}-piston" x1="0" x2="1"><stop offset="0" stop-color="#b9bec4"/><stop offset=".4" stop-color="#f3f4f6"/><stop offset="1" stop-color="#a3a9b0"/></linearGradient>
    </defs>
    ${body}
  </svg>`;
};

// ---- motion: the crank angle drives everything -------------------------------
// one tap = one full turn: down (pushed by the puff), then up (old gas out)
let angle = 0, from = 0, t0 = 0, running = false, shown = -2, svgsNow = [];
function q(sel) { const r = []; svgsNow.forEach(s => s.querySelectorAll(sel).forEach(n => r.push(n))); return r; }
function draw(u) {
  const k = u > 0 && u < 1 ? SAY_AT.reduce((m, t, i) => (u >= t ? i : m), 0) : -1;
  LABELS.forEach((n, i) => q(`[data-en="lab-${n}"]`).forEach(el => el.style.fill = i === k ? RED : ''));
  if (k !== shown) { shown = k; P.setText('carengine', sayHtml(k)); }
  const a = angle, py = pinY(a), dy = py - PIN0;
  const cx = CX + CR * Math.sin(a), cy = CY - CR * Math.cos(a);
  q('[data-en="piston"]').forEach(n => n.setAttribute('transform', `translate(0 ${f1(dy)})`));
  q('[data-en="crank"]').forEach(n => n.setAttribute('transform', `rotate(${f1(a * 180 / Math.PI)} ${CX} ${CY})`));
  q('[data-en="wheel"]').forEach(n => n.setAttribute('transform', `rotate(${f1(a * 180 / Math.PI)} ${WX} ${WY})`));
  q('[data-en="chain"]').forEach(n => n.setAttribute('stroke-dashoffset', f1(-a * SPR)));
  const d = `M${f1(CX)} ${f1(py)}L${f1(cx)} ${f1(cy)}`;
  q('[data-en="rod"],[data-en="rod2"]').forEach(n => n.setAttribute('d', d));
  q('[data-en="cpin"]').forEach(n => { n.setAttribute('cx', f1(cx)); n.setAttribute('cy', f1(cy)); });
  const top = py - PISTON_H / 2 - 6, down = u < 0.5;
  const gasOp = u <= 0 || u >= 1 ? 0 : down ? 0.9 - u : 0.45 * (1 - u);
  q('[data-en="gas"]').forEach(n => { n.setAttribute('height', f1(Math.max(0, top - (TOP - 8)))); n.setAttribute('fill', down ? C.bang : C.smoke); n.setAttribute('opacity', f1(gasOp * 100) / 100); });
  q('[data-en="spark"]').forEach(n => n.setAttribute('opacity', u > 0 && u < 0.1 ? '1' : '0'));
  const open = !down && u < 1 ? Math.sin((u - 0.5) * 2 * Math.PI) : 0;
  q('[data-en="valve-out"]').forEach(n => n.setAttribute('transform', `translate(0 ${f1(open * VALVE_OPEN)})`));
  q('[data-en="out"]').forEach(n => n.setAttribute('opacity', open > 0.1 ? '1' : '0'));
  q('[data-en="puff"]').forEach(n => { const k = clamp((u - 0.6) / 0.4, 0, 1); n.setAttribute('opacity', k > 0 && k < 1 ? f1((1 - k) * 100) / 100 : '0'); n.setAttribute('transform', `translate(${f1(k * 30)} ${f1(-k * 20)})`); });
}
function loop(now) {
  if (!running) return;
  const u = clamp((now / 1000 - t0) / (STROKE_T * 2), 0, 1);
  // the push is quick, the way back up is steady
  const k = u < 0.5 ? 0.5 * (1 - Math.pow(1 - u * 2, 2.2)) : 0.5 + 0.5 * ease((u - 0.5) * 2);
  angle = from + 2 * Math.PI * k;
  draw(u);
  if (u < 1 && svgsNow[0] && svgsNow[0].isConnected) requestAnimationFrame(loop); else running = false;
}
P.tapPage('data-carengine', {
  mount(svgs) { svgsNow = svgs; angle = 0; shown = -2; running = false; draw(0); },
  tap(svgs) {
    svgsNow = svgs;
    if (running) return;   // let the turn finish
    from = angle; t0 = performance.now() / 1000; running = true;
    requestAnimationFrame(loop);
  }
});
})();
