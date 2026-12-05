// FRUITS AND VEGETABLES A-Z: the linocut / block-print kit.
// Each picture is printed from 2-3 colour blocks in the real produce colours
// (slightly out of register, as hand-printed blocks are), with white gouge
// cuts that follow the form and a dark key block on top; an ink filter
// breaks the ink up where the paper's tooth didn't take it.
// One picture per letter holds its fruit AND its vegetable: a tap flips the
// card (fruit <-> vegetable) and the page's name line changes with it
// (storybook.js pair layout: listens for 'pair-play', answers 'pair-name').
// The drawings themselves are in produce.js (window.LINOCUT.DRAW), the
// letter table in pages.js order is LINOCUT.LETTERS (produce.js).
// Page half: { letter: 'Aa', name: 'apple', build: () => window.buildLinocut('A') }
(function () {
'use strict';
const DK = window.DRAWKIT;

// ---- tune by eye -------------------------------------------------------------
const FLIP_MS = 640;                     // the card flip (swap at half way)
const MISREG = 2.6;                      // max block misregistration (viewBox units)
const PAPER = '#f7f0e1';                 // gouge cuts show the paper
const KEY = '#2a201a';                   // key block ink
const INK_HOLES = 0.72;                  // ink breaks up where the noise is above this
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;

const f = v => Math.round(v * 10) / 10;
// a V-gouge cut: a thin lens from a to b, bulging by `bend`, `w` wide at its middle
function gouge(x1, y1, x2, y2, w = 3, bend = 0, fill = PAPER) {
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1;
  const nx = -dy / L, ny = dx / L, cx = mx + nx * bend, cy = my + ny * bend;
  return `<path d="M${f(x1)} ${f(y1)}Q${f(cx + nx * w)} ${f(cy + ny * w)} ${f(x2)} ${f(y2)}Q${f(cx - nx * w)} ${f(cy - ny * w)} ${f(x1)} ${f(y1)}Z" fill="${fill}"/>`;
}
const dots = (R, n, x0, y0, x1, y1, r, fill, inside = null) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    const x = x0 + R() * (x1 - x0), y = y0 + R() * (y1 - y0);
    if (inside && !inside(x, y)) continue;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * (0.6 + R() * 0.7))}" fill="${fill}"/>`;
  }
  return s;
};
// one colour block, printed a little out of register
const block = (R, inner) => `<g transform="translate(${f((R() * 2 - 1) * MISREG)} ${f((R() * 2 - 1) * MISREG)})">${inner}</g>`;
let clipN = 0;
// `inner` printed only inside the shape `d` (shading that keeps to the form)
function clipped(d, inner) {
  const id = 'lcc' + (++clipN);
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${inner}</g>`;
}

window.LINOCUT = { PAPER, KEY, MISREG, f, gouge, dots, block, clipped, DRAW: {}, LETTERS: {} };

let uidN = 0;
window.buildLinocut = function (letter) {
  const LC = window.LINOCUT, L = LC.LETTERS[letter];
  const empty = '<svg viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg"></svg>';
  if (!L || !LC.DRAW[L.fruit[0]] || !LC.DRAW[L.veg[0]]) return empty;
  const u = 'lc' + (++uidN), R = DK.rng(letter.charCodeAt(0) * 977 + 13);
  // one faulty drawing must not take the whole page down
  const draw = name => { try { return LC.DRAW[name](R); } catch (e) { console.error('linocut', name, e); return ''; } };
  const filt = `<filter id="${u}-ink" x="-5%" y="-5%" width="110%" height="110%">
      <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${letter.charCodeAt(0)}" result="n"/>
      <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  ${f(-1 / (1 - INK_HOLES) * 1.2)} 0 0 0 ${f(INK_HOLES / (1 - INK_HOLES) * 1.2 + 0.2)}" result="m"/>
      <feComposite in="SourceGraphic" in2="m" operator="in" result="t"/>
      <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="w"/>
      <feDisplacementMap in="t" in2="w" scale="3.2" xChannelSelector="R" yChannelSelector="G"/>
    </filter>`;
  const css = `<style>
    svg[data-linocut="${u}"] .lc-art{transform-box:view-box;transform-origin:150px 165px}
    svg[data-linocut="${u}"] .lc-veg{display:none}
    svg[data-linocut="${u}"].lc-show-veg .lc-veg{display:inline}
    svg[data-linocut="${u}"].lc-show-veg .lc-fruit{display:none}
    svg[data-linocut="${u}"].lc-flip .lc-art{animation:${u}-flip ${FLIP_MS}ms ease-in-out}
    @keyframes ${u}-flip{0%{transform:scaleX(1)}50%{transform:translateY(-10px) scaleX(.02)}100%{transform:scaleX(1)}}
    @media (prefers-reduced-motion:reduce){svg[data-linocut="${u}"].lc-flip .lc-art{animation:none}}
  </style>`;
  return `<svg data-linocut="${u}" data-letter="${letter}" data-fruit="${L.fruit[1]}" data-veg="${L.veg[1]}" viewBox="0 0 300 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${L.fruit[1]} or ${L.veg[1]}">
    ${css}<defs>${filt}</defs>
    <g class="lc-art"><g filter="url(#${u}-ink)">
      <g class="lc-fruit">${draw(L.fruit[0])}</g>
      <g class="lc-veg">${draw(L.veg[0])}</g>
    </g></g></svg>`;
};

// a tap on the picture (storybook.js pair layout): flip to the other one
window.addEventListener('pair-play', e => {
  const host = e.target;
  const svg = host && host.querySelector && host.querySelector('svg[data-linocut]');
  if (!svg || svg.__flipping) return;
  const swap = () => {
    const veg = svg.classList.toggle('lc-show-veg');
    host.dispatchEvent(new CustomEvent('pair-name', { detail: { name: svg.getAttribute(veg ? 'data-veg' : 'data-fruit') } }));
  };
  if (REDUCED) { swap(); return; }
  svg.__flipping = true;
  svg.classList.remove('lc-flip'); void svg.getBoundingClientRect(); svg.classList.add('lc-flip');
  setTimeout(swap, FLIP_MS / 2);
  setTimeout(() => { svg.classList.remove('lc-flip'); svg.__flipping = false; }, FLIP_MS + 30);
});
})();
