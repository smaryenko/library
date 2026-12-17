// THE LITTLE DETECTIVE: the hidden-object table and the magnifying glass.
//  - A normal object page: the table is the picture on one page (3:2), the
//    text and task on the other. One wooden table, a base layer of flat
//    things, then ~135 objects (assets/js/objects.js) packed so they overlap;
//    flat things (paper, cloth) tend to lie underneath.
//  - Every load lays the table out again: which objects (decoys), where,
//    turned how far, how big and in what stacking order. The clue is always
//    partly under other things, but at least half of it shows.
//  - The glass is always on the table. Drag (on the glass or anywhere on the
//    table) moves it on a spring; once it has stopped, a tap INSIDE the glass
//    picks the thing under that point (seen through the zoom). A tap outside
//    the glass glides it there. Keyboard: Tab to the table, arrows move the
//    glass (Shift = bigger steps), Enter / Space look through it.
//  - Only the clue solves the page (minigame.js kind 'find': MINIGAME.solve
//    / miss); a wrong pick wobbles the glass; after 3 misses the kit's hint
//    shows and the clue glows.
// Page: build: () => window.buildDetective('<set>', '<page id>') returns a
// transparent placeholder; the live table is mounted over it in the picture's
// host (outside the engine's tilting layers, so it stays flat and still).
// window.buildDetectiveScene('intro' | 'ending') draws the story's first and
// last pages (a Sherlock Holmes night in London; the party): no table, no
// glass, no puzzle, a tap animation. Everything has a sepia print mixed in.
(function () {
'use strict';
const DK = window.DRAWKIT;
const { f, stops, ell, rect, circ, dynDefs, defs, paint, brighten, pickHue, ITEMS, SETS } = window.DETECTIVE;

// ---- tune by eye -------------------------------------------------------------
const W = 1200, H = 800;                 // scene (viewBox) size: one page, 3:2 like the train photos
const COLS = 17, ROWS = 10, JITTER = 0.5; // the jittered grid the objects are spread on (cells < objects: they overlap)
const OBJ_SCALE = 1.4;                   // all objects drawn this much bigger (packs the table)
const SIZE_VAR = 0.15;                   // object size +- 15 %
const OBJECTS = 170;                     // total in the pile, clue included
// a first layer of flat things (set.base: cloths, cards, sacks, maps) laid
// edge to edge so no bare table shows between the rest
const BASE_COLS = 7, BASE_ROWS = 5, BASE_SCALE = 1.9;
const FLAT_LOW = 0.9;                    // flat things (paper, cloth) tend to lie under the rest
const CLUE_SIZE = 0.64;                  // default clue scale (set.clueSize): 0.5 was lost, 0.78 too obvious for the ticket
const CLUE_SHRINK = 0.06;                // the clue gets this much smaller by the last place (harder)
const COVER_REACH = 1.15;                // occluders count this much bigger than their footprint when measuring cover
const MIN_COVER = 0.4, MAX_COVER = 0.5;  // tucked in as far as allowed: just over half of the clue shows
const CLUE_MIN_ABOVE = 2;                // ...and at least this many things lie on top of it
const EDGE = 0.05;                       // the clue keeps this far from the table edge (fraction)
// phones: the table is small on screen, so the glass is bigger and zooms more
const SMALL = matchMedia('(max-width: 760px), (max-height: 500px)').matches;
const LENS_R = SMALL ? 250 : 170;        // glass radius (scene units)
const ZOOM = SMALL ? 2.2 : 1.6;          // magnification inside the glass (lower = the photos stay crisper)
const SHARPEN = 0.6;                     // sharpen filter strength inside the glass (0 = off)
const LENS_CONTRAST = 1.08;              // ...and a little more contrast there
function sharpKernel(k) { return `0 ${-k} 0 ${-k} ${1 + 4 * k} ${-k} 0 ${-k} 0`; }
const SPRING_K = 260, SPRING_C = 26;     // lens follow spring (stiffness, damping)
const WOBBLE_K = 420, WOBBLE_C = 9, WOBBLE_KICK = 6;   // wrong pick: the glass shakes (rad/s kick)
const STOP_SPEED = 30, STOP_MS = 150;    // "stopped" = slower than this for this long
const TAP_PX = 10, TAP_MS = 300;         // a tap: moved less, released sooner than this
const KEY_STEP = 40;                     // arrow-key step (x3 with Shift)
const SHADOW = [7, 10];                  // contact shadow offset at height 1 (light from top left)
const HIT_PAD = 8;                       // tolerance round the clue when picking
const RING = 'rgb(224,38,31)';           // the hint and found circle round the clue (red; rgb() so sepia leaves it red)
const FOUND_RING = 'rgb(46,235,72)';      // found: a bright green circle that stays (white halo under it)
const BLINKS_AFTER = 3;                  // every 3rd wrong pick the hint circle blinks (3 times, then goes)
const SEPIA = 0.55;                      // retro look on the tables: share of a sepia print mixed in
const SEPIA_POSTER = 0.6;                // ...and on the first / last page
const ORDER = Object.keys(SETS);         // the places in book order (difficulty grows along it)

const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const SEED = Math.floor(Math.random() * 1e9);   // a new table on every load
const DAMP = REDUCED ? 2 * Math.sqrt(SPRING_K) : SPRING_C;

// ---- the table --------------------------------------------------------------------
function table(u, R) {
  const N = 6, ph = H / N, tones = ['#a8743f', '#9b6836', '#b27d47', '#a26e3b', '#ad7742', '#97652f'];
  let s = `<rect width="${W}" height="${H}" fill="#7a4e26"/>`;
  for (let i = 0; i < N; i++) {
    const y0 = i * ph, tone = tones[(i + Math.floor(R() * 6)) % 6];
    s += `<linearGradient id="${u}-pl${i}" x1="0" y1="0" x2="0" y2="1">${stops([[0, tone], [0.5, '#c08a52', 0.9], [1, tone]])}</linearGradient>`;
    s += rect(0, y0, W, ph, 0, `url(#${u}-pl${i})`);
    const seed = Math.floor(R() * 1000);
    for (let k = 0; k < 9; k++) {
      const base = y0 + 8 + (k + 0.5) * (ph - 16) / 9, pts = [];
      for (let x = -20; x <= W + 20; x += 30) pts.push([x, base + (DK.fbm(x / 260, k * 1.7 + i * 5, 0, seed, 3) - 0.5) * 26]);
      s += `<path d="M${pts.map(p => f(p[0]) + ' ' + f(p[1])).join('L')}" stroke="rgba(70,36,12,${f(0.12 + R() * 0.16)})" stroke-width="${f(0.8 + R() * 1.8)}" fill="none"/>`;
    }
    if (R() < 0.7) {                       // a knot
      const kx = 80 + R() * (W - 160), ky = y0 + ph * (0.3 + R() * 0.4);
      for (let r = 4; r < 22; r += 4) s += ell(kx, ky, r * 1.8, r * 0.7, 'none', `stroke="rgba(70,36,12,${f(0.35 - r * 0.012)})" stroke-width="1.4"`);
      s += ell(kx, ky, 5, 2.5, '#5a3414');
    }
    const jx = 150 + R() * (W - 300);     // butt joint
    s += `<path d="M${f(jx)} ${f(y0)}V${f(y0 + ph)}" stroke="rgba(40,20,6,.5)" stroke-width="2.5"/>`;
    if (i) s += `<path d="M0 ${f(y0)}H${W}" stroke="rgba(40,20,6,.6)" stroke-width="3.5"/><path d="M0 ${f(y0 + 2.5)}H${W}" stroke="rgba(255,226,180,.16)" stroke-width="1.5"/>`;
  }
  return s + `<rect width="${W}" height="${H}" fill="url(#${u}-vig)"/>`;
}

// ---- layout -------------------------------------------------------------------------
function shuffle(a, R) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function inEllipse(px, py, o, k = 0.92) {
  const it = ITEMS[o.kind], a = -o.rot * Math.PI / 180;
  const dx = px - o.x, dy = py - o.y, lx = (dx * Math.cos(a) - dy * Math.sin(a)) / o.s, ly = (dx * Math.sin(a) + dy * Math.cos(a)) / o.s;
  return (lx * lx) / (it.r[0] * it.r[0] * k * k) + (ly * ly) / (it.r[1] * it.r[1] * k * k) <= 1;
}
// world -> the object's own units (for the clue hit test)
function toLocal(px, py, o) {
  const a = -o.rot * Math.PI / 180, dx = px - o.x, dy = py - o.y;
  return [(dx * Math.cos(a) - dy * Math.sin(a)) / o.s, (dx * Math.sin(a) + dy * Math.cos(a)) / o.s];
}
// share of the clue (or of part of it: x0..x1 in -1..1 of its length) that
// lies under the things in `above`
function coverOf(clue, above, x0 = -1, x1 = 1) {
  const it = ITEMS[clue.kind];
  let hit = 0, n = 0;
  for (let i = 0; i < 10; i++) for (let j = 0; j < 5; j++) {
    const lx = (x0 + (x1 - x0) * (i + 0.5) / 10) * it.r[0], ly = (-1 + (j + 0.5) / 2.5) * it.r[1];
    const a = clue.rot * Math.PI / 180, x = clue.x + (lx * Math.cos(a) - ly * Math.sin(a)) * clue.s, y = clue.y + (lx * Math.sin(a) + ly * Math.cos(a)) * clue.s;
    n++;
    // generous: drawings (handles, spills, shadows) reach past their footprint
    if (above.some(o => inEllipse(x, y, o, COVER_REACH))) hit++;
  }
  return hit / n;
}
function scatter(set, R) {
  const S = SETS[set], cw = W / COLS, ch = H / ROWS;
  const cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) cells.push([(c + 0.5) * cw, (r + 0.5) * ch]);
  shuffle(cells, R);
  const n = Math.min(OBJECTS - 1, cells.length);
  const pool = [];
  while (pool.length < n - S.lookalikes.length) pool.push(...shuffle(S.items.concat(S.extras || []), R));
  const kinds = shuffle(pool.slice(0, n - S.lookalikes.length).concat(S.lookalikes), R);
  const objs = kinds.map((kind, i) => {
    const it = ITEMS[kind], [cx, cy] = cells[i % cells.length];
    const s = OBJ_SCALE * (1 + (R() * 2 - 1) * SIZE_VAR);
    return { kind, s, rot: (R() * 2 - 1) * it.turn, x: cx + (R() * 2 - 1) * JITTER * cw, y: cy + (R() * 2 - 1) * JITTER * ch,
      z: R() + (it.h < 0.35 ? -FLAT_LOW : 0) };
  });
  // stacking: random, flat things lower down
  objs.sort((a, b) => a.z - b.z);
  // the base layer goes under everything
  const base = [], bw = W / BASE_COLS, bh = H / BASE_ROWS;
  for (let r = 0; r < BASE_ROWS; r++) for (let c = 0; c < BASE_COLS; c++) {
    const kind = S.base[Math.floor(R() * S.base.length)], it = ITEMS[kind];
    base.push({ kind, s: BASE_SCALE * (1 + (R() * 2 - 1) * SIZE_VAR), rot: (R() * 2 - 1) * it.turn,
      x: (c + 0.5) * bw + (R() * 2 - 1) * 0.3 * bw, y: (r + 0.5) * bh + (R() * 2 - 1) * 0.3 * bh });
  }
  objs.unshift(...shuffle(base, R));
  // look-alikes: same kind as the clue, shown in another photo version
  const look = new Set(S.lookalikes);
  // (no recolouring any more: photo versions give the variety, see spriteArt)
  objs.forEach(o => { if (look.has(o.kind)) o.keep = true; });
  // the clue: anywhere off the edge, at a depth where it is well hidden
  // (MIN_COVER..MAX_COVER under other things) (best try kept as fallback)
  const k = Math.max(0, ORDER.indexOf(set)) / Math.max(1, ORDER.length - 1);
  const it = ITEMS[S.clue], s = (S.clueSize || CLUE_SIZE) * (1 - CLUE_SHRINK * k) * (0.95 + R() * 0.1), reach = Math.max(it.r[0], it.r[1]) * s;
  let best = null;
  for (let tries = 0; tries < 300; tries++) {
    const c = {
      kind: S.clue, s, rot: (R() * 2 - 1) * it.turn, clue: true,
      x: W * EDGE + reach + R() * (W * (1 - 2 * EDGE) - 2 * reach),
      y: H * EDGE + reach + R() * (H * (1 - 2 * EDGE) - 2 * reach)
    };
    // never on top: somewhere in the lower two thirds of the pile
    const z = Math.floor(R() * objs.length * 0.66);
    const above = objs.slice(z).filter(o => coverOf(c, [o]) > 0);   // the things lying on it
    const cov = coverOf(c, above), eng = it.feature ? coverOf(c, above, it.feature[0], it.feature[1]) : 0;
    // how far from the wanted hiding; the hard limits (MAX_COVER, the engine)
    // weigh 10x, so the fallback still keeps them if it can
    const off = Math.max(0, MIN_COVER - cov) + 10 * Math.max(0, cov - MAX_COVER) +
      10 * Math.max(0, eng - (it.featureMax || 1)) + Math.max(0, CLUE_MIN_ABOVE - above.length) * 0.1;
    if (!best || off < best.off) best = { c, z, off };
    if (off === 0) break;
  }
  // hard guarantee: lift the clue through the pile until at least half of
  // it (and nearly all of its feature, e.g. the ticket's engine) shows
  const tooHidden = z => coverOf(best.c, objs.slice(z)) > MAX_COVER ||
    (it.feature && coverOf(best.c, objs.slice(z), it.feature[0], it.feature[1]) > it.featureMax);
  while (best.z < objs.length && tooHidden(best.z)) best.z++;
  objs.splice(best.z, 0, best.c);
  return objs;
}

// ---- drawing a layout -------------------------------------------------------------------
// photo sprites (sprites.js, cut from real-looking product photos): each
// thing is one of its 2-4 photo versions in its natural colours, fitted to
// its ITEMS footprint; each version used goes once into <defs> and is <use>d.
// A kind without sprites falls back to its drawing.
const SPRITES = window.DETECTIVE_SPRITES || {};
const MAX_UP = 1.6;                      // most a sprite pixel is enlarged on the table
const SPRITE_FIT = 1.08;                 // sprite box vs the footprint ellipse's box
function spriteArt(u, o, R, used) {
  const v = SPRITES[o.kind];
  if (!v || !v.length) return null;
  // the clue is always its sheet's first version: the one that matches the
  // task text (the red ribbon, the yellow tennis ball, the white envelope)
  if (o.clue && o.v == null) o.v = 0;
  let k = o.v != null ? o.v : Math.floor(R() * v.length);
  if (o.v == null && o.avoidV != null && v.length > 1 && k === o.avoidV) k = (k + 1) % v.length;   // a look-alike: not the clue's own version
  o.v = k;
  const sp = v[k], it = ITEMS[o.kind];
  // the sheets are low resolution (~100 px a thing): never blow a photo up
  // more than MAX_UP on the table (its own scale o.s included); it lies smaller instead
  const sc = Math.min(Math.min(2 * it.r[0] / sp.w, 2 * it.r[1] / sp.h) * SPRITE_FIT, MAX_UP / o.s);
  const id = `${u}-sp-${o.kind}-${k}`;
  if (!used.has(id)) used.set(id, `<image id="${id}" width="${sp.w}" height="${sp.h}" href="${sp.src}"/>`);
  const art = `<use href="#${id}" transform="scale(${f(sc * 1000) / 1000}) translate(${f(-sp.w / 2)} ${f(-sp.h / 2)})"/>`;
  return art;
}
function drawObjects(u, objs, R) {
  const used = new Map(), clue = objs.find(o => o.clue);
  if (clue) spriteArt(u, clue, R, used);                          // the clue's version first: look-alikes avoid it
  objs.forEach(o => { if (!o.clue && clue && o.kind === clue.kind) o.avoidV = clue.v; });
  const body = objs.map((o, i) => {
    const it = ITEMS[o.kind], tf = `translate(${f(o.x)} ${f(o.y)}) rotate(${f(o.rot)}) scale(${f(o.s * 100) / 100})`;
    const sh = `<g transform="translate(${f(o.x + SHADOW[0] * it.h * o.s)} ${f(o.y + SHADOW[1] * it.h * o.s)}) rotate(${f(o.rot)}) scale(${f(o.s * 100) / 100})">${ell(0, 0, it.r[0] * 1.06, it.r[1] * 1.08, `url(#${u}-sh)`)}</g>`;
    let art = spriteArt(u, o, R, used);
    if (art == null) art = it.d(u, DK.rng(Math.floor(R() * 1e6) + i));   // no photo: the drawing, as drawn (no recolouring)
    if (!o.clue) return sh + `<g transform="${tf}">${art}</g>`;
    return sh + `<g class="dt-clue" transform="translate(${f(o.x)} ${f(o.y)})">` +
      `<g class="dt-clue-in"><g transform="rotate(${f(o.rot)}) scale(${f(o.s * 100) / 100})">${art}</g></g></g>`;
  }).join('');
  return `<defs>${[...used.values()].join('')}</defs>` + body + clueRings(clue);
}
// the hint / found rings: over the whole pile, so things on top don't hide them
function clueRings(o) {
  if (!o) return '';
  const it = ITEMS[o.kind], ring = Math.max(it.r[0], it.r[1]) * o.s + 16;
  return `<g class="dt-clue dt-clue-rings" transform="translate(${f(o.x)} ${f(o.y)})">` +
    `<circle class="dt-hint-ring" r="${f(ring)}" fill="none" stroke="${RING}" stroke-width="7"/>` +
    `<g class="dt-found-ring"><circle r="${f(ring)}" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.9)" stroke-width="13"/>` +
    `<circle r="${f(ring)}" fill="none" stroke="${FOUND_RING}" stroke-width="8"/></g></g>`;
}
function lensArt(u) {
  const r = LENS_R;
  return `<g class="dt-lens-shadow" opacity=".35"><ellipse cx="14" cy="22" rx="${r + 14}" ry="${r + 10}" fill="url(#${u}-sh)"/>` +
    `<g transform="rotate(45)"><rect x="${r + 20}" y="-20" width="190" height="40" rx="20" fill="url(#${u}-sh)" transform="translate(16 14)"/></g></g>` +
    `<g class="dt-lens-body">` +
    // handle at 45 degrees down-right: brass ferrule, then turned wood
    `<g transform="rotate(45)">` +
      `<rect x="${r + 10}" y="-12" width="30" height="24" rx="4" fill="url(#${u}-rim)"/>` +
      `<rect x="${r + 36}" y="-16" width="24" height="32" rx="5" fill="url(#${u}-rim)"/>` +
      `<rect x="${r + 56}" y="-19" width="150" height="38" rx="19" fill="url(#${u}-handle)"/>` +
      `<path d="M${r + 64} -12H${r + 196}" stroke="rgba(255,220,180,.35)" stroke-width="4" stroke-linecap="round"/>` +
      `<path d="M${r + 100} -19V19M${r + 108} -19V19" stroke="rgba(0,0,0,.35)" stroke-width="2"/>` +
      `<circle cx="${r + 206}" cy="0" r="9" fill="url(#${u}-rim)"/></g>` +
    // brass rim with a dark inner bevel and glints
    `<circle r="${r + 9}" fill="none" stroke="url(#${u}-rim)" stroke-width="20"/>` +
    `<circle r="${r + 0.5}" fill="none" stroke="rgba(40,24,4,.75)" stroke-width="2.5"/>` +
    `<circle r="${r + 18.5}" fill="none" stroke="rgba(40,24,4,.55)" stroke-width="1.5"/>` +
    `<path d="M${f(-r * 0.86)} ${f(-r * 0.62)}A${r + 9} ${r + 9} 0 0 1 ${f(-r * 0.3)} ${f(-r * 1.0)}" stroke="#fff7d6" stroke-width="4" fill="none" stroke-linecap="round" opacity=".85"/>` +
    `<circle class="dt-rim-glow" r="${r + 24}" fill="none" stroke="#9ec2ff" stroke-width="5"/>` +
    `<circle class="dt-rim-flash" r="${r + 9}" fill="none" stroke="#e5484d" stroke-width="20" opacity="0"/>` +
    `</g>`;
}

// ---- the live page -------------------------------------------------------------------------
let uidN = 0;
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h >>> 0; }

function mount(ph) {
  const host = ph.closest('.obj-host');
  if (!host || host.__dt) return;
  host.__dt = true;
  host.style.filter = 'none';             // no drop-shadow filter over a live, moving picture
  const set = ph.getAttribute('data-detective'), pid = ph.getAttribute('data-dt-id') || '';
  const u = 'dt' + (++uidN), R = DK.rng((SEED ^ hashStr(set)) >>> 0);
  if (!SETS[set]) return;
  const objs = scatter(set, R), clue = objs.find(o => o.clue);
  const cx0 = W * 0.5, cy0 = H * 0.42;

  const live = document.createElement('div');
  live.className = 'dt-live';
  live.setAttribute('data-mg-input', '');
  live.tabIndex = 0;
  live.setAttribute('role', 'application');
  live.setAttribute('aria-label', 'A table covered with things, and a magnifying glass. Drag the glass, then tap inside it to pick. Arrow keys move it, Enter looks.');
  // the sepia print stays on the table only: the things keep their photo colours
  const world = sepia(table(u, R), SEPIA) + drawObjects(u, objs, R), glass = lensArt(u);
  live.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">
    <defs>${sepia(defs(u) + dynDefs(u), SEPIA)}<clipPath id="${u}-lc" clipPathUnits="userSpaceOnUse"><circle id="${u}-lcc" r="${LENS_R}" cx="${cx0}" cy="${cy0}"/></clipPath>
      <clipPath id="${u}-tc"><rect width="${W}" height="${H}" rx="14"/></clipPath>
      <filter id="${u}-sharp" filterUnits="userSpaceOnUse" x="${cx0 - LENS_R}" y="${cy0 - LENS_R}" width="${2 * LENS_R}" height="${2 * LENS_R}" color-interpolation-filters="sRGB">
        <feConvolveMatrix order="3" preserveAlpha="true" kernelMatrix="${sharpKernel(SHARPEN)}"/>
        <feComponentTransfer><feFuncR type="linear" slope="${LENS_CONTRAST}" intercept="${f((1 - LENS_CONTRAST) / 2 * 100) / 100}"/><feFuncG type="linear" slope="${LENS_CONTRAST}" intercept="${f((1 - LENS_CONTRAST) / 2 * 100) / 100}"/><feFuncB type="linear" slope="${LENS_CONTRAST}" intercept="${f((1 - LENS_CONTRAST) / 2 * 100) / 100}"/></feComponentTransfer>
      </filter></defs>
    <g clip-path="url(#${u}-tc)">
      <g id="${u}-world">${world}</g>
    </g>
    <g id="${u}-lens" transform="translate(${cx0} ${cy0})">${glass}</g>
  </svg>`;
  // order: world, lens shadow, zoomed view (clipped to the glass), lens body
  const svg = live.querySelector('svg'), lensG = svg.getElementById(`${u}-lens`);
  const NS = 'http://www.w3.org/2000/svg';
  const view = document.createElementNS(NS, 'g');
  view.setAttribute('clip-path', `url(#${u}-lc)`);
  const use = document.createElementNS(NS, 'use');
  use.setAttribute('href', `#${u}-world`);
  use.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', `#${u}-world`);
  // the zoomed photos get a sharpen filter, only over the glass's own box
  // (the region follows the glass, so it costs the lens area, not the table)
  const sharpG = document.createElementNS(NS, 'g');
  sharpG.setAttribute('filter', `url(#${u}-sharp)`);
  sharpG.appendChild(use);
  view.appendChild(sharpG);
  const sharpF = svg.getElementById(`${u}-sharp`);
  const sheen = document.createElementNS(NS, 'circle');
  sheen.setAttribute('r', LENS_R); sheen.setAttribute('fill', `url(#${u}-lensSheen)`);
  view.appendChild(sheen);
  svg.getElementById(`${u}-world`).after(view);
  const shadow = lensG.querySelector('.dt-lens-shadow');
  view.before(shadow);
  shadow.setAttribute('transform', `translate(${cx0} ${cy0})`);
  const clipC = svg.getElementById(`${u}-lcc`);
  // the clue itself and its rings (drawn over the pile): classes go on both
  const clueEl = svg.querySelector('.dt-clue:not(.dt-clue-rings)'), rings = svg.querySelector('.dt-clue-rings');
  const mark = (add, ...cls) => [clueEl, rings].forEach(n => n && n.classList[add ? 'add' : 'remove'](...cls));
  // found: the ticket comes up out of the pile (just under the rings)
  const lift = () => { if (clueEl && rings) { clueEl.previousSibling && rings.before(clueEl.previousSibling); rings.before(clueEl); } };
  // warm (the engine's hidden next-page prerender): the heavy table is built
  // and laid out but stays invisible and inert (no focus, no input, no rAF,
  // no MINIGAME reads); start() runs once the host reaches the visible slot.
  // A dropped warm copy is simply removed with its host (nothing was started).
  const warm = !!ph.closest('.obj-prerender');
  if (warm) { live.style.visibility = 'hidden'; live.setAttribute('aria-hidden', 'true'); live.tabIndex = -1; }
  host.appendChild(live);
  host.__dtStart = () => {
    host.__dtStart = null;
    live.style.visibility = ''; live.removeAttribute('aria-hidden'); live.tabIndex = 0;
    start();
  };
  if (!warm) host.__dtStart();

  function start() {
  // solved before: the clue is shown found at once (lifted, green circle);
  // the layout itself is still new on every load
  if (window.MINIGAME && window.MINIGAME.isSolved && window.MINIGAME.isSolved(pid)) { lift(); mark(true, 'is-found', 'is-done'); }

  // the red hint circle blinks 3 times, then goes (CSS); restarting the class replays it
  let misses = 0;
  function blink(cls) {
    mark(false, cls);
    if (rings) void rings.getBoundingClientRect();
    mark(true, cls);
  }

  // springs
  const sx = { x: cx0, v: 0, t: cx0 }, sy = { x: cy0, v: 0, t: cy0 }, sw = { x: 0, v: 0, t: 0 };
  let still = 0, stopped = true, raf = 0, last = 0, flash = 0;
  const clampT = () => { sx.t = DK.clamp(sx.t, 0, W); sy.t = DK.clamp(sy.t, 0, H); };
  function stepS(s, k, c, dt) { const a = -k * (s.x - s.t) - c * s.v; s.v += a * dt; s.x += s.v * dt; }
  function draw() {
    const x = sx.x, y = sy.x, w = sw.x * 57.3;
    lensG.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(w)})`);
    shadow.setAttribute('transform', `translate(${f(x)} ${f(y)}) rotate(${f(w)})`);
    sheen.setAttribute('cx', f(x)); sheen.setAttribute('cy', f(y));
    clipC.setAttribute('cx', f(x)); clipC.setAttribute('cy', f(y));
    sharpF.setAttribute('x', f(x - LENS_R)); sharpF.setAttribute('y', f(y - LENS_R));
    use.setAttribute('transform', `translate(${f(x)} ${f(y)}) scale(${ZOOM}) translate(${f(-x)} ${f(-y)})`);
  }
  function frame(now) {
    raf = 0;
    // gone, or parked by the engine as the page just left: no frames
    if (!live.isConnected || live.closest('.obj-prerender')) return;
    const dt = Math.min((now - last) / 1000, 1 / 30); last = now;
    for (let k = 0; k < 4; k++) {
      stepS(sx, SPRING_K, DAMP, dt / 4); stepS(sy, SPRING_K, DAMP, dt / 4);
      stepS(sw, WOBBLE_K, WOBBLE_C, dt / 4);
    }
    const speed = Math.hypot(sx.v, sy.v), near = Math.hypot(sx.x - sx.t, sy.x - sy.t) < 2;
    if (speed < STOP_SPEED && near) still += dt * 1000; else still = 0;
    stopped = still >= STOP_MS;
    if (flash > 0) { flash = Math.max(0, flash - dt); live.querySelector('.dt-rim-flash').setAttribute('opacity', f(flash / 0.5 * 0.7 * 100) / 100); }
    draw();
    const resting = stopped && Math.abs(sw.x) < 0.002 && Math.abs(sw.v) < 0.01 && flash <= 0;
    if (resting) { sx.x = sx.t; sy.x = sy.t; sx.v = sy.v = 0; sw.x = sw.v = 0; draw(); return; }
    raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf) { last = performance.now(); still = 0; raf = requestAnimationFrame(frame); } }

  function svgPoint(e) {
    const m = svg.getScreenCTM();
    if (!m) return [0, 0];
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return [p.x, p.y];
  }
  function pick(px, py) {
    if (!clueEl || clueEl.classList.contains('is-found')) return;
    // the point seen through the glass
    const qx = sx.x + (px - sx.x) / ZOOM, qy = sy.x + (py - sy.x) / ZOOM;
    const it = ITEMS[clue.kind], [lx, ly] = toLocal(qx, qy, clue), pad = HIT_PAD / clue.s;
    if (Math.abs(lx) <= it.r[0] + pad && Math.abs(ly) <= it.r[1] + pad) {
      lift();
      mark(false, 'is-hinted');
      mark(true, 'is-found');
      sx.t = clue.x; sy.t = clue.y; clampT(); wake();
      if (window.MINIGAME) window.MINIGAME.solve(pid);
      return;
    }
    if (REDUCED) flash = 0.5; else { sw.v += (Math.random() < 0.5 ? -1 : 1) * WOBBLE_KICK; sx.v += 160; flash = 0.35; }
    wake();
    if (++misses % BLINKS_AFTER === 0) blink('is-hinted');
    if (window.MINIGAME) window.MINIGAME.miss(pid);
  }

  // ---- pointer ----
  let down = null;
  const stop = e => e.stopPropagation();          // the engine (bubble listeners) never sees the table
  live.addEventListener('pointerdown', e => {
    stop(e);
    if (e.button > 0) return;
    const [px, py] = svgPoint(e);
    down = { id: e.pointerId, cx: e.clientX, cy: e.clientY, t: performance.now(), p: [px, py], lens: [sx.t, sy.t], drag: false,
      inGlass: Math.hypot(px - sx.x, py - sy.x) <= LENS_R + 4 };
    try { live.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
  });
  live.addEventListener('pointermove', e => {
    if (!down || e.pointerId !== down.id) return;
    stop(e);
    if (!down.drag && Math.hypot(e.clientX - down.cx, e.clientY - down.cy) < TAP_PX) return;
    if (!down.drag) { down.drag = true; live.classList.add('is-dragging'); }
    const [px, py] = svgPoint(e);
    sx.t = down.lens[0] + (px - down.p[0]); sy.t = down.lens[1] + (py - down.p[1]);
    clampT(); wake();
  });
  const end = e => {
    if (!down || e.pointerId !== down.id) return;
    stop(e);
    const d = down; down = null;
    live.classList.remove('is-dragging');
    if (e.type !== 'pointerup' || d.drag || performance.now() - d.t > TAP_MS) return;
    if (d.inGlass) {
      if (stopped) pick(d.p[0], d.p[1]);
      else { sx.t = sx.x; sy.t = sy.x; wake(); }    // still gliding: the tap just stops it
    } else { sx.t = d.p[0]; sy.t = d.p[1]; clampT(); wake(); }
  };
  live.addEventListener('pointerup', end);
  live.addEventListener('pointercancel', end);
  ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => live.addEventListener(t, stop));

  // ---- keys ----
  live.addEventListener('keydown', e => {
    const step = KEY_STEP * (e.shiftKey ? 3 : 1);
    const mv = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (mv) { e.preventDefault(); stop(e); sx.t += mv[0] * step; sy.t += mv[1] * step; clampT(); wake(); return; }
    if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar') {
      e.preventDefault(); stop(e);
      if (!e.repeat) { sx.x = sx.t; sy.x = sy.t; pick(sx.t, sy.t); }
    }
  });

  draw();
  }   // start()
}

// shown placeholders mount live (or start their warm copy); parked ones in the
// engine's hidden .obj-prerender box are built warm. Each mount gets its own
// uid (dt<n>), so a warm and a shown table never share ids.
new MutationObserver(() => {
  document.querySelectorAll('.obj-host .layer > svg[data-detective]').forEach(ph => {
    const host = ph.closest('.obj-host');
    if (!host) return;
    if (!host.__dt) mount(ph);
    else if (host.__dtStart && !ph.closest('.obj-prerender')) host.__dtStart();
  });
}).observe(document.documentElement, { childList: true, subtree: true });

document.head.insertAdjacentHTML('beforeend', `<style>
.dt-live{position:absolute;inset:0;z-index:60;pointer-events:auto;touch-action:none;outline:none;cursor:grab;-webkit-user-select:none;user-select:none}
.dt-live.is-dragging{cursor:grabbing}
.dt-live svg{width:100%;height:100%;display:block;overflow:visible}
.dt-clue-in{transform-box:fill-box;transform-origin:center}
.dt-clue.is-found .dt-clue-in{animation:dt-lift .7s cubic-bezier(.2,1.4,.4,1) forwards}
.dt-clue.is-done .dt-clue-in{animation:none;transform:scale(1.15)}
@keyframes dt-lift{0%{transform:scale(1)}60%{transform:scale(1.28)}100%{transform:scale(1.15)}}
.dt-hint-ring,.dt-found-ring{opacity:0}
.dt-clue.is-hinted .dt-hint-ring{animation:dt-blink .6s ease-in-out 3 both}
.dt-clue.is-found .dt-found-ring{opacity:1;transition:opacity .4s}
@keyframes dt-blink{0%,100%{opacity:0}50%{opacity:.95}}
.dt-rim-glow{opacity:0;transition:opacity .2s}
.dt-live:focus-visible .dt-rim-glow{opacity:.9}
@media (prefers-reduced-motion:reduce){.dt-clue.is-found .dt-clue-in{animation:none;transform:scale(1.15)}}
</style>`);

// ---- retro: a sepia print mixed into every colour --------------------------------------
// (applied to the drawing strings, so the live table costs nothing extra
// per frame; rgb() / rgba() colours are left alone: the red clue circle)
function sepia(svg, k) {
  return svg.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z_-])/g, (m, h) => {
    if (h.length === 3) h = h.split('').map(c => c + c).join('');
    const n = parseInt(h, 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    const sr = 0.393 * r + 0.769 * g + 0.189 * b, sg = 0.349 * r + 0.686 * g + 0.168 * b, sb = 0.272 * r + 0.534 * g + 0.131 * b;
    const mix = (a, s) => Math.round(Math.min(255, a * (1 - k) + s * k));
    return '#' + ((1 << 24) | (mix(r, sr) << 16) | (mix(g, sg) << 8) | mix(b, sb)).toString(16).slice(1);
  });
}

// ---- the first and the last page: story pictures (no table, no glass) ---------------
// intro: a Sherlock Holmes night in old London, drawn like a sepia engraving:
// moon, Big Ben and the rooftops in the fog, the bakery with its EMPTY cake
// stand in the lit window, footprints leading away over the cobbles, and the
// detective (deerstalker, cape, pipe) under a gas lamp; the pipe smoke curls
// into a question mark. ending: a sunburst, confetti, the birthday cake, and
// the detective's hat and pipe put down beside it (case closed).
// Every piece is a data-part (the engine's parallax layers); a tap plays the
// page's own keyframes (svg.is-playing, as assets/js/anim.js does).
function bez(p, t) { const v = 1 - t; return [0, 1].map(k => v * v * v * p[0][k] + 3 * v * v * t * p[1][k] + 3 * v * t * t * p[2][k] + t * t * t * p[3][k]); }
// footprints along a curve: small soles, left and right in turn
function footprints(p, n, col, op) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = (i + 0.5) / n, a = bez(p, t), b = bez(p, Math.min(1, t + 0.01));
    const ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 57.3, side = i % 2 ? 9 : -9, sc = 0.7 + 0.5 * (a[1] - 640) / 160;
    s += `<g transform="translate(${f(a[0])} ${f(a[1])}) rotate(${f(ang)}) scale(${f(sc * 100) / 100}) translate(0 ${side})" opacity="${op}">${ell(5, 0, 11, 6, col)}${ell(-11, 0, 5.5, 5, col)}</g>`;
  }
  return s;
}
const part = (name, body) => `<g data-part="${name}">${body}</g>`;
// tap animations: [part, keyframes, timing, origin?]
function playStyle(u, tracks) {
  return '<style>' + tracks.map(([p, kf, timing, origin], i) =>
    `@keyframes ${u}-a${i}{${kf}}svg.is-playing [data-part="${p}"]{transform-box:view-box;${origin ? `transform-origin:${origin};` : ''}animation:${u}-a${i} ${timing}}`).join('') + '</style>';
}
const INK = '#2b1a0c', DARK = '#4a3220', MID = '#7d5c3a', FAR = '#a9875c', PAPER = '#f1e2c2', GLOW = '#f6d48a', GOLD = '#c9a45c';

function posterIntro(u) {
  const R = DK.rng(5);
  const defs = `<linearGradient id="${u}-sky" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#b3916a'], [0.55, '#e6d1a8'], [0.8, '#efdfbd']])}</linearGradient>` +
    `<radialGradient id="${u}-halo">${stops([[0, '#fbf2da', 0.9], [0.5, '#f6e8c6', 0.35], [1, '#f6e8c6', 0]])}</radialGradient>` +
    `<radialGradient id="${u}-win" cx="0.5" cy="0.6" r="0.7">${stops([[0, '#fbe3a0'], [0.7, GLOW], [1, '#c98f45']])}</radialGradient>` +
    `<radialGradient id="${u}-lamp">${stops([[0, '#fff0c0', 0.75], [0.35, GLOW, 0.35], [1, GLOW, 0]])}</radialGradient>` +
    `<linearGradient id="${u}-street" x1="0" y1="0" x2="0" y2="1">${stops([[0, '#8a6a44'], [1, '#4a3220']])}</linearGradient>` +
    `<radialGradient id="${u}-vig" cx="0.5" cy="0.45" r="0.75">${stops([[0, INK, 0], [0.7, INK, 0.08], [1, INK, 0.55]])}</radialGradient>`;
  // sky, moon, clouds
  let sky = `<rect width="${W}" height="${H}" fill="url(#${u}-sky)"/>` + circ(300, 230, 190, `url(#${u}-halo)`) + circ(300, 230, 88, '#f8eed4') +
    [[272, 206, 17], [322, 248, 11], [296, 268, 8], [330, 205, 6]].map(([x, y, r]) => circ(x, y, r, '#e8d6ac', 'opacity=".7"')).join('');
  for (let i = 0; i < 26; i++) sky += circ(R() * W, R() * 300, 0.8 + R() * 1.6, '#fbf3dc', `opacity="${f(0.3 + R() * 0.5)}"`);
  const clouds = [[170, 262, 210, 13], [430, 214, 170, 9], [780, 150, 240, 12], [1050, 232, 190, 10], [600, 300, 260, 8]]
    .map(([x, y, rx, ry]) => ell(x, y, rx, ry, '#ecdab2', 'opacity=".8"') + ell(x + 20, y - ry * 0.6, rx * 0.6, ry * 0.6, '#f3e5c4', 'opacity=".6"')).join('');
  // far city: rooftops and the dome of St Paul's
  let far = '';
  for (let x = -10; x < W; ) {
    const w = 50 + R() * 80, top = 470 + R() * 60;
    far += rect(x, top, w + 2, 620 - top, 0, FAR);
    if (R() < 0.5) far += `<path d="M${f(x)} ${f(top)}L${f(x + w / 2)} ${f(top - 26 - R() * 20)}L${f(x + w)} ${f(top)}Z" fill="${FAR}"/>`;
    if (R() < 0.7) far += rect(x + w * 0.7, top - 22, 9, 24, 0, FAR);
    x += w;
  }
  far += `<path d="M830 470A70 62 0 0 1 970 470Z" fill="${FAR}"/>` + rect(842, 470, 116, 30, 0, FAR) + rect(890, 380, 20, 30, 2, FAR) + `<path d="M900 345L908 382H892Z" fill="${FAR}"/>` + circ(900, 343, 4, FAR);
  // Big Ben
  const bb = rect(566, 200, 68, 420, 0, DARK) + rect(556, 206, 88, 88, 3, DARK) + circ(600, 250, 33, '#f4dfa8', `stroke="${INK}" stroke-width="3"`) +
    circ(600, 250, 26, 'none', `stroke="${INK}" stroke-width="1" opacity=".5"`) + `<path d="M600 250V229M600 250L615 258" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>` +
    `<path d="M552 206L600 118L648 206Z" fill="${DARK}"/>` + `<path d="M596 120L600 70L604 120Z" fill="${DARK}"/>` +
    [552, 640].map(x => `<path d="M${x - 6} 206L${x} 172L${x + 6} 206Z" fill="${DARK}"/>`).join('') +
    [0, 1, 2].map(i => rect(574 + i * 19, 312, 12, 30, 6, '#6b4a2c')).join('') + [0, 1, 2, 3, 4, 5].map(i => rect(578, 370 + i * 40, 44, 2, 0, '#6b4a2c')).join('');
  // near rooftops with chimney pots and lit windows
  let near = '';
  for (let x = 400; x < W + 20; ) {
    const w = 70 + R() * 70, top = 520 + R() * 50;
    near += rect(x, top, w + 2, 660 - top, 0, DARK);
    if (R() < 0.6) near += `<path d="M${f(x - 4)} ${f(top)}L${f(x + w / 2)} ${f(top - 30)}L${f(x + w + 4)} ${f(top)}Z" fill="${DARK}"/>`;
    const cx = x + 10 + R() * (w - 30);
    near += rect(cx, top - 40, 20, 42, 0, DARK) + rect(cx - 3, top - 44, 26, 6, 1, DARK) + rect(cx + 3, top - 54, 5, 10, 1, DARK) + rect(cx + 12, top - 52, 5, 8, 1, DARK);
    for (let k = 0; k < 2; k++) if (R() < 0.55) near += rect(x + 12 + R() * (w - 30), top + 18 + R() * 40, 12, 16, 1, GLOW, `opacity="${f(0.6 + R() * 0.4)}"`);
    x += w;
  }
  const fog = [[300, 560, 340, 22, 0.5], [820, 585, 380, 26, 0.45], [520, 625, 420, 20, 0.4], [1050, 615, 260, 18, 0.5], [120, 630, 260, 16, 0.35]]
    .map(([x, y, rx, ry, o]) => ell(x, y, rx, ry, PAPER, `opacity="${o}"`)).join('');
  // the bakery, its window lit, the cake stand inside EMPTY
  let shop = rect(16, 300, 390, 360, 0, '#5a3c22') + rect(10, 296, 402, 24, 2, DARK) + rect(60, 332, 300, 52, 4, INK, `stroke="${GOLD}" stroke-width="3"`) +
    // the sign: a two-tier cake in gold
    rect(190, 362, 40, 14, 3, GOLD) + rect(198, 350, 24, 13, 3, GOLD) + rect(208, 340, 4, 10, 1, GOLD) + ell(210, 337, 3, 4, GLOW) +
    [86, 334].map(x => circ(x, 358, 5, GOLD)).join('');
  shop += `<path d="M40 396H284L274 424H50Z" fill="${MID}"/>` + [0, 1, 2, 3, 4, 5].map(i => `<path d="M${50 + i * 38} 398L${66 + i * 38} 398L${62 + i * 38} 424L${48 + i * 38} 424Z" fill="${PAPER}" opacity=".85"/>`).join('');
  shop += rect(52, 428, 218, 184, 2, `url(#${u}-win)`) + `<path d="M124 428V612M198 428V612M52 520H270" stroke="${INK}" stroke-width="5"/>` + rect(52, 428, 218, 184, 2, 'none', `stroke="${INK}" stroke-width="8"`) +
    ell(161, 566, 54, 7, INK) + rect(155, 566, 12, 30, 2, INK) + ell(161, 598, 28, 5, INK) + [[130, 560], [150, 561], [183, 560], [196, 562]].map(([x, y]) => circ(x, y, 2.2, INK)).join('') +
    rect(40, 612, 242, 12, 2, DARK);
  shop += `<path d="M292 660V470Q336 432 380 470V660Z" fill="#3a2614"/>` + `<path d="M292 660V470Q300 463 306 460V660Z" fill="${GLOW}" opacity=".8"/>` + circ(368, 566, 4, GOLD) + rect(284, 656, 104, 10, 2, MID);
  // the street and its cobbles
  let street = rect(0, 640, W, 160, 0, `url(#${u}-street)`);
  for (let r = 0, y = 652; r < 8; r++) {
    const h = 5 + r * 2.4, w = 20 + r * 7;
    for (let x = (r % 2) * w * 0.5 - w; x < W + w; x += w * 1.05) street += ell(x, y, w * 0.46, h, '#a88660', `opacity=".22" stroke="${INK}" stroke-opacity=".35" stroke-width="1.2"`);
    y += h * 2 + 3;
  }
  const steps = footprints([[340, 690], [520, 790], [760, 640], [1190, 720]], 15, INK, 0.5);
  // the gas lamp and its light
  const lamp = rect(1033, 340, 14, 396, 3, INK) + rect(1020, 714, 40, 24, 3, INK) + rect(1026, 690, 28, 8, 2, INK) + rect(1027, 420, 26, 7, 2, INK) +
    `<path d="M1047 380Q1075 380 1080 352" stroke="${INK}" stroke-width="4" fill="none"/>` +
    `<path d="M1008 300H1072L1062 346H1018Z" fill="${GLOW}" stroke="${INK}" stroke-width="4"/>` + `<path d="M1040 300V346" stroke="${INK}" stroke-width="3"/>` +
    `<path d="M1000 302H1080L1040 268Z" fill="${INK}"/>` + circ(1040, 262, 6, INK) + rect(1018, 346, 44, 8, 2, INK);
  const glow = circ(1040, 322, 170, `url(#${u}-lamp)`) + ell(1010, 742, 190, 32, GLOW, 'opacity=".28"');
  // the detective: a silhouette in deerstalker and Inverness cape, pipe in mouth
  const man = `<path d="M842 640L857 640L855 728L840 728Z M864 640L879 640L883 728L868 728Z" fill="${INK}"/>` + ell(844, 732, 15, 5, INK) + ell(879, 732, 15, 5, INK) +
    `<path d="M828 486Q860 476 892 486L918 652Q860 664 802 652Z" fill="${INK}"/>` +
    `<path d="M818 478Q860 458 902 478L938 576Q860 596 782 576Z" fill="${INK}"/>` + `<path d="M800 560Q860 578 920 560" stroke="${DARK}" stroke-width="2" fill="none"/>` +
    rect(849, 454, 20, 22, 4, INK) + circ(858, 444, 22, INK) + ell(836, 449, 5, 4, INK) +
    `<path d="M832 436Q834 402 860 400Q887 402 886 436Z" fill="${INK}"/>` + `<path d="M834 431L804 440L836 443Z M884 431L910 440L882 444Z" fill="${INK}"/>` +
    ell(854, 399, 6, 3, INK) + ell(866, 399, 6, 3, INK) + `<path d="M836 430Q860 424 884 430" stroke="${DARK}" stroke-width="2" fill="none"/>` +
    `<path d="M838 453Q828 461 820 459" stroke="${INK}" stroke-width="4" fill="none" stroke-linecap="round"/>` + `<path d="M810 445H823L821 462Q816 467 812 462Z" fill="${INK}"/>`;
  // pipe smoke curling into a question mark
  const smoke = `<g stroke="${PAPER}" fill="none" stroke-linecap="round" opacity=".85">` +
    `<path d="M816 442C806 424 828 412 820 394C814 382 826 374 830 368" stroke-width="5"/>` +
    `<path d="M786 254Q786 206 832 206Q878 206 878 250Q878 284 846 296Q832 302 832 330" stroke-width="13"/></g>` + circ(832, 352, 8, PAPER, 'opacity=".85"');
  const frame = `<rect width="${W}" height="${H}" fill="url(#${u}-vig)"/>` + rect(14, 14, W - 28, H - 28, 6, 'none', `stroke="${INK}" stroke-width="3" opacity=".7"`) +
    rect(24, 24, W - 48, H - 48, 4, 'none', `stroke="${INK}" stroke-width="1" opacity=".5"`);
  const style = playStyle(u, [
    ['fog', '0%,100%{transform:none}50%{transform:translateX(-60px)}', '2.2s ease-in-out'],
    ['clouds', '0%,100%{transform:none}50%{transform:translateX(40px)}', '2.2s ease-in-out'],
    ['glow', '0%,30%,60%,100%{opacity:1}15%{opacity:.5}45%{opacity:.7}', '2s linear'],
    ['smoke', '0%,100%{opacity:1;transform:none}50%{opacity:.6;transform:translateY(-18px)}', '2.2s ease-in-out'],
    ['steps', '0%,100%{opacity:1}35%{opacity:.2}', '1.8s ease-in-out'],
    ['man', '0%,100%{transform:none}40%{transform:rotate(-2.5deg)}', '2s ease-in-out', '860px 735px']
  ]);
  return { defs, style, art: part('sky', sky) + part('clouds', clouds) + part('far', far) + part('bigben', bb) + part('near', near) + part('fog', fog) +
    part('street', street) + part('steps', steps) + part('shop', shop) + part('glow', glow) + part('lamp', lamp) + part('man', man) + part('smoke', smoke) + part('frame', frame) };
}
function posterEnding(u) {
  const R = DK.rng(23), cx = 600, cy = 430;
  const defs = `<radialGradient id="${u}-bg" cx="0.5" cy="0.5" r="0.75">${stops([[0, '#ffdb6a'], [1, '#e0802a']])}</radialGradient>` +
    `<radialGradient id="${u}-vig" cx="0.5" cy="0.45" r="0.75">${stops([[0, INK, 0], [0.7, INK, 0.06], [1, INK, 0.45]])}</radialGradient>`;
  let rays = '';
  for (let i = 0; i < 24; i += 2) {
    const a0 = i / 24 * Math.PI * 2, a1 = (i + 1) / 24 * Math.PI * 2, L = 1400;
    rays += `<path d="M${cx} ${cy}L${f(cx + Math.cos(a0) * L)} ${f(cy + Math.sin(a0) * L)}L${f(cx + Math.cos(a1) * L)} ${f(cy + Math.sin(a1) * L)}Z" fill="#ffffff" opacity=".16"/>`;
  }
  const cols = ['#e0261f', '#2f6fd6', '#2fa35a', '#8e44c9', '#ffffff', '#1fb5b0', '#ff7fb0'];
  let confetti = '';
  for (let i = 0; i < 90; i++) {
    const x = R() * W, y = R() * H, col = cols[Math.floor(R() * cols.length)], rot = f(R() * 180), k = R();
    if (Math.abs(x - cx) < 270 && y > 250 && y < 700) continue;
    confetti += k < 0.45 ? rect(x - 9, y - 4, 18, 8, 2, col, `transform="rotate(${rot} ${f(x)} ${f(y)})"`)
      : k < 0.75 ? circ(x, y, 6 + R() * 4, col)
      : `<path d="M${f(x)} ${f(y - 10)}L${f(x + 9)} ${f(y + 7)}L${f(x - 9)} ${f(y + 7)}Z" fill="${col}" transform="rotate(${rot} ${f(x)} ${f(y)})"/>`;
  }
  const trail = footprints([[30, 730], [150, 640], [230, 790], [370, 680]], 9, '#7a3a12', 0.5);
  const drips = (x0, x1, y, col) => {
    let d = `M${x0} ${y - 14}H${x1}V${y}`;
    for (let x = x1; x > x0; x -= 30) d += `Q${x - 7} ${y + 22} ${x - 15} ${y}Q${x - 22} ${y + 10} ${x - 30} ${y}`;
    return `<path d="${d}Z" fill="${col}"/>`;
  };
  let cake = ell(cx, 662, 250, 30, 'rgba(0,0,0,.18)') + ell(cx, 650, 240, 26, '#fff7e8') +
    rect(cx - 180, 480, 360, 170, 26, '#f27aa0') + drips(cx - 180, cx + 180, 500, '#ffffff') +
    rect(cx - 120, 370, 240, 116, 22, '#f9a8c4') + drips(cx - 120, cx + 120, 390, '#ffffff');
  ['#2f6fd6', '#f2c13a', '#2fa35a', '#8e44c9', '#1fb5b0', '#e0261f', '#ffffff'].forEach((c, i) => { cake += circ(cx - 150 + i * 50, 590, 9, c); });
  let flames = '';
  for (let i = 0; i < 5; i++) {
    const x = cx - 80 + i * 40, col = ['#2f6fd6', '#2fa35a', '#e0261f', '#8e44c9', '#1fb5b0'][i];
    cake += rect(x - 7, 312, 14, 64, 4, col) + `<path d="M${x - 7} 330l14 -8M${x - 7} 350l14 -8" stroke="#ffffff" stroke-width="3" opacity=".7"/>`;
    flames += circ(x, 290, 22, '#fff3b0', 'opacity=".35"') + `<path d="M${x} 268Q${x + 12} 290 ${x} 306Q${x - 12} 290 ${x} 268Z" fill="#ffb21f"/>` + ell(x, 295, 4, 7, '#fff3b0');
  }
  // the detective's things, put down: case closed
  const hat = `<g transform="translate(965 640) rotate(-8)">` + ell(0, 18, 70, 12, 'rgba(0,0,0,.2)') +
    `<path d="M-46 10Q-44 -36 0 -38Q44 -36 46 10Z" fill="#6b4a2c"/>` + `<path d="M-44 6L-86 16L-42 18Z M44 6L84 16L40 18Z" fill="#5a3c22"/>` +
    `<path d="M-40 -6Q0 -14 40 -6M-30 -26Q0 -32 30 -26" stroke="#8a6a44" stroke-width="2" fill="none"/>` + ell(-6, -38, 8, 4, '#5a3c22') + ell(8, -38, 8, 4, '#5a3c22') + '</g>' +
    `<g transform="translate(1080 690) rotate(12)"><path d="M-60 0Q-20 -6 0 -2" stroke="#3a2614" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M-2 -18H22L20 8Q10 16 2 8Z" fill="#5a3c22"/>${ell(10, -18, 12, 4, '#2b1a0c')}</g>`;
  const frame = `<rect width="${W}" height="${H}" fill="url(#${u}-vig)"/>` + rect(14, 14, W - 28, H - 28, 6, 'none', `stroke="${INK}" stroke-width="3" opacity=".6"`);
  const style = playStyle(u, [
    ['rays', '0%{transform:none}100%{transform:rotate(15deg)}', '2.2s ease-in-out', `${cx}px ${cy}px`],
    ['confetti', '0%,100%{transform:none}50%{transform:translateY(28px)}', '2.2s ease-in-out'],
    ['flames', '0%,40%,80%,100%{opacity:1;transform:none}20%,60%{opacity:.7;transform:translateY(-4px)}', '1.6s ease-in-out'],
    ['cake', '0%,100%{transform:none}30%{transform:scale(1.04)}', '1.2s ease-out', `${cx}px 660px`],
    ['hat', '0%,100%{transform:none}35%{transform:translateY(-18px) rotate(-4deg)}', '1.4s ease-in-out', '965px 650px']
  ]);
  return { defs, style, art: part('bg', `<rect width="${W}" height="${H}" fill="url(#${u}-bg)"/>`) + part('rays', rays) + part('confetti', confetti) + part('trail', trail) +
    part('cake', cake) + part('flames', flames) + part('hat', hat) + part('frame', frame) };
}
window.buildDetectiveScene = function (name) {
  if (name !== 'intro' && name !== 'ending') return `<svg viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"></svg>`;
  const u = 'dts' + (++uidN);
  const P = name === 'intro' ? posterIntro(u) : posterEnding(u);
  const label = name === 'intro' ? 'Old London at night: Big Ben and rooftops in the fog, a bakery window with an empty cake stand, footprints on the cobbles, and a detective in a deerstalker under a gas lamp, his pipe smoke curling into a question mark.'
    : 'A birthday cake with candles, confetti, and the detective\u2019s hat and pipe put down beside it.';
  return sepia(`<svg viewBox="0 0 ${W} ${H}" data-fit="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${label}">
    <defs>${P.defs}<clipPath id="${u}-tc"><rect width="${W}" height="${H}" rx="14"/></clipPath></defs>${P.style}
    <g clip-path="url(#${u}-tc)">${P.art}</g></svg>`, SEPIA_POSTER);
};

// transparent placeholder: the engine sizes the picture from its viewBox
window.buildDetective = (set = 'bakery', id = '') =>
  `<svg data-detective="${set}" data-dt-id="${id}" viewBox="0 0 ${W} ${H}" data-fit="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><rect width="${W}" height="${H}" fill="none"/></svg>`;
})();
