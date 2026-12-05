// Backdrop for FRUITS AND VEGETABLES A-Z: a printmaker's bench: a pale
// birch-wood table, a soft window light, faint ink marks at the edges.
// Reuses the shared `.winter-bg` / `.winter-scene` classes.
(function () {
  'use strict';
  window.mountAlphabet = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    let grain = '';
    for (let i = 0; i < 26; i++) grain += `<path d="M0 ${20 + i * 34} Q800 ${12 + i * 34 + (i % 3) * 6} 1600 ${24 + i * 34}" stroke="#b89a6e" stroke-opacity="${0.06 + (i % 4) * 0.025}" stroke-width="${2 + (i % 3)}" fill="none"/>`;
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="abT" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e3cfa8"/><stop offset="1" stop-color="#cdb38a"/></linearGradient>
        <radialGradient id="abL" cx="0.3" cy="0.2" r="0.8"><stop offset="0" stop-color="#fff8e8" stop-opacity=".35"/><stop offset="1" stop-color="#fff8e8" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#abT)"/>
      ${grain}
      <circle cx="140" cy="780" r="70" fill="none" stroke="#b23b2e" stroke-opacity=".12" stroke-width="10"/>
      <rect x="1380" y="90" width="150" height="40" rx="6" fill="#2a201a" opacity=".08" transform="rotate(-8 1455 110)"/>
      <rect width="1600" height="900" fill="url(#abL)"/>
    </svg>`;
    document.body.prepend(bg);
  };
})();
