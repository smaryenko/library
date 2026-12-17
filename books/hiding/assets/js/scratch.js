// WHO IS HIDING? The scratch-off page (the approved style preview,
// books/preview/assets/js/scratch.js, without its code-drawn fallback).
// Each page shows one animal; the child rubs its coat with a finger and the
// paint comes off like the top layer of a scratch card: the hidden animal
// shows through. At REVEAL_AT of the coat scratched the rest melts away, the
// hidden animal hops, and the text page changes to the fact.
//
// The pictures are a generated before / after pair per animal, cut by
// tools/scratch-pair.py (tools/cut/hiding.json) into assets/art/<key>.js
// (window.SCRATCH_ART[key]: before, after, the coat cells to scratch, the
// paint flake colours). Each page loads only its own art file.
// How: a live SVG laid over the picture slot. The "before" picture is the top
// layer, painted through an SVG mask; a finger drag adds a round-capped black
// stroke to the mask (ragged edge from a turbulence displacement). Coverage is
// counted on the coat cells (no pixel reads). Space / Enter scratches it for you.
// Tune by eye: the named constants below.
(function () {
'use strict';
const DK = window.DRAWKIT;
const { clamp, lerp, rng } = DK;

// ---- tune by eye -------------------------------------------------------------
const BRUSH = 84;                      // finger width, for a picture 1000 wide
const REVEAL_AT = 0.42;                // part of the coat scratched when the rest melts away
const MELT_MS = 800;
const FLAKE_N = 70, FLAKE_LIFE = 0.8;  // paint flakes on screen at most, how long they fly (s)
const RAGGED = 9, RAGGED_FREQ = 0.035; // roughness of the scratched edge
const EDGE_SHADOW = 0.38;              // the lifted paint's edge shadow
const AUTO_MS = 1700;                  // Space / Enter: the scripted scratch takes this long

const f1 = n => Math.round(n * 10) / 10;
const NS = 'http://www.w3.org/2000/svg';
const ART = key => (window.SCRATCH_ART || {})[key];
// the art is a plain script per animal (works from file://)
const loading = {};
function loadArt(key) {
  if (ART(key)) return Promise.resolve(ART(key));
  if (!loading[key]) loading[key] = new Promise(res => {
    const s = document.createElement('script');
    s.src = `assets/art/${key}.js?v=2`;
    s.onload = () => res(ART(key)); s.onerror = () => res(null);
    document.head.appendChild(s);
  });
  return loading[key];
}
// the text page: [data-scratch-text] is rewritten when the animal is revealed, and the page
// title (the engine's .title-line in the same text block, plain text) becomes the found animal
let textHtml = null, titleText = null;
const titleEls = () => [...document.querySelectorAll('[data-scratch-text]')]
  .filter(el => !el.closest('.obj-prerender'))
  .map(el => { const b = el.closest('.text-block'); return b && b.querySelector('.title-line'); })
  .filter(Boolean);
function setText(html) {
  textHtml = html;
  document.querySelectorAll('[data-scratch-text]').forEach(el => { if (!el.closest('.obj-prerender')) el.innerHTML = html; });
}
function setTitle(text) {
  titleText = text;
  titleEls().forEach(el => { if (el.textContent !== text) el.textContent = text; });
}

// the "rub here" invitation: seen on any coat, white or dark. A dark see-through disc,
// a thick dark ring under a white dashed ring, and a fingertip that rubs to and fro.
function hintSvg(x, y, k) {
  const r = 58 * k;
  return `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="rgba(20,14,8,0.32)"/>` +
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="rgba(20,14,8,0.7)" stroke-width="${f1(11 * k)}"/>` +
    `<circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(r)}" fill="none" stroke="#fff" stroke-width="${f1(5.5 * k)}" stroke-dasharray="${f1(12 * k)} ${f1(10 * k)}" stroke-linecap="round"/>` +
    `<g class="sc-finger"><circle cx="${f1(x)}" cy="${f1(y)}" r="${f1(15 * k)}" fill="#fff" stroke="rgba(20,14,8,0.75)" stroke-width="${f1(4 * k)}"/></g>`;
}

// a smooth noise picture for the ragged edge (R, G = the displacement), like the fractal noise
// at RAGGED_FREQ: random values on a coarse grid, enlarged with smoothing, plus a finer octave.
// Made once per size; null if a canvas is not available (then the live filter is used).
const noiseCache = {};
function noiseImage(VW, VH) {
  const key = VW + 'x' + VH;
  if (key in noiseCache) return noiseCache[key];
  let url = null;
  try {
    const W = Math.round(VW / 2), H = Math.round(VH / 2), c = document.createElement('canvas');
    c.width = W; c.height = H;
    const x = c.getContext('2d'), R = rng(4);
    const layer = (period, alpha) => {
      const gw = Math.max(2, Math.ceil(VW / period) + 1), gh = Math.max(2, Math.ceil(VH / period) + 1);
      const g = document.createElement('canvas'); g.width = gw; g.height = gh;
      const gx = g.getContext('2d'), img = gx.createImageData(gw, gh);
      for (let i = 0; i < gw * gh; i++) { img.data[i * 4] = R() * 255; img.data[i * 4 + 1] = R() * 255; img.data[i * 4 + 2] = 128; img.data[i * 4 + 3] = 255; }
      gx.putImageData(img, 0, 0);
      x.globalAlpha = alpha; x.imageSmoothingEnabled = true; x.imageSmoothingQuality = 'high';
      x.drawImage(g, 0, 0, W, H);
    };
    layer(1 / RAGGED_FREQ, 1); layer(0.5 / RAGGED_FREQ, 0.5);
    url = c.toDataURL('image/png');
  } catch (e) { url = null; }
  return (noiseCache[key] = url);
}

let seq = 0;
// mount(ph, warm): warm = the engine's parked next page (inside .obj-prerender). The layer is
// built, its pictures loaded and decoded, but kept visibility:hidden + aria-hidden, with no
// text / title writes, no input, no picture-activate listener. show() (at the turn) does those.
// Returns { ph, show(), destroy() } (null if this host already has a layer).
function mount(ph, warm) {
  const host = ph.closest('.obj-host');
  if (!host || host.__sc) return null;
  host.__sc = true;
  const key = ph.getAttribute('data-scratch');
  const page = (window.BOOK_PAGES || []).find(p => p.key === key) || {};
  let shown = false, dead = false, live = null, onShow = null;
  const handle = {
    ph,
    show() {
      if (shown || dead) return;
      shown = true;
      setText(page.intro || '');
      setTitle(page.title || '');
      if (onShow) onShow();     // else build() calls it once the art is in
    },
    destroy() {
      dead = true;
      if (live) live.remove();   // kept as a reference: its isConnected checks stop rAF / listeners
      host.__sc = false;
    }
  };
  if (!warm) handle.show();
  build();
  return handle;

async function build() {
  const art = await loadArt(key);
  if (!art || dead || !host.isConnected) return;
  // load + decode both pictures now (the warm copy is ready before the turn)
  await Promise.all([art.after, art.before].map(src => {
    const im = new Image(); im.src = src;
    return im.decode ? im.decode().catch(() => {}) : Promise.resolve();
  }));
  if (dead || !host.isConnected) return;
  const u = 'sc' + (++seq);
  const VW = art.w, VH = art.h, k = VW / 1000;
  const brush = BRUSH * k, cells = art.cells, cell = art.cell;
  const coat = new Set(cells.map(c => Math.floor(c[0] / cell) + ',' + Math.floor(c[1] / cell)));
  const isCoat = (x, y) => coat.has(Math.floor(x / cell) + ',' + Math.floor(y / cell));
  let bx0 = Infinity, by0 = Infinity, bx1 = -Infinity, by1 = -Infinity, mx = 0, my = 0;
  cells.forEach(c => { bx0 = Math.min(bx0, c[0]); by0 = Math.min(by0, c[1]); bx1 = Math.max(bx1, c[0]); by1 = Math.max(by1, c[1]); mx += c[0]; my += c[1]; });
  mx /= Math.max(1, cells.length); my /= Math.max(1, cells.length);
  // the cutter stores the deepest point of the animal's own outline (the torso), which the
  // plain average of the cells can miss (a tail or a fan pulls it out onto the grass)
  if (art.hint) { mx = art.hint[0]; my = art.hint[1]; }

  live = document.createElement('div');
  live.className = 'sc-live';
  live.tabIndex = 0;
  if (!shown) { live.style.visibility = 'hidden'; live.setAttribute('aria-hidden', 'true'); live.tabIndex = -1; }
  live.setAttribute('role', 'application');
  live.setAttribute('aria-label', (page.alt || 'An animal') + '. Drag your finger over it to scratch the paint off and see who is hiding underneath. Press Enter to scratch it for you; once it is found, a tap shows the first animal again and Enter turns the page.');
  // Speed (iPad): the ragged edge's noise is a ready-made image (feImage), not a live
  // feTurbulence that was recomputed over the whole picture at every repaint; the pulsing hint
  // and the paint flakes are in a separate overlay svg (their own layer), so animating them no
  // longer redraws the filtered picture underneath at every frame.
  const noise = noiseImage(VW, VH);
  live.innerHTML = `<svg viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <filter id="${u}-rag" filterUnits="userSpaceOnUse" x="0" y="0" width="${VW}" height="${VH}">
        ${noise
          ? `<feImage href="${noise}" x="0" y="0" width="${VW}" height="${VH}" preserveAspectRatio="none" result="n"/>`
          : `<feTurbulence type="fractalNoise" baseFrequency="${RAGGED_FREQ}" numOctaves="2" seed="4" result="n"/>`}
        <feDisplacementMap in="SourceGraphic" in2="n" scale="${RAGGED * k}" xChannelSelector="R" yChannelSelector="G"/>
      </filter>
      <filter id="${u}-lift" x="-5%" y="-5%" width="110%" height="110%">
        <feDropShadow dx="${f1(1.5 * k)}" dy="${f1(3 * k)}" stdDeviation="${f1(3 * k)}" flood-color="#2a1608" flood-opacity="${EDGE_SHADOW}"/>
      </filter>
      <mask id="${u}-mask" maskUnits="userSpaceOnUse" x="0" y="0" width="${VW}" height="${VH}">
        <rect width="${VW}" height="${VH}" fill="#fff"/>
        <g class="${u}-cuts" filter="url(#${u}-rag)" fill="none" stroke="#000" stroke-width="${f1(brush)}" stroke-linecap="round" stroke-linejoin="round"></g>
      </mask>
    </defs>
    <g class="sc-under"><image href="${art.after}" width="${VW}" height="${VH}"/></g>
    <g filter="url(#${u}-lift)"><g class="${u}-top" mask="url(#${u}-mask)"><image href="${art.before}" width="${VW}" height="${VH}"/></g></g>
  </svg>
  <svg class="sc-over" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg">
    <g class="${u}-flakes"></g>
    <g class="sc-hint">${hintSvg(mx, my, k)}</g>
  </svg>`;
  host.appendChild(live);
  const svg = live.querySelector('svg');
  const cuts = svg.querySelector('.' + u + '-cuts'), topG = svg.querySelector('.' + u + '-top');
  const flakes = live.querySelector('.' + u + '-flakes'), hint = live.querySelector('.sc-hint');

  // coverage
  const done = new Uint8Array(cells.length);
  let covered = 0, revealed = false;
  function mark(x, y) {
    const r2 = (brush * 0.62) * (brush * 0.62);
    for (let i = 0; i < cells.length; i++) {
      if (done[i]) continue;
      const dx = cells[i][0] - x, dy = cells[i][1] - y;
      if (dx * dx + dy * dy <= r2) { done[i] = 1; covered++; }
    }
    if (!revealed && covered / Math.max(1, cells.length) >= REVEAL_AT) reveal();
  }
  // paint flakes
  const R = rng(7), fl = [];
  function puff(x, y, n) {
    for (let i = 0; i < n; i++) {
      if (fl.length >= FLAKE_N) { const o = fl.shift(); o.el.remove(); }
      const el = document.createElementNS(NS, 'rect');
      const s = (4 + R() * 7) * k;
      el.setAttribute('width', f1(s)); el.setAttribute('height', f1(s * (0.5 + R() * 0.5)));
      el.setAttribute('fill', art.flakes[Math.floor(R() * art.flakes.length)]);
      flakes.appendChild(el);
      fl.push({ el, x, y, vx: (R() - 0.5) * 220 * k, vy: (-60 - R() * 160) * k, rot: R() * 6, vr: (R() - 0.5) * 14, age: 0 });
    }
    wake();
  }
  let raf = 0, last = 0, autoRun = false;
  function frame(now) {
    raf = 0;
    if (!live.isConnected) return;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    for (let i = fl.length - 1; i >= 0; i--) {
      const o = fl[i]; o.age += dt;
      if (o.age > FLAKE_LIFE) { o.el.remove(); fl.splice(i, 1); continue; }
      o.vy += 520 * k * dt; o.x += o.vx * dt; o.y += o.vy * dt; o.rot += o.vr * dt;
      o.el.setAttribute('transform', `translate(${f1(o.x)} ${f1(o.y)}) rotate(${f1(o.rot * 57.3)})`);
      o.el.setAttribute('opacity', f1(1 - o.age / FLAKE_LIFE));
    }
    if (fl.length || autoRun) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  // scratching
  let cur = null, lastPt = null;
  function dot(x, y) {
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('d', `M${f1(x)} ${f1(y)}L${f1(x)} ${f1(y + 0.01)}`);
    cuts.appendChild(p); cur = p; lastPt = [x, y];
    mark(x, y); if (isCoat(x, y)) puff(x, y, 2);
    hint.style.display = 'none';
  }
  function drag(x, y) {
    if (!cur) return dot(x, y);
    const dx = x - lastPt[0], dy = y - lastPt[1], dist = Math.hypot(dx, dy);
    if (dist < 2) return;
    cur.setAttribute('d', cur.getAttribute('d') + `L${f1(x)} ${f1(y)}`);
    const n = Math.ceil(dist / (brush * 0.3));
    for (let i = 1; i <= n; i++) mark(lastPt[0] + dx * i / n, lastPt[1] + dy * i / n);
    if (isCoat(x, y)) puff(x, y, 1 + (dist > 14 * k ? 1 : 0));
    lastPt = [x, y];
  }
  function reveal() {
    if (revealed) return;
    revealed = true;
    topG.style.transition = `opacity ${MELT_MS}ms ease`;
    topG.style.opacity = '0';
    hint.style.display = 'none';
    live.classList.add('is-done');
    setText(page.fact || '');
    setTitle(page.found || page.title || '');
    for (let i = 0; i < 14; i++) setTimeout(() => puff(lerp(bx0, bx1, R()), lerp(by0, by1, R()), 1), i * 40);
  }
  function svgPoint(e) {
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  }
  // pointer: the engine (bubble listeners) never sees the picture, except a
  // fast sideways swipe after the reveal, which still turns the page
  const stop = e => e.stopPropagation();
  let down = null, start = null;
  // After the reveal the picture stays put: rubbing on does nothing, a tap shows the
  // first animal again (and the next tap the hidden one), and the page turns only with
  // the arrow buttons, the arrow keys, Space / Enter or a tap beside the picture.
  let peek = false;
  function flip() {
    peek = !peek;
    topG.removeAttribute('mask');
    topG.style.opacity = peek ? '1' : '0';
    setText(peek ? (page.intro || '') : (page.fact || ''));
    setTitle(peek ? (page.title || '') : (page.found || page.title || ''));
  }
  const turnOn = () => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  live.addEventListener('pointerdown', e => {
    stop(e);
    if (!shown || e.button > 0 || autoRun) return;
    start = { x: e.clientX, y: e.clientY, after: revealed };
    if (revealed) return;
    down = e.pointerId;
    try { live.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    dot(...svgPoint(e));
  });
  live.addEventListener('pointermove', e => {
    if (down === null || e.pointerId !== down) return;
    stop(e);
    drag(...svgPoint(e));
  });
  const end = e => {
    stop(e);
    // revealed before this press began (not the stroke that finished it): a plain tap flips
    if (revealed && start && start.after && e.type === 'pointerup' && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 12) flip();
    start = null;
    if (down !== null && e.pointerId === down) { down = null; cur = null; lastPt = null; }
  };
  live.addEventListener('pointerup', end);
  live.addEventListener('pointercancel', end);
  ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => live.addEventListener(t, stop));

  // Space / Enter: scratch it for the child, back and forth over the coat
  function auto() {
    if (revealed || autoRun) return;
    autoRun = true;
    const pts = [];
    let dir = 1;
    for (let y = by0; y <= by1; y += brush * 0.7) { pts.push(dir > 0 ? [bx0, y] : [bx1, y], dir > 0 ? [bx1, y] : [bx0, y]); dir = -dir; }
    if (pts.length < 2) { reveal(); autoRun = false; return; }
    const t0 = performance.now(), n = pts.length - 1;
    cur = null; wake();
    (function step(now) {
      if (!live.isConnected || revealed) { autoRun = false; cur = null; return; }
      const kk = clamp((now - t0) / AUTO_MS, 0, 1), f = kk * n, i = Math.min(n - 1, Math.floor(f)), r = f - i;
      drag(lerp(pts[i][0], pts[i + 1][0], r), lerp(pts[i][1], pts[i + 1][1], r));
      if (kk < 1) requestAnimationFrame(step); else { autoRun = false; cur = null; reveal(); }
    })(t0);
  }
  live.addEventListener('keydown', e => {
    if (!shown) return;
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') { e.preventDefault(); stop(e); if (!e.repeat) { if (revealed && !autoRun) turnOn(); else auto(); } }
  });
  // Space / Enter from the engine: scratch it for the child; once revealed, the next one turns on
  const onAct = e => {
    if (!live.isConnected) { window.removeEventListener('picture-activate', onAct); return; }
    if (!e.target || !host.contains(e.target)) return;
    e.preventDefault();
    if (revealed && !autoRun) turnOn(); else auto();
  };
  // everything that touches the shown page waits for show() (at once if not warm)
  onShow = () => {
    onShow = null;
    if (dead || !live || !live.isConnected) return;
    live.style.visibility = '';
    live.removeAttribute('aria-hidden');
    live.tabIndex = 0;
    window.addEventListener('picture-activate', onAct);
    // preload the next animal while this one is scratched
    const pages = window.BOOK_PAGES || [], i = pages.findIndex(p => p.key === key);
    if (i >= 0 && pages[i + 1] && pages[i + 1].key) loadArt(pages[i + 1].key);
  };
  if (shown) onShow();
}
}

let warm = null;

new MutationObserver(() => {
  const all = [...document.querySelectorAll('.obj-host .layer > svg[data-scratch]')];
  const ph = all.find(s => !s.closest('.obj-prerender'));
  const parked = all.find(s => s.closest('.obj-prerender') && !s.closest('[data-parked-prev]'));   // the engine's next page, not the one just left
  if (warm && warm.ph !== ph && warm.ph !== parked) { warm.destroy(); warm = null; }
  if (ph) {
    if (warm && warm.ph === ph) { const w = warm; warm = null; w.show(); }
    else mount(ph);   // no-op if this host already has its layer
  }
  if (parked && !warm) warm = mount(parked, true);
  // the text page may be laid out again (resize): keep the current sentence
  if (textHtml !== null) document.querySelectorAll('[data-scratch-text]').forEach(el => {
    if (!el.closest('.obj-prerender') && el.innerHTML !== textHtml) el.innerHTML = textHtml;
  });
  if (titleText !== null) titleEls().forEach(el => { if (el.textContent !== titleText) el.textContent = titleText; });
}).observe(document.documentElement, { childList: true, subtree: true });

document.head.insertAdjacentHTML('beforeend', `<style>
.sc-live{position:absolute;inset:0;z-index:60;pointer-events:auto;touch-action:none;outline:none;cursor:crosshair;-webkit-user-select:none;user-select:none}
.sc-live svg{width:100%;height:100%;display:block;overflow:visible;border-radius:14px}
.sc-live .sc-over{position:absolute;inset:0;pointer-events:none;will-change:transform}
.sc-hint{animation:sc-pulse 1.4s ease-in-out infinite;transform-box:fill-box;transform-origin:center}
@keyframes sc-pulse{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.75;transform:scale(1.12)}}
.sc-finger{animation:sc-rub 1.1s ease-in-out infinite}
@keyframes sc-rub{0%,100%{transform:translate(-22px,4px)}50%{transform:translate(22px,-4px)}}
.sc-live.is-done{cursor:pointer}
.sc-live.is-done .sc-under{animation:sc-hop .7s cubic-bezier(.3,1.5,.5,1) .6s 1;transform-box:fill-box;transform-origin:50% 100%}
@keyframes sc-hop{0%{transform:scale(1)}40%{transform:scale(1.04) translateY(-8px)}100%{transform:scale(1)}}
@media (prefers-reduced-motion:reduce){.sc-hint,.sc-finger{animation:none}.sc-live.is-done .sc-under{animation:none}}
</style>`);

// transparent placeholder (the engine sizes the picture from its viewBox; every pair is about 668 x 756)
window.buildScratch = key =>
  `<svg data-scratch="${key}" viewBox="0 0 668 756" data-fit="0 0 668 756" xmlns="http://www.w3.org/2000/svg"><rect width="668" height="756" fill="none"/></svg>`;
})();
