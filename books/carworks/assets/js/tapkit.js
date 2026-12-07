// HOW A CAR WORKS: tiny helper for pages whose picture keeps a state while a
// tap plays (copied from books/preview/assets/js/tapkit.js). The engine
// splits a picture into one <svg> copy per depth layer, so a page's state is
// written onto EVERY copy of the shown picture (never the next-page prerender).
//
//   CARKIT.tapPage('data-cwcar', {
//     mount(svgs, host)        // the page was shown (fresh state)
//     tap(svgs, host, event)   // a tap / Space on the picture
//   });
//   CARKIT.setText('cwcar', html)   // rewrites [data-cwcar-text] on the text page
// CARKIT also carries the shared DRAWKIT helpers (clamp, ease, f1, ...).
(function () {
'use strict';
const K = window.CARKIT = Object.assign(window.CARKIT || {}, window.DRAWKIT);
const pages = [];

const shownSvgs = attr => [...document.querySelectorAll(`.obj-host .layer > svg[${attr}]`)]
  .filter(s => !s.closest('.obj-prerender'));

K.tapPage = function (attr, handler) {
  pages.push({ attr, handler, first: null, host: null });
};
const texts = {};
K.setText = function (key, html) {
  texts[key] = html;
  document.querySelectorAll(`[data-${key}-text]`).forEach(el => {
    if (el.closest('.obj-prerender')) return;
    if (el.__t !== html) { el.__t = html; el.innerHTML = html; }
  });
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
