// Backdrop for ROCKET CAT: the comic's own look behind the page. A deep night-blue sky
// in printed halftone dots (bigger toward the bottom), soft comic sunburst rays from the
// middle, a few comic stars, a little crescent moon. Low contrast, so the comic page stays
// in front. Static SVG with NO filters (cheap to draw on iPads). Shared `.winter-bg`.
(function () {
  'use strict';
  const W = 1600, H = 900;
  function rng(seed) { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function scene() {
    const R = rng(11);
    // sunburst rays from the centre
    let rays = '';
    const n = 24, cx = W / 2, cy = H * 0.52, far = 1400;
    for (let i = 0; i < n; i += 2) {
      const a0 = i / n * Math.PI * 2, a1 = (i + 1) / n * Math.PI * 2;
      rays += `<path d="M${cx} ${cy}L${(cx + Math.cos(a0) * far).toFixed(0)} ${(cy + Math.sin(a0) * far).toFixed(0)}L${(cx + Math.cos(a1) * far).toFixed(0)} ${(cy + Math.sin(a1) * far).toFixed(0)}Z"/>`;
    }
    // halftone bands: the same dot pattern at three sizes, bigger dots lower down
    const dot = (id, r) => `<pattern id="${id}" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><circle cx="7" cy="7" r="${r}" fill="#0f1a44"/></pattern>`;
    // comic stars: four-point sparkles and small dots
    let stars = '';
    for (let i = 0; i < 46; i++) {
      const x = R() * W, y = R() * H * 0.9, s = 3 + R() * 7, big = R() < 0.3;
      if (Math.abs(x - cx) < 260 && Math.abs(y - cy) < 200) continue;   // keep the middle calm (the page is there)
      stars += big
        ? `<path d="M${x.toFixed(0)} ${(y - s * 2).toFixed(0)}Q${x.toFixed(0)} ${y.toFixed(0)} ${(x + s * 2).toFixed(0)} ${y.toFixed(0)}Q${x.toFixed(0)} ${y.toFixed(0)} ${x.toFixed(0)} ${(y + s * 2).toFixed(0)}Q${x.toFixed(0)} ${y.toFixed(0)} ${(x - s * 2).toFixed(0)} ${y.toFixed(0)}Q${x.toFixed(0)} ${y.toFixed(0)} ${x.toFixed(0)} ${(y - s * 2).toFixed(0)}Z" fill="#ffe27a" stroke="#1b1b1e" stroke-width="2" opacity="0.85"/>`
        : `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(s * 0.35).toFixed(1)}" fill="#fff6c8" opacity="0.7"/>`;
    }
    return `
    <svg class="winter-scene" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="rcSky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1d2d68"/><stop offset="0.55" stop-color="#2c4592"/><stop offset="1" stop-color="#3a5bb0"/></linearGradient>
        <radialGradient id="rcGlow" cx="0.5" cy="0.52" r="0.55"><stop offset="0" stop-color="#ffffff" stop-opacity="0.16"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
        <radialGradient id="rcVig" cx="0.5" cy="0.5" r="0.78"><stop offset="0.62" stop-color="#0a102c" stop-opacity="0"/><stop offset="1" stop-color="#0a102c" stop-opacity="0.45"/></radialGradient>
        ${dot('rcD0', 1.6)}${dot('rcD1', 2.6)}${dot('rcD2', 3.6)}
      </defs>
      <rect width="${W}" height="${H}" fill="url(#rcSky)"/>
      <g fill="#ffffff" opacity="0.05">${rays}</g>
      <rect width="${W}" height="${H}" fill="url(#rcGlow)"/>
      <rect y="${H * 0.35}" width="${W}" height="${H * 0.25}" fill="url(#rcD0)" opacity="0.32"/>
      <rect y="${H * 0.6}" width="${W}" height="${H * 0.2}" fill="url(#rcD1)" opacity="0.34"/>
      <rect y="${H * 0.8}" width="${W}" height="${H * 0.2}" fill="url(#rcD2)" opacity="0.36"/>
      ${stars}
      <g transform="translate(1390 140)" opacity="0.9">
        <circle r="46" fill="#fff3c4" stroke="#1b1b1e" stroke-width="3"/>
        <circle cx="20" cy="-10" r="44" fill="#22357a"/>
      </g>
      <rect width="${W}" height="${H}" fill="url(#rcVig)"/>
    </svg>`;
  }
  window.mountRocketcat = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    bg.innerHTML = scene();
    document.body.prepend(bg);
  };
})();
