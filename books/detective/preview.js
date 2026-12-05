// Preview scene for "The Little Detective": consumed by
// tools/build-previews.js (node only; not loaded by the book page). It runs
// the book's own intro poster (assets/js/objects.js,
// detective.js buildDetectiveScene) with a tiny DOM stub.
module.exports = (h) => {
  const path = require('path');
  global.window = global.window || global;
  global.matchMedia = global.matchMedia || (() => ({ matches: false }));
  global.MutationObserver = global.MutationObserver || class { observe() {} };
  global.document = global.document || { head: { insertAdjacentHTML() {} }, documentElement: {} };
  require(path.join(h.ROOT, 'assets/js/drawkit.js'));
  require(path.join(h.BOOKS, 'detective/assets/js/objects.js'));
  require(path.join(h.BOOKS, 'detective/assets/js/detective.js'));
  const scene = () => window.buildDetectiveScene('intro');
  const bg = (W, H) => `<defs><linearGradient id="pvW" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2c3a30"/><stop offset="1" stop-color="#1e2820"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#pvW)"/>`;
  return {
    cover: () => {
      const { W, H } = h.COVER;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${bg(W, H)}${h.embed(scene(), 0, 16, 400)}</svg>`;
    },
    og: () => {
      const { W, H } = h.OG;
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">${bg(W, H)}${h.embed(scene(), 520, 88, 680)}
        ${h.title(['The Little', 'Detective'], ['#f2c13a', '#ffffff'], '#1e2820', 40, 270)}</svg>`;
    }
  };
};
