// Backdrop for the MOTORBIKES book (muted, so the photos stay the hero):
// a dusky sky, far hills and a winding road. Reuses the shared .winter-bg chrome.
(function () {
  'use strict';
  window.mountMotorcycles = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = `<svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
<linearGradient id="mbS" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c2633"/><stop offset=".55" stop-color="#6b4a4a"/><stop offset=".78" stop-color="#d0875a"/></linearGradient>
<linearGradient id="mbG" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3b3530"/><stop offset="1" stop-color="#211d1b"/></linearGradient></defs>
<rect width="1600" height="900" fill="url(#mbS)"/>
<circle cx="1180" cy="520" r="70" fill="#ffd9a0" opacity=".55"/>
<path d="M0 560 C200 480 360 520 520 470 C700 420 860 520 1040 480 C1220 440 1400 500 1600 460 V900 H0Z" fill="#3a2d33" opacity=".85"/>
<path d="M0 620 C240 580 420 610 640 580 C860 550 1060 610 1300 590 C1440 578 1530 590 1600 584 V900 H0Z" fill="url(#mbG)"/>
<path d="M760 600 C720 680 560 760 300 900 H1300 C1040 770 880 690 840 600Z" fill="#2a2a2e"/>
<path d="M800 610 C790 690 720 780 640 900" stroke="#e9dcb4" stroke-width="10" stroke-dasharray="40 46" fill="none" opacity=".6"/>
</svg>`;
    document.body.prepend(bg);
  };
})();
