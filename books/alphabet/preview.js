// Preview scene for "Fruits and Vegetables A-Z": consumed by
// tools/build-previews.js (node only; not loaded by the book page). It runs
// the book's own linocut kit and drawings (assets/js/linocut.js, produce.js)
// with a tiny window stub and lays a few prints out on cream paper.
module.exports = (h) => {
  const path = require('path');
  global.window = global.window || global;
  global.matchMedia = global.matchMedia || (() => ({ matches: false }));
  global.addEventListener = global.addEventListener || (() => {});
  require(path.join(h.ROOT, 'assets/js/drawkit.js'));
  require(path.join(h.BOOKS, 'alphabet/assets/js/linocut.js'));
  require(path.join(h.BOOKS, 'alphabet/assets/js/produce.js'));
  const LC = window.LINOCUT, DK = window.DRAWKIT;
  // the book's ink filter (same values as linocut.js)
  const ink = id => `<filter id="${id}" x="-5%" y="-5%" width="110%" height="110%">
    <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="3" result="n"/>
    <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -4.3 0 0 0 3.3" result="m"/>
    <feComposite in="SourceGraphic" in2="m" operator="in" result="t"/>
    <feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="2" seed="7" result="w"/>
    <feDisplacementMap in="t" in2="w" scale="3.2" xChannelSelector="R" yChannelSelector="G"/></filter>`;
  const print = (name, x, y, s, seed) =>
    `<g transform="translate(${x} ${y}) scale(${s})" filter="url(#ink)">${LC.DRAW[name](DK.rng(seed))}</g>`;
  const letters = (x, y, size, txt) => `<text x="${x}" y="${y}" font-family="'Comic Sans MS','Chalkboard SE','Fredoka','Trebuchet MS',sans-serif" font-weight="900" font-size="${size}" fill="#b23b2e" style="paint-order:stroke fill" stroke="#fff" stroke-width="${size / 14}">${txt}</text>`;
  const paper = (W, H) => `<rect width="${W}" height="${H}" fill="#f7f0e1"/>` +
    Array.from({ length: 40 }, (_, i) => `<circle cx="${(i * 97) % W}" cy="${(i * 53) % H}" r="${1 + (i % 3)}" fill="#e6dcc6" opacity=".6"/>`).join('');
  return {
    cover: () => {
      const { W, H } = h.COVER;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${ink('ink')}</defs>${paper(W, H)}
        ${print('apple', 8, 10, 0.5, 11)}${print('carrot', 140, 8, 0.48, 12)}${print('strawberry', 262, 12, 0.46, 13)}
        ${print('banana', 20, 150, 0.46, 14)}${print('broccoli', 252, 150, 0.46, 15)}
        ${letters(132, 236, 74, 'A–Z')}</svg>`;
    },
    og: () => {
      const { W, H } = h.OG;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"><defs>${ink('ink')}</defs>${paper(W, H)}
        ${letters(54, 250, 74, 'Fruits and')}${letters(54, 350, 74, 'Vegetables')}${letters(54, 470, 110, 'A–Z')}
        ${print('apple', 640, 20, 0.95, 21)}${print('avocado', 900, 40, 0.9, 22)}
        ${print('carrot', 640, 320, 0.95, 23)}${print('strawberry', 920, 330, 0.9, 24)}</svg>`;
    }
  };
};
