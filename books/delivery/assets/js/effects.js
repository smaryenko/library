// UP, UP, DELIVERY!: code effects drawn over a floor's picture (glows, water
// shimmer, sunbeams, steam, snow, drops, music notes, butterflies, sparkles) and
// the rooftop confetti. Plain DOM + CSS keyframes (delivery.css, all `dlfx-*`);
// every position is a fraction of the floor (so they scale with it). With reduced
// motion the CSS keeps only the static glows.
(function () {
  'use strict';
  const pct = v => (v * 100).toFixed(2) + '%';
  let seed = 7;
  const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
  function el(cls, x, y, w, h, extra) {
    const d = document.createElement('div');
    d.className = 'dlfx ' + cls;
    d.setAttribute('aria-hidden', 'true');
    d.style.left = pct(x); d.style.top = pct(y);
    if (w != null) d.style.width = pct(w);
    if (h != null) d.style.height = pct(h);
    if (extra) Object.assign(d.style, extra);
    return d;
  }
  // r = radius as a fraction of the floor WIDTH; height follows (4:3 floor)
  const circle = (cls, x, y, r, extra) => el(cls, x - r, y - r * 4 / 3, r * 2, r * 8 / 3, extra);
  const T = {
    glow(box, x, y, r, c) { box.appendChild(circle('dlfx-glow', x, y, r, { '--c': c, animationDelay: (-rnd() * 3).toFixed(2) + 's' })); },
    beams(box, x, y, w) {
      for (let i = 0; i < 4; i++) box.appendChild(el('dlfx-beam', x + i * w / 4 - 0.05, y, 0.09, 0.9, { animationDelay: (-i * 1.7) + 's' }));
    },
    shimmer(box, x, y, w, h) { box.appendChild(el('dlfx-shimmer', x, y, w, h)); },
    butterfly(box, x, y) {
      const b = el('dlfx-fly', x, y, 0.042, 0.046, { animationDelay: (-rnd() * 8).toFixed(2) + 's', '--hue': Math.round(rnd() * 360) + 'deg' });
      b.innerHTML = '<i></i><i></i>';
      box.appendChild(b);
    },
    drops(box, x, y) {
      for (let i = 0; i < 7; i++) box.appendChild(el('dlfx-drop', x + (i - 3) * 0.008, y, 0.008, 0.02, { animationDelay: (i * 0.23) + 's' }));
    },
    fire(box, x, y, r) {
      box.appendChild(circle('dlfx-fire', x, y, r));
      box.appendChild(circle('dlfx-glow', x, y, r * 3, { '--c': '#ff9a3a' }));
    },
    steam(box, x, y) {
      for (let i = 0; i < 4; i++) box.appendChild(circle('dlfx-steam', x, y, 0.04, { animationDelay: (i * 0.9) + 's' }));
    },
    flutter(box, x, y) {
      for (let i = 0; i < 6; i++) box.appendChild(circle('dlfx-dust', x + (rnd() - 0.5) * 0.08, y, 0.007, { animationDelay: (-rnd() * 4).toFixed(2) + 's' }));
    },
    spot(box, x, y, r) { box.appendChild(circle('dlfx-spot', x, y, r, { animationDelay: (-rnd() * 6).toFixed(2) + 's' })); },
    notes(box, x, y) {
      ['\u266a', '\u266b', '\u2669'].forEach((n, i) => {
        const d = el('dlfx-note', x + (i - 1) * 0.02, y, null, null, { animationDelay: (i * 1.1) + 's' });
        d.textContent = n;
        box.appendChild(d);
      });
    },
    snow(box) {
      for (let i = 0; i < 80; i++) {
        const r = 0.003 + rnd() * 0.006;
        box.appendChild(circle('dlfx-flake', 0.12 + rnd() * 0.86, -0.05, r, { animationDelay: (-rnd() * 9).toFixed(2) + 's', animationDuration: (6 + rnd() * 5).toFixed(2) + 's', '--dx': ((rnd() - 0.5) * 6).toFixed(1) + 'vmin' }));
      }
    },
    glint(box, x, y) { box.appendChild(circle('dlfx-glint', x, y, 0.032, { animationDelay: (-rnd() * 4).toFixed(2) + 's' })); },
    twinkle(box, x, y, w, h) {
      for (let i = 0; i < 22; i++) box.appendChild(circle('dlfx-glint dlfx-small', x + rnd() * w, y + rnd() * h, 0.015, { animationDelay: (-rnd() * 4).toFixed(2) + 's' }));
    },
    bunting(box, x, y, w, h) { box.appendChild(el('dlfx-flutter', x, y, w, h)); }
  };
  function build(box, list) {
    seed = 7;
    (list || []).forEach(f => { const fn = T[f[0]]; if (fn) fn(box, ...f.slice(1)); });
  }
  // rooftop confetti over the whole layer; removed when it has fallen
  function confetti(layer) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const cols = ['#ff5a5a', '#ffd23f', '#4cc9f0', '#7bd389', '#c77dff', '#ff9f1c'];
    const wrap = document.createElement('div');
    wrap.className = 'dl-confetti'; wrap.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.style.left = (Math.random() * 100).toFixed(1) + '%';
      c.style.background = cols[i % cols.length];
      c.style.animationDelay = (Math.random() * 1.2).toFixed(2) + 's';
      c.style.animationDuration = (2.6 + Math.random() * 2).toFixed(2) + 's';
      c.style.setProperty('--dx', ((Math.random() - 0.5) * 30).toFixed(1) + 'vw');
      c.style.setProperty('--r', Math.round((Math.random() - 0.5) * 1440) + 'deg');
      wrap.appendChild(c);
    }
    layer.appendChild(wrap);
    setTimeout(() => wrap.remove(), 6000);
  }
  window.DeliveryFX = { build, confetti };
})();
