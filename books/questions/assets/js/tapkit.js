// WHO? WHAT? WHERE?: tiny helper for pages whose picture keeps a state
// between taps (copied from books/preview/assets/js/tapkit.js). The engine
// splits a picture into one <svg> copy per depth layer, so a page's state is
// written onto EVERY copy of the shown picture (never the next-page
// prerender).
//
//   QKIT.tapPage('data-felt', {
//     mount(svgs, host)        // the page was shown (fresh state)
//     tap(svgs, host, event)   // a tap / Space on the picture
//   });
//
// QKIT also carries the shared DRAWKIT helpers (rng, blob, smoothPath, ...).
(function () {
'use strict';
const P = window.QKIT = Object.assign(window.QKIT || {}, window.DRAWKIT);
const pages = [];

const shownSvgs = attr => [...document.querySelectorAll(`.obj-host .layer > svg[${attr}]`)]
  .filter(s => !s.closest('.obj-prerender'));

P.tapPage = function (attr, handler) {
  pages.push({ attr, handler, first: null, host: null });
};

new MutationObserver(() => {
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
