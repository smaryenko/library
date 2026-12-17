// MY AMAZING BODY: the animations drawn over the pictures.
// Each entry returns SVG markup in the 1024 px reference coordinates of its kid
// (page.js puts it in an <svg> whose viewBox is the kid's crop):
//   inside  - over the x-ray; it is clipped to the part right of the divider and
//             hidden when the divider is at the far right (xray.js), so nothing
//             shows over the outside picture;
//   outside - over the clothed picture (only the arms page uses it).
// Motion: CSS keyframes (body.css, bd-* names) and SMIL <animate>/<animateMotion>.
// Travelling dots sit at the origin until their SMIL motion runs, so body.css hides
// them unless the inside is showing and running (.bd-run); the food bite is drawn
// at the mouth and moves along a relative path.
// Reduced motion: page.js pauses SMIL and the CSS keeps only static glows.
// A tap adds .bd-burst to the figure (a one-shot stronger pulse).
// All coordinates are estimates from the reference pictures.
(function () {
  'use strict';
  // n dots that travel along a path (staggered), with a soft halo
  const dots = (d, n, dur, col, r, cls) => Array.from({ length: n }, (_, i) =>
    `<g class="bd-dot ${cls || ''}"><circle cx="0" cy="0" r="${r * 1.9}" fill="${col}" opacity=".28"/><circle cx="0" cy="0" r="${r}" fill="${col}" stroke="#fff" stroke-width="${Math.max(2, r / 4)}"/>` +
    `<animateMotion dur="${dur}s" repeatCount="indefinite" begin="${(-i * dur / n).toFixed(2)}s" path="${d}"/></g>`).join('');
  // a glowing tube: a soft wide stroke under a bright dashed one that flows along it
  const flow = (d, col, w, dur, rev) =>
    `<path d="${d}" fill="none" stroke="${col}" stroke-width="${w * 2.2}" stroke-linecap="round" opacity=".22"/>` +
    `<path class="bd-flow${rev ? ' bd-rev' : ''}" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-dasharray="${w * 2} ${w * 3.2}" style="animation-duration:${dur}s"/>`;
  // a blood cell (big circle) that turns from blue to red halfway, when a small
  // oxygen bubble joins it
  const cell = (d, dur, begin) =>
    `<g class="bd-dot bd-cell"><circle cx="0" cy="0" r="15" fill="#3d7bff" stroke="#fff" stroke-width="3">` +
    `<animate attributeName="fill" values="#3d7bff;#3d7bff;#ff3b30;#ff3b30" keyTimes="0;.42;.55;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>` +
    `<circle cx="13" cy="-13" r="7" fill="#fff" stroke="#9fd8ff" stroke-width="2" opacity="0">` +
    `<animate attributeName="opacity" values="0;0;1;1;0" keyTimes="0;.42;.5;.92;1" dur="${dur}s" begin="${begin}s" repeatCount="indefinite"/></circle>` +
    `<animateMotion dur="${dur}s" begin="${begin}s" repeatCount="indefinite" path="${d}"/></g>`;
  // expanding rings (a pulse wave) from one point
  const rings = (x, y, r, col, dur, n, w) => Array.from({ length: n || 3 }, (_, i) =>
    `<circle class="bd-ring" cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="${w || 6}" style="animation-duration:${dur}s;animation-delay:${(i * dur / (n || 3)).toFixed(2)}s"/>`).join('');
  const glow = (x, y, rx, ry, col, delay, cls) =>
    `<ellipse class="bd-glow ${cls || ''}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry || rx}" fill="url(#G-${col})" style="animation-delay:${delay || 0}s"/>`;
  const defs = () => `<defs>${[['red', '#ff4a3a'], ['blue', '#4a8cff'], ['gold', '#ffe27a'], ['white', '#ffffff'], ['pink', '#ff8fb0'], ['green', '#8dff8a']].map(([k, c]) =>
    `<radialGradient id="G-${k}"><stop offset="0" stop-color="${c}" stop-opacity="1"/><stop offset=".5" stop-color="${c}" stop-opacity=".55"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`).join('')}` +
    `<linearGradient id="G-beam" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff8c0" stop-opacity=".0"/><stop offset=".35" stop-color="#fff3a0" stop-opacity=".75"/><stop offset="1" stop-color="#ffffff" stop-opacity=".95"/></linearGradient>` +
    `<linearGradient id="G-scan" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9fe8ff" stop-opacity="0"/><stop offset=".5" stop-color="#e8fbff" stop-opacity=".85"/><stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></linearGradient></defs>`;

  // the body's main landmarks (full-figure kids, 1024 px reference)
  const HANDS = [[293, 613], [731, 613]], FEET = [[440, 925], [580, 925]];

  const A = {
    // intro / finale without an x-ray: no animation
    hello: () => ({ inside: '', outside: '' }),

    // page 3 (still): no animation (the owner asked for none here)
    wave: () => ({ inside: '', outside: '' }),

    // page 2: sound waves into the ear -> inner ear glows; a cone of light into the
    // eye -> the pupil lights up; both messages travel to the brain, which glows
    face: () => ({ outside: '', inside:
      // light: a soft cone from the upper right that narrows into the pupil
      `<g class="bd-beam"><path d="M840 60 L930 150 L628 476 L606 458 Z" fill="url(#G-beam)"/>` +
      `<circle cx="885" cy="105" r="44" fill="#fff3a0" opacity=".9"/><circle cx="885" cy="105" r="66" fill="url(#G-gold)"/></g>` +
      glow(617, 467, 58, 58, 'gold', 0.9, 'bd-pupil') +
      // sound: rings that move in toward the ear
      `<g class="bd-sound">${[0, 1, 2].map(i => `<path d="M${850 - i * 22} ${465 - i * 8} q-26 ${62 + i * 8} 0 ${124 + i * 16}" fill="none" stroke="#7fd0ff" stroke-width="13" stroke-linecap="round" style="animation-delay:${(2 - i) * 0.24}s"/>`).join('')}</g>` +
      glow(768, 527, 66, 74, 'blue', 0.6, 'bd-earglow') +
      // the two messages to the brain
      dots('M617 450 C640 400 630 340 600 290', 2, 1.6, '#ffe27a', 11) +
      dots('M768 510 C760 440 700 360 640 300', 2, 1.6, '#7fd0ff', 11) +
      glow(560, 270, 190, 130, 'pink', 0, 'bd-think') }),

    // skeleton: an x-ray scanner bar sweeps down; the joints light up as it passes
    skeleton: () => ({ outside: '', inside:
      `<rect class="bd-scan" x="230" y="0" width="560" height="70" fill="url(#G-scan)"><animate attributeName="y" values="60;930;60" dur="5s" repeatCount="indefinite"/></rect>` +
      [[512, 175, 0], [420, 430, 1.25], [605, 430, 1.25], [360, 530, 1.55], [665, 530, 1.55], [512, 520, 1.6], [293, 613, 1.85], [731, 613, 1.85], [475, 640, 1.95], [550, 640, 1.95], [468, 835, 2.6], [556, 835, 2.6], [440, 925, 2.85], [580, 925, 2.85]]
        .map(([x, y, d]) => glow(x, y, 50, 50, 'white', d, 'bd-joint')).join('') }),

    // heart: the heart beats (organ sprite) and glows; blood fetches oxygen from the lungs
    heart: () => ({ outside: '', inside:
      // blue (used) blood goes to a lung, picks up oxygen (a small white bubble
      // joins it) and turns red, then comes back to the heart
      cell('M495 482 C465 486 440 476 436 452 C432 424 466 418 482 446 L495 482', 3.2, 0) +
      cell('M495 482 C465 486 440 476 436 452 C432 424 466 418 482 446 L495 482', 3.2, -1.6) +
      cell('M515 482 C545 486 572 476 576 452 C580 424 546 418 530 446 L515 482', 3.2, -0.8) +
      cell('M515 482 C545 486 572 476 576 452 C580 424 546 418 530 446 L515 482', 3.2, -2.4) +
      // oxygen from the air: small bubbles come down the windpipe into the lungs
      dots('M512 300 L512 395 C495 410 470 425 450 448', 3, 2.4, '#ffffff', 6) +
      dots('M512 300 L512 395 C529 410 554 425 574 448', 3, 2.4, '#ffffff', 6) +
      // the red blood with its oxygen goes out to the arms and legs, blue comes back
      dots('M505 470 C450 430 400 470 370 530 S310 620 293 650', 3, 1.8, '#ff3b30', 12) +
      dots('M515 470 C580 430 630 470 660 530 S715 620 731 650', 3, 1.8, '#ff3b30', 12) +
      dots('M500 520 L495 640 C480 700 470 800 455 920', 3, 2.2, '#ff3b30', 12) +
      dots('M570 920 C560 800 550 700 535 640 L520 520', 3, 2.2, '#3d7bff', 12) +
      glow(505, 482, 110, 115, 'red', 0, 'bd-beatglow') }),

    // lungs: they breathe (organ sprite); air comes in through the nose and down the
    // windpipe, little bubbles fill the lungs, a puff of used air goes out
    lungs: () => ({ outside: '', inside:
      flow('M512 285 L512 345 L512 405 L512 440', '#bfe8ff', 12, 0.9) +
      dots('M512 285 L512 345 L512 405 L512 440 C480 460 450 480 440 520', 3, 3.4, '#bfe8ff', 12, 'bd-air') +
      dots('M512 285 L512 345 L512 405 L512 440 C545 460 575 480 585 520', 3, 3.4, '#bfe8ff', 12, 'bd-air') +
      [[455, 480], [470, 530], [440, 515], [570, 480], [555, 530], [585, 512]].map(([x, y], i) =>
        `<circle class="bd-bubble" cx="${x}" cy="${y}" r="13" fill="#e6f8ff" stroke="#fff" stroke-width="3" style="animation-delay:${(i * 0.25).toFixed(2)}s"/>`).join('') +
      glow(512, 490, 170, 160, 'pink', 0, 'bd-breathglow') }),

    // food: a bite goes down the food pipe, churns in the stomach (it
    // glows), then winds through the curly gut
    food: () => ({ outside: '', inside:
      `<g class="bd-food"><circle cx="512" cy="330" r="26" fill="#e0952f" stroke="#fff" stroke-width="5"/>` +
      `<animateMotion dur="6s" repeatCount="indefinite" path="M0 0 L0 70 L3 115 C18 135 58 140 48 170 C36 195 -12 195 -42 210 C-62 225 8 235 33 245 C53 260 -32 265 -42 280 C-50 295 18 305 0 330" keyPoints="0;0.22;0.3;1" keyTimes="0;0.25;0.5;1" calcMode="linear"/></g>` +
      glow(550, 485, 90, 74, 'gold', 0, 'bd-churn') }),

    // brain: the brain flashes, messages race down the spinal cord and out along the
    // nerves to both hands and feet, which glow in answer
    brain: () => ({ outside: '', inside:
      glow(512, 172, 175, 135, 'gold', 0, 'bd-think') +
      flow('M512 230 L512 330 L512 470 L512 600', '#ffe27a', 8, 0.8) +
      dots('M512 200 L512 330 L512 420 C470 430 430 450 395 505 S320 585 293 613', 2, 1.8, '#fff6a0', 13) +
      dots('M512 200 L512 330 L512 420 C555 430 595 450 630 505 S705 585 731 613', 2, 1.8, '#fff6a0', 13) +
      dots('M512 200 L512 600 C495 700 470 800 440 925', 2, 2.4, '#fff6a0', 13) +
      dots('M512 200 L512 600 C530 700 555 800 580 925', 2, 2.4, '#fff6a0', 13) + HANDS.concat(FEET).map(([x, y], i) => glow(x, y, 62, 62, 'gold', (i * 0.3).toFixed(1), 'bd-twitch')).join('') }),

    // muscles: arms, tummy and legs take turns to flex (they swell and glow), with a
    // little power ring each time
    muscles: () => ({ outside: '', inside:
      [[385, 490, 0], [640, 490, 0], [512, 560, 0.8], [470, 730, 1.6], [555, 730, 1.6]]
        .map(([x, y, d]) => glow(x, y, 70, 92, 'red', d, 'bd-flex') +
          `<circle class="bd-ring bd-ring-slow" cx="${x}" cy="${y}" r="50" fill="none" stroke="#ffb0a0" stroke-width="6" style="animation-delay:${d}s"/>`).join('') })
  };
  window.BODY_ANIM = (name, uid) => {
    const a = (A[name] || A.hello)();
    const fix = s => s.replace(/G-(\w+)/g, `${uid}-G-$1`);
    return { inside: a.inside ? fix(defs() + a.inside) : '', outside: a.outside ? fix(defs() + a.outside) : '' };
  };
})();
