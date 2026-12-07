// TAKING CARE OF OUR PLANET: tiny helper for pages whose picture keeps a
// state between taps (copied from books/preview/assets/js/tapkit.js, own
// namespace). The engine splits a picture into one <svg> copy per depth
// layer, so a page's state is written onto EVERY copy of the shown picture
// (never the next-page prerender).
//
//   PLKIT.tapPage('data-pl-bath', {
//     mount(svgs, host)        // the page was shown (fresh state)
//     tap(svgs, host, event)   // a tap / Space on the picture
//   });
//   PLKIT.setText('pl-bath', html)   // rewrites [data-pl-bath-text] on the text page
//   PLKIT.animate(key, ms, fn)       // fn(t 0..1) every frame; a new call cancels the old
//   PLKIT.hit(event, host)           // the [data-seg] under the finger, or -1
(function () {
'use strict';
const P = window.PLKIT = window.PLKIT || {};
const pages = [];

const shownSvgs = attr => [...document.querySelectorAll(`.obj-host .layer > svg[${attr}]`)]
  .filter(s => !s.closest('.obj-prerender'));

P.tapPage = function (attr, handler) {
  pages.push({ attr, handler, first: null, host: null });
};
const texts = {};
P.setText = function (key, html) {
  texts[key] = html;
  document.querySelectorAll(`[data-${key}-text]`).forEach(el => {
    if (el.closest('.obj-prerender')) return;
    if (el.__t !== html) { el.__t = html; el.innerHTML = html; }
  });
};

// ---- small state helpers -----------------------------------------------------
P.set = (svgs, name, v) => svgs.forEach(s => s.setAttribute(name, String(v)));
P.q = (svgs, sel) => svgs.reduce((a, s) => a.concat([...s.querySelectorAll(sel)]), []);
P.hit = function (e, host) {
  if (!e || typeof e.clientX !== 'number' || !document.elementsFromPoint) return -1;
  const el = document.elementsFromPoint(e.clientX, e.clientY)
    .find(n => n.closest && n.closest('[data-seg]') && host.contains(n));
  return el ? +el.closest('[data-seg]').getAttribute('data-seg') : -1;
};
const anims = {};
const reduced = () => !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
P.stop = function (key) {
  if (anims[key]) cancelAnimationFrame(anims[key]);
  anims[key] = 0;
};
P.busy = key => !!anims[key];
P.animate = function (key, ms, fn, done) {
  P.stop(key);
  if (!ms || reduced()) { fn(1); if (done) done(); return; }
  const t0 = performance.now();
  const step = now => {
    const t = Math.min(1, (now - t0) / ms);
    fn(t);
    if (t < 1) anims[key] = requestAnimationFrame(step);
    else { anims[key] = 0; if (done) done(); }
  };
  anims[key] = requestAnimationFrame(step);
};

new MutationObserver(() => {
  // the text page can be laid out again (resize): keep the current sentence
  for (const k in texts) {
    document.querySelectorAll(`[data-${k}-text]`).forEach(el => {
      if (!el.closest('.obj-prerender') && el.__t !== texts[k]) { el.__t = texts[k]; el.innerHTML = texts[k]; }
    });
  }
  for (const p of pages) {
    const svgs = shownSvgs(p.attr);
    const first = svgs[0] || null;
    if (first === p.first) continue;
    p.first = first;
    p.host = first ? first.closest('.obj-host') : null;
    if (first) p.handler.mount(svgs, p.host);
  }
}).observe(document.documentElement, { childList: true, subtree: true });

function onTap(e) {
  for (const p of pages) {
    if (!p.first || !p.first.isConnected || !p.host) continue;
    if (!p.host.contains(e.target)) continue;
    p.handler.tap(shownSvgs(p.attr), p.host, e);
  }
}
window.addEventListener('pointerdown', e => { if (e.isPrimary !== false) onTap(e); }, true);
window.addEventListener('picture-activate', onTap);
})();
