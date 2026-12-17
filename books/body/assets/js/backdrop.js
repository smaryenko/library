// Backdrop for MY AMAZING BODY: a very simple one, so the kids and their tags
// stay the hero. A soft blue wall (the book's own blue), a lighter glow behind
// the kids, a calm floor and a few faint round "cells" drifting nowhere
// (static: no animation, nothing to redraw). Reuses the shared .winter-bg chrome.
(function () {
  'use strict';
  window.mountBody = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    const cells = [[180, 160, 46], [1420, 210, 60], [300, 560, 30], [1290, 600, 38], [760, 110, 24], [1060, 380, 20], [120, 400, 18]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".07"/><circle cx="${x}" cy="${y}" r="${Math.round(r * 0.42)}" fill="#fff" opacity=".06"/>`)
      .join('');
    bg.innerHTML = `<svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
<defs>
  <linearGradient id="bdW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c6496"/><stop offset=".72" stop-color="#3f7fb3"/><stop offset="1" stop-color="#4a8bbd"/></linearGradient>
  <radialGradient id="bdG" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#bfe0f7" stop-opacity=".55"/><stop offset="1" stop-color="#bfe0f7" stop-opacity="0"/></radialGradient>
  <linearGradient id="bdF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a5a86"/><stop offset="1" stop-color="#1f4f7a"/></linearGradient>
</defs>
<rect width="1600" height="900" fill="url(#bdW)"/>
<ellipse cx="800" cy="430" rx="620" ry="360" fill="url(#bdG)"/>
${cells}
<path d="M0 742 Q800 712 1600 742 V900 H0Z" fill="url(#bdF)"/>
<path d="M0 742 Q800 712 1600 742" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="3"/>
</svg>`;
    document.body.prepend(bg);
  };
})();
