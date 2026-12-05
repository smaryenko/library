// Backdrop for A DAY AT THE CASTLE: the warm table the pop-up book lies on
// (the colour of the WebGL world's table, so the edges match while the
// canvas fades in). Reuses the shared `.winter-bg` / `.winter-scene` classes.
(function () {
  'use strict';
  window.mountCastle = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="caT" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="#d9cfbe"/><stop offset="100%" stop-color="#c9bda8"/>
        </linearGradient>
        <radialGradient id="caL" cx="0.45" cy="0.35" r="0.7">
          <stop offset="0%" stop-color="#fff6e6" stop-opacity=".2"/><stop offset="100%" stop-color="#fff6e6" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <rect width="1600" height="900" fill="url(#caT)"/>
      <rect width="1600" height="900" fill="url(#caL)"/>
    </svg>`;
    document.body.prepend(bg);
  };
})();
