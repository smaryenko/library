// Backdrop for HOW A CAR WORKS: a dark blueprint sheet pinned on a garage
// workbench, a spanner and a few bolts lying round. Static. Reuses the shared
// `.winter-bg` / `.winter-scene` classes.
(function () {
  'use strict';
  const GRID = 40;               // blueprint grid spacing (px of the 1600 x 900 scene)
  window.mountCarworks = function () {
    let grid = '';
    for (let x = 0; x <= 1600; x += GRID) grid += `M${x} 0V900`;
    for (let y = 0; y <= 900; y += GRID) grid += `M0 ${y}H1600`;
    const bolt = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})" opacity="0.8">
      <path d="M-14 -8L0 -16L14 -8V8L0 16L-14 8Z" fill="#8f969e" stroke="#1d2228" stroke-width="2"/>
      <circle r="6" fill="#5a6068"/></g>`;
    const spanner = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})" opacity="0.75">
      <rect x="0" y="-9" width="220" height="18" rx="8" fill="#9aa2ab" stroke="#1d2228" stroke-width="2"/>
      <path d="M220 -26A30 30 0 1 1 220 26L236 10H252V-10H236Z" fill="#9aa2ab" stroke="#1d2228" stroke-width="2"/>
      <circle cx="-4" cy="0" r="18" fill="#9aa2ab" stroke="#1d2228" stroke-width="2"/></g>`;
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="cwT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#3a424c"/><stop offset="100%" stop-color="#2a3038"/></linearGradient>
        <radialGradient id="cwL" cx="0.5" cy="0.4" r="0.7"><stop offset="0%" stop-color="#ffffff" stop-opacity=".12"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#cwT)"/>
      <path d="${grid}" stroke="#4a5866" stroke-width="1" opacity="0.6"/>
      <g fill="none" stroke="#6f8496" stroke-width="2" opacity="0.5">
        <circle cx="170" cy="720" r="90"/><circle cx="170" cy="720" r="30"/>
        <circle cx="1430" cy="170" r="70"/><circle cx="1430" cy="170" r="22"/>
        <path d="M80 600H300M1340 280H1520"/>
      </g>
      <rect width="1600" height="900" fill="url(#cwL)"/>
      ${spanner(1180, 790, -8)}${bolt(320, 110, 12)}${bolt(1300, 640, -20)}${bolt(110, 300, 30)}
    </svg>`;
    document.body.prepend(bg);
  };
})();
