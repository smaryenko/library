// Backdrop for the SHIPS book (muted, so the photos stay the hero).
// Reuses the shared .winter-bg chrome.
(function () {
  'use strict';
  window.mountShips = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `<svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="sbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c3d5c"/><stop offset=".55" stop-color="#4f7c9c"/><stop offset=".64" stop-color="#f2b27a"/></linearGradient>
<linearGradient id="sbW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2f6a87"/><stop offset="1" stop-color="#123247"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#sbS)"/>
<circle cx="1040" cy="560" r="60" fill="#ffd9a0" opacity=".75"/>
<rect y="575" width="1600" height="325" fill="url(#sbW)"/>
<g fill="none" stroke="#bfe3f0" stroke-linecap="round" opacity=".35"><path d="M1040 600 q20 -8 40 0 t40 0" stroke-width="1.5"/><path d="M1447 614 q20 -8 40 0 t40 0" stroke-width="1.6"/><path d="M476 628 q20 -8 40 0 t40 0" stroke-width="1.7"/><path d="M167 642 q20 -8 40 0 t40 0" stroke-width="1.9"/><path d="M365 656 q20 -8 40 0 t40 0" stroke-width="2.0"/><path d="M1215 670 q20 -8 40 0 t40 0" stroke-width="2.1"/><path d="M312 684 q20 -8 40 0 t40 0" stroke-width="2.2"/><path d="M524 698 q20 -8 40 0 t40 0" stroke-width="2.3"/><path d="M1284 712 q20 -8 40 0 t40 0" stroke-width="2.5"/><path d="M542 726 q20 -8 40 0 t40 0" stroke-width="2.6"/><path d="M990 740 q20 -8 40 0 t40 0" stroke-width="2.7"/><path d="M1349 754 q20 -8 40 0 t40 0" stroke-width="2.8"/><path d="M1524 768 q20 -8 40 0 t40 0" stroke-width="2.9"/><path d="M830 782 q20 -8 40 0 t40 0" stroke-width="3.1"/><path d="M477 796 q20 -8 40 0 t40 0" stroke-width="3.2"/><path d="M725 810 q20 -8 40 0 t40 0" stroke-width="3.3"/><path d="M711 824 q20 -8 40 0 t40 0" stroke-width="3.4"/><path d="M934 838 q20 -8 40 0 t40 0" stroke-width="3.5"/><path d="M411 852 q20 -8 40 0 t40 0" stroke-width="3.7"/><path d="M1300 866 q20 -8 40 0 t40 0" stroke-width="3.8"/><path d="M188 880 q20 -8 40 0 t40 0" stroke-width="3.9"/><path d="M1249 894 q20 -8 40 0 t40 0" stroke-width="4.0"/></g>
<path d="M0 575 Q90 520 180 528 Q260 536 300 575Z" fill="#20384a"/>
<rect x="128" y="440" width="22" height="92" fill="#e9e4d8"/><rect x="128" y="470" width="22" height="12" fill="#c0463c"/><rect x="128" y="500" width="22" height="12" fill="#c0463c"/>
<rect x="122" y="428" width="34" height="14" fill="#2a2f3a"/><circle cx="139" cy="434" r="7" fill="#fff0b0"/>
<path d="M146 434 L420 400 L420 470Z" fill="#fff6c8" opacity=".12"/>
<g fill="none" stroke="#e9eef2" stroke-width="3" stroke-linecap="round" opacity=".6"><path d="M520 210 q12 -12 24 0 q12 -12 24 0"/><path d="M590 250 q12 -12 24 0 q12 -12 24 0"/><path d="M1240 300 q12 -12 24 0 q12 -12 24 0"/></g></svg>`;
    document.body.prepend(bg);
  };
})();
