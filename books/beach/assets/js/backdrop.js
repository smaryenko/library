// Backdrop for the BEACH book (soft, so the photos stay the hero): sky,
// sea with a few wave lines and warm sand. Reuses the shared .winter-bg chrome.
(function () {
  'use strict';
  window.mountBeach = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `<svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="bbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f7fae"/><stop offset="1" stop-color="#9fd6ea"/></linearGradient>
<linearGradient id="bbW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f6b86"/><stop offset="1" stop-color="#3fa7b8"/></linearGradient>
<linearGradient id="bbD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e8cf9c"/><stop offset="1" stop-color="#c9a46c"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#bbS)"/>
<circle cx="1280" cy="170" r="70" fill="#fff4c8" opacity=".8"/>
<rect y="470" width="1600" height="230" fill="url(#bbW)"/>
<g stroke="#ffffff" stroke-width="5" stroke-linecap="round" fill="none" opacity=".35">
<path d="M80 540 q40 -14 80 0 t80 0"/><path d="M520 590 q40 -14 80 0 t80 0"/><path d="M1000 530 q40 -14 80 0 t80 0"/><path d="M1300 620 q40 -14 80 0 t80 0"/><path d="M300 650 q40 -14 80 0 t80 0"/></g>
<path d="M0 690 C300 660 520 700 800 680 C1080 660 1300 700 1600 676 V900 H0Z" fill="#f3f7f6" opacity=".7"/>
<path d="M0 706 C300 680 520 716 800 698 C1080 680 1300 716 1600 694 V900 H0Z" fill="url(#bbD)"/>
</svg>`;
    document.body.prepend(bg);
  };
})();
