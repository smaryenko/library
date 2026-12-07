// Backdrop for WHO? WHAT? WHERE?: a wooden craft table with felt scraps,
// a spool of thread, a needle and a few buttons lying round the book.
// Static. Reuses the shared `.winter-bg` / `.winter-scene` classes.
(function () {
  'use strict';
  // tune by eye
  const WOOD = ['#c9965f', '#b7834e'];        // table top gradient
  const SCRAPS = ['#e0322e', '#ffd23f', '#3a9b5c', '#2f7fe0', '#ff6fa8', '#8b5bd6', '#f28c28'];
  window.mountQuestions = function () {
    const scrap = (x, y, a, w, h, c) => `<g transform="translate(${x} ${y}) rotate(${a})">
      <path d="M${-w / 2} ${-h / 2}Q0 ${-h / 2 - 8} ${w / 2} ${-h / 2 + 4}Q${w / 2 + 6} 0 ${w / 2 - 4} ${h / 2}Q0 ${h / 2 + 6} ${-w / 2 + 2} ${h / 2 - 2}Q${-w / 2 - 6} 0 ${-w / 2} ${-h / 2}Z" fill="${c}"/>
      <path d="M${-w / 2 + 10} ${-h / 2 + 8}Q0 ${-h / 2 + 2} ${w / 2 - 10} ${-h / 2 + 10}" fill="none" stroke="#fff7ea" stroke-width="3" stroke-dasharray="9 7" opacity=".7"/></g>`;
    const button = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/><circle cx="${x}" cy="${y}" r="${r * 0.7}" fill="none" stroke="#000" stroke-opacity=".15" stroke-width="2"/>` +
      `<circle cx="${x - r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.12}" fill="#000" opacity=".3"/><circle cx="${x + r * 0.25}" cy="${y - r * 0.25}" r="${r * 0.12}" fill="#000" opacity=".3"/>` +
      `<circle cx="${x - r * 0.25}" cy="${y + r * 0.25}" r="${r * 0.12}" fill="#000" opacity=".3"/><circle cx="${x + r * 0.25}" cy="${y + r * 0.25}" r="${r * 0.12}" fill="#000" opacity=".3"/>`;
    const spool = (x, y, a) => `<g transform="translate(${x} ${y}) rotate(${a})">
      <rect x="-60" y="-46" width="120" height="92" rx="10" fill="#e0322e"/>
      <path d="M-60 -30H60M-60 -14H60M-60 2H60M-60 18H60M-60 34H60" stroke="#a81c18" stroke-width="3" opacity=".5"/>
      <rect x="-76" y="-58" width="20" height="116" rx="6" fill="#e8c890"/><rect x="56" y="-58" width="20" height="116" rx="6" fill="#d9b67a"/>
      <path d="M60 30C120 60 140 120 220 110" fill="none" stroke="#e0322e" stroke-width="4"/></g>`;
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="qsT" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="${WOOD[0]}"/><stop offset="100%" stop-color="${WOOD[1]}"/></linearGradient>
        <radialGradient id="qsL" cx="0.5" cy="0.45" r="0.7"><stop offset="0%" stop-color="#fff6e0" stop-opacity=".35"/><stop offset="100%" stop-color="#3a2410" stop-opacity=".25"/></radialGradient>
        <pattern id="qsG" width="1600" height="60" patternUnits="userSpaceOnUse"><path d="M0 20C400 10 800 34 1600 18M0 46C500 56 1000 38 1600 50" fill="none" stroke="#8a5a34" stroke-width="2" opacity=".18"/></pattern>
      </defs>
      <rect width="1600" height="900" fill="url(#qsT)"/>
      <rect width="1600" height="900" fill="url(#qsG)"/>
      <g opacity="0.92">
        ${scrap(120, 140, -14, 180, 120, SCRAPS[1])}${scrap(1460, 760, 12, 200, 130, SCRAPS[2])}
        ${scrap(1470, 150, 20, 150, 110, SCRAPS[4])}${scrap(160, 780, 8, 170, 110, SCRAPS[3])}
        ${scrap(300, 860, -6, 130, 80, SCRAPS[5])}${scrap(1300, 40, -10, 140, 80, SCRAPS[6])}
        ${spool(1380, 470, -18)}
        <path d="M70 430L260 380" stroke="#c9ccd2" stroke-width="5" stroke-linecap="round"/><ellipse cx="252" cy="382" rx="6" ry="3" fill="none" stroke="#8d8f94" stroke-width="2" transform="rotate(-15 252 382)"/>
        ${button(320, 220, 22, SCRAPS[0])}${button(260, 560, 18, SCRAPS[3])}${button(1260, 820, 20, SCRAPS[1])}${button(1240, 260, 16, SCRAPS[5])}
      </g>
      <rect width="1600" height="900" fill="url(#qsL)"/>
    </svg>`;
    document.body.prepend(bg);
  };
})();
