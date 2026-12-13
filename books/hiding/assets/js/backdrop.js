// Backdrop for WHO IS HIDING?: a soft, blurred summer meadow behind the book
// (sky, far hills, a row of trees, long grass with a few flowers). Low
// contrast so the photo-like animals stay in front. Shared `.winter-bg`.
(function () {
  'use strict';
  function meadow() {
    let flowers = '';
    const seed = [17, 83, 140, 215, 290, 361, 433, 520, 604, 690, 777, 851, 930, 1012, 1101, 1180, 1263, 1340, 1418, 1497];
    seed.forEach((x, i) => {
      const y = 760 + (i * 37) % 110, c = ['#fff6e0', '#ffd96a', '#f6a6b8'][i % 3];
      flowers += `<circle cx="${x}" cy="${y}" r="${7 + (i % 3) * 2}" fill="${c}" opacity="0.75"/>`;
    });
    return `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="hdSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9d6ee"/><stop offset="0.6" stop-color="#e2f1ea"/><stop offset="1" stop-color="#eef6dc"/></linearGradient>
        <linearGradient id="hdGrass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9cc775"/><stop offset="1" stop-color="#5f9442"/></linearGradient>
        <radialGradient id="hdVig" cx="0.5" cy="0.5" r="0.75"><stop offset="0.6" stop-color="#1f3a1a" stop-opacity="0"/><stop offset="1" stop-color="#1f3a1a" stop-opacity="0.35"/></radialGradient>
        <filter id="hdSoft" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter>
      </defs>
      <rect width="1600" height="900" fill="url(#hdSky)"/>
      <g filter="url(#hdSoft)">
        <ellipse cx="260" cy="150" rx="150" ry="40" fill="#fff" opacity="0.7"/>
        <ellipse cx="1260" cy="110" rx="190" ry="44" fill="#fff" opacity="0.6"/>
        <path d="M0 560 Q300 470 620 540 T1220 520 T1600 540 V900 H0 Z" fill="#b9d79a"/>
        <g fill="#6f9a58" opacity="0.85">
          <circle cx="180" cy="520" r="70"/><circle cx="260" cy="500" r="84"/><circle cx="1330" cy="500" r="90"/><circle cx="1430" cy="520" r="70"/><circle cx="900" cy="530" r="60"/>
        </g>
        <path d="M0 640 Q400 600 800 640 T1600 630 V900 H0 Z" fill="url(#hdGrass)"/>
        ${flowers}
      </g>
      <rect width="1600" height="900" fill="url(#hdVig)"/>
    </svg>`;
  }
  window.mountHiding = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = meadow();
    document.body.prepend(bg);
  };
})();
