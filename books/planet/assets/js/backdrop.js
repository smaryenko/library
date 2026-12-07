// Backdrop for TAKING CARE OF OUR PLANET: a calm warm desk with a few paper
// cards, a pencil and a small plant in a pot. Static. Reuses the shared
// `.winter-bg` / `.winter-scene` classes.
(function () {
  'use strict';
  // ---- tune by eye ---------------------------------------------------------
  const DESK = ['#efe5d2', '#e2d3b8'];
  const INK = '#2a2b2f', PAPER = '#f8f3e9';
  window.mountPlanet = function () {
    const card = (x, y, a, w, h) => `<g transform="translate(${x} ${y}) rotate(${a})">
      <rect x="4" y="6" width="${w}" height="${h}" rx="8" fill="${INK}" opacity="0.06"/>
      <rect width="${w}" height="${h}" rx="8" fill="${PAPER}" stroke="#8a8174" stroke-opacity="0.35"/>
      <path d="M24 40H${w - 30}M24 64H${w - 60}M24 88H${w - 44}" stroke="#8a8174" stroke-opacity="0.25" stroke-width="3" stroke-linecap="round"/></g>`;
    const pencil = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
      <rect x="0" y="-9" width="210" height="18" rx="3" fill="#c66756"/>
      <rect x="0" y="-9" width="210" height="6" fill="#ffffff" opacity="0.18"/>
      <path d="M210 -9L244 0L210 9Z" fill="#e3c999"/><path d="M234 -3L244 0L234 3Z" fill="${INK}"/>
      <rect x="-18" y="-9" width="18" height="18" rx="3" fill="#c7cbcd"/></g>`;
    const plant = (x, y) => `<g transform="translate(${x} ${y})">
      <ellipse cx="0" cy="96" rx="70" ry="12" fill="${INK}" opacity="0.07"/>
      <path d="M-50 20H50L38 96H-38Z" fill="#c9a27a"/><rect x="-56" y="8" width="112" height="16" rx="4" fill="#d6b48c"/>
      <path d="M0 10C-6 -30 -40 -50 -70 -46C-56 -20 -30 -6 0 10Z" fill="#a0cab4"/>
      <path d="M0 10C10 -40 40 -70 74 -66C60 -30 30 -6 0 10Z" fill="#a9bf8e"/>
      <path d="M0 10C-2 -50 6 -90 20 -116C34 -80 22 -30 0 10Z" fill="#a0cab4"/></g>`;
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="plD" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${DESK[0]}"/><stop offset="100%" stop-color="${DESK[1]}"/></linearGradient>
        <radialGradient id="plL" cx="0.5" cy="0.4" r="0.65"><stop offset="0%" stop-color="#ffffff" stop-opacity=".4"/><stop offset="100%" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#plD)"/>
      <rect width="1600" height="900" fill="url(#plL)"/>
      <g opacity="0.9">${card(40, 60, -8, 260, 180)}${card(1290, 620, 6, 260, 180)}${card(1330, 80, 4, 220, 150)}
        ${pencil(120, 800, -10)}${plant(1430, 380)}</g>
    </svg>`;
    document.body.prepend(bg);
  };
})();
