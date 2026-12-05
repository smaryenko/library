// Backdrop for THE LITTLE DETECTIVE: a dim study: dark green wall, a warm
// desk-lamp glow from the top left, the floorboards fading into shadow.
// Low contrast so the bright table and the book stay in front.
// Reuses the shared `.winter-bg` / `.winter-scene` classes. Also turns the
// book's paper and ink sepia (body.dt-retro) for the retro look.
(function () {
  'use strict';
  window.mountDetective = function () {
    const bg = document.createElement('div');
    bg.className = 'winter-bg';
    bg.setAttribute('aria-hidden', 'true');
    let boards = '';
    for (let i = 0; i < 12; i++) boards += `<path d="M${i * 140} 900L${600 + i * 40} 640" stroke="#1c140c" stroke-opacity=".35" stroke-width="3"/>`;
    bg.innerHTML = `
    <svg class="winter-scene" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dtW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a30"/><stop offset="1" stop-color="#1e2820"/></linearGradient>
        <linearGradient id="dtF" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5a3e26"/><stop offset="1" stop-color="#2e2014"/></linearGradient>
        <radialGradient id="dtL" cx="0.2" cy="0.15" r="0.75"><stop offset="0" stop-color="#ffd890" stop-opacity=".32"/><stop offset="1" stop-color="#ffd890" stop-opacity="0"/></radialGradient>
      </defs>
      <rect width="1600" height="640" fill="url(#dtW)"/>
      <rect y="640" width="1600" height="260" fill="url(#dtF)"/>
      ${boards}
      <rect y="628" width="1600" height="14" fill="#3a2a1a"/>
      <rect width="1600" height="900" fill="url(#dtL)"/>
    </svg>`;
    document.body.prepend(bg);
    // retro: aged sepia paper on every page, brown ink, a sepia task panel
    // (flat colours: the engine needs page, leaf and spread paper identical)
    document.body.classList.add('dt-retro');
    document.head.insertAdjacentHTML('beforeend', `<style>
      body.dt-retro .spread::before, body.dt-retro .page-panel::before, body.dt-retro .leaf-face { background: ${PAPER}; }
      body.dt-retro .book-stack .half .sheet { background: ${EDGE}; }
      body.dt-retro .title-line, body.dt-retro .body-line .hl { color: #8a3b22; }
      body.dt-retro .body-line, body.dt-retro .text-block { color: #4e3822; }
      body.dt-retro .mg-panel { background: rgba(240,226,196,.95); color: #3e2a16; }
    </style>`);
  };
  const PAPER = '#efe0c0', EDGE = '#dcc79c';
})();
