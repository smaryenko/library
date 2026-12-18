// A DAY AT THE CASTLE: the painted pop-up world (WebGL kind 'castle').
// Each spread is ONE painting cut into card layers by tools/cut-layers.py
// (tools/cut/castle-sN.json -> assets/art/castle-sN.js, window.CASTLE_ART).
// The back and floor pages carry ONE shared neutral background (day, night
// or inside; the cut config's "background"), so nothing is ever filled or
// smudged. The WHOLE painting becomes cards: a 'scenery' card just in front
// of the back page (the painting without its figures and its sky) and the
// figures as die-cut cards with a margin, each standing in front of its own
// hole and sized so it covers it exactly from the resting camera (fit()).
// No pixel is on two cards, so nothing shows twice and there are no gaps;
// the background shows only in the sky and on the floor page.
// No mechanisms: a tap plays a few ambient motions made from the cut pieces
// (and some light: flames, embers, juggling balls, rising lanterns).
// The book opens once and stays open. A page turn is one leaf turning
// about the spine like a normal book page, only 90 degrees round: forward
// the next page comes up from the floor (its cards popping up under it),
// back the page goes down onto the floor (see 'state' below). Hosted by the shared assets/js/webgl-stage.js.
(function () {
'use strict';
const G = window.WEBGL_STAGE, K = window.DRAWKIT;
const THREE = G.THREE, TIER = G.TIER;
const { clamp, lerp, ease, rng } = K;

// ---- tune by eye -------------------------------------------------------------
// #debug in the URL: overrides from localStorage.castleDebug (set by the panel
// at the bottom of this file); without #debug these are ignored.
const DEBUG = /debug/.test(location.hash);
const DBG = DEBUG ? (() => { try { return JSON.parse(localStorage.castleDebug || '{}'); } catch (e) { return {}; } })() : {};
const D = (k, v) => (typeof DBG[k] === 'number' ? DBG[k] : v);
const PW = D('width', 22.5), PD = D('floorLen', 19);   // page width (x) and depth from the spine
const OPEN_A = D('openDeg', 90) * Math.PI / 180;      // back page angle from the floor when open
const OPEN_DELAY = 0.25, OPEN_TIME = 2.2;  // the back page opens to 90 degrees
const TURN_TIME = 1.3;                     // page turn: one leaf turns about the spine (up forward, down back)
const RISE_TIME = 1.4;                     // each card's own stand-up time
const AUTO_PLAY = 0.6;                     // ambient motion once after opening (s), -1 = off
const PLAY_TIME = 5.0;                     // length of one tap's ambient motion
const FLOOR_POWER = 1.5;                   // as "power" in the cut configs (floor un-stretch)
const CARD_A0 = 0.6, CARD_STEP = 0.45;     // card distances from the back page, back to front
const SCENERY_A = 0.03;                    // the scenery card: just in front of the back page (clouds behind it, glows in front)
const RIM_PX = 2.2;                        // white cut edge round every card (texture px)
const TOOTH = 0.22;                        // paper tooth normal strength
const EMISSIVE = 0.5, SUN_I = 1.8, HEMI_I = 0.4;   // painted colours: half self-lit, half lit
const SUN = [-7, 15, 21];
const CAM_FOV = D('fov', 15), CAM_PITCH = D('pitchDeg', 0) * Math.PI / 180;   // low: the back page faces the reader (big), the floor is a strip
const TARGET = [D('aimHeight', 0.72), D('aimDepth', 0.13)];                // the camera looks at this height (x back page) and depth (x floor)
const BACK_H = (ART0 => (ART0 ? ART0.h / ART0.w : 848 / 1264) * PW)((window.CASTLE_ART || {}).s1);   // back page height
const PREV_ZONE = 0.5;                     // a tap on the upper half of the back page turns back; on the floor, forward
const FIT_X = D('fitX', 0.95), FIT_Y = D('fitY', 0.98);           // the open book fills this much of the free view (NDC)
const CLOUD_SPEED = 0.018, CLOUD_OPACITY = 0.38;
const LEAVES = 7, LEAF_FALL = 4.2, LEAF_SIZE = 0.28;
const BALL_SIZE = 0.16, BALL_RATE = 0.9;   // juggling: ball size (units), throws per second
const LANTERNS = 9, LANTERN_RISE = 4.2, LANTERN_SIZE = 0.55;
const FIREFLIES = 26, EMBERS = 14, EMBER_RISE = 1.6;
const BACKDROP_BLUR = 1.5, BACKDROP_DIM = 0.88;   // the full-screen landscape behind the book: softening, darkening
const TABLE = '#d9cfbe', COVER = '#3c4a5e', EDGE = '#efe6d2';
const PLAIN = '#a8a586';   // plain page sides and page block: the muted meadow tone of the backdrop (half self-lit, so it never reads grey)

// Spreads. cards: per layer name (layers not listed get defaults)
//   a      distance from the spine (default: CARD_A0, then CARD_STEP more
//          for each card in painting order). Every card is placed so that,
//          from the resting camera, it lies exactly over the hole it was
//          cut from (scaled and raised by the perspective; see fit()), so
//          the scenery never shows a gap and nothing shows twice
//   (drift is kept small: a card sliding further would uncover its hole)
//   delay  when it starts to stand (s after the book starts opening)
//   motion (during a tap): sway [rad, Hz] in-plane rock about its foot,
//          hop [units, Hz] bounces, bob [units, Hz] smooth up and down,
//          drift [units] slides sideways and back, breathe [amount, Hz]
// fx: clouds (fraction of the page from the top), leaves (card name),
//   glows [[x, y, r, '#rgb', dz]] (painting px; dz = in front of the back
//   page), embers [[x, y, spread px]], balls { card, from: [x, y], to: [x, y],
//   apex px }, lanterns [[x, y]], fireflies true
const SPREADS = [
  { key: 's1', label: 'A pop-up castle on a rocky hill, pine trees and an old oak, and a boy on the path looking up at it.',
    cards: {
      castle: { delay: 0.5 },
      oak:    { delay: 0.9, sway: [0.026, 0.3] },
      pines:  { delay: 1.1 },
      boy:    { scale: 0.9, delay: 1.6, hop: [0.07, 1.6] }
    },
    fx: { clouds: 0.36, leaves: 'oak' } },
  { key: 's2', label: 'The castle gate: a horse and cart full of cabbages, a farmer with his geese, and the boy with a basket by the moat.',
    cards: {
      cart:  { delay: 0.6, drift: 0.12, sway: [0.008, 1.2] },
      geese: { delay: 0.9, sway: [0.03, 2.4], drift: 0.12 },
      boy:   { delay: 1.3, hop: [0.06, 1.4] }
    },
    fx: { glows: [] } },
  { key: 's3', label: 'The market square: stalls of bread, fruit and cheese, a juggler, a minstrel with a lute, the well, a dog and the boy.',
    cards: {
      well:     { delay: 0.5 },
      jester:   { delay: 0.8, hop: [0.09, 1.8] },
      musician: { delay: 1.0, sway: [0.03, 1.6] },
      boy:      { delay: 1.3, hop: [0.05, 1.2] }     // (with the dog: they overlap)
    },
    fx: { balls: { card: 'jester', from: [292, 532], to: [372, 486], apex: 120 } } },
  { key: 's4', label: 'The castle kitchen: a big fire with a roasting spit, the cook rolling pastry for pies, a sleeping cat, and the boy carrying a pie.',
    cards: {
      cook: { delay: 0.5, sway: [0.02, 1.2], drift: 0.08 },
      boy:  { delay: 1.0, hop: [0.06, 1.6] },
      cat:  { delay: 1.3, breathe: [0.03, 0.45] }
    },
    fx: { glows: [[905, 330, 160, '#ffb050', 0.05], [510, 185, 40, '#ffd27a', 0.05], [1222, 185, 40, '#ffd27a', 0.05], [1226, 372, 40, '#ffd27a', 0.05]],
          embers: [[910, 390, 70]] } },
  { key: 's5', label: 'The stables and the smithy: two horses and a knight in armour, the boy stroking the white horse, and the smith at his glowing forge.',
    cards: {
      smith:  { delay: 0.5, bob: [0.035, 2.2] },
      brown:  { delay: 0.8, sway: [0.014, 0.5] },
      knight: { delay: 1.1, sway: [0.01, 0.6] },        // the knight with the white horse behind him
      boy:    { delay: 1.4, hop: [0.05, 1.4] }
    },
    fx: { glows: [[1160, 455, 120, '#ff9a40', 0.05], [1050, 505, 50, '#ff8030', 0.05]], embers: [[1150, 470, 60], [1050, 500, 25]] } },
  { key: 's6', label: 'The tournament: two knights on horseback ride at each other along the barrier, the crowd in the stands, tents and banners, the castle on its hill, and the boy waving his scarf.',
    cards: {
      castle: { delay: 0.4 },
      red:    { delay: 0.8, hop: [0.07, 2.2], drift: -0.12 },
      blue:   { delay: 1.0, hop: [0.07, 2.2], drift: 0.12 },
      boy:    { delay: 1.4, sway: [0.04, 1.5] }
    },
    fx: { clouds: 0.26 } },
  { key: 's7', label: 'The feast in the great hall: a long table of roasts and candles, minstrels playing, a couple dancing, a hound, and the boy dancing too.',
    cards: {
      dancers: { delay: 0.5, sway: [0.06, 1.0], drift: 0.12 },
      band:    { delay: 0.8, hop: [0.035, 2.0] },
      boy:     { delay: 1.1, hop: [0.1, 2.0] },
      dog:     { delay: 1.3, breathe: [0.03, 0.5] }
    },
    fx: { glows: [[1050, 420, 110, '#ffa040', 0.05], [380, 95, 90, '#ffd27a', 0.05], [910, 95, 90, '#ffd27a', 0.05],
                  [490, 180, 60, '#ffd27a', 0.05], [810, 180, 60, '#ffd27a', 0.05], [122, 282, 40, '#ffd27a', 0.05], [1186, 290, 40, '#ffd27a', 0.05]],
          embers: [[1050, 440, 50]] } },
  { key: 's8', label: 'Night: the whole castle lit up gold under the moon, people holding paper lanterns, and the boy letting his lantern rise into the stars.',
    cards: {
      castle: { delay: 0.4 },
      crowd:  { delay: 0.9, sway: [0.01, 0.6] },
      boy:    { delay: 1.3, bob: [0.07, 0.8] }
    },
    fx: { glows: [[1022, 130, 130, '#cfe0ff', 0.05], [545, 378, 34, '#ffc060', 1.1], [866, 374, 34, '#ffc060', 1.1], [926, 384, 30, '#ffc060', 1.1]],
          lanterns: [[780, 500], [205, 478], [380, 510], [1050, 488], [270, 540], [1170, 585], [580, 590], [440, 600], [935, 540]],
          fireflies: true } }
];

const ART = key => (window.CASTLE_ART || {})[key];

// ---- textures -----------------------------------------------------------------
let toothNormal = null;
function tooth() {
  if (toothNormal) return toothNormal;
  const S = 256, h = G.canvas(S, S), x = h.getContext('2d'), img = x.createImageData(S, S), R = rng(9);
  for (let i = 0; i < S * S; i++) {
    const v = 128 + (R() - 0.5) * 60 + (K.vnoise((i % S) / 6, Math.floor(i / S) / 6, S / 6, 3) - 0.5) * 80;
    img.data[i * 4] = img.data[i * 4 + 1] = img.data[i * 4 + 2] = v; img.data[i * 4 + 3] = 255;
  }
  x.putImageData(img, 0, 0);
  toothNormal = G.normalFromHeight(h, 1.2);
  return toothNormal;
}
// decode a data URI, then hand over a texture (made only now: three.js
// allocates fixed-size texture storage on the first upload); rim = white cut edge
function loadTexture(uri, rim, onTex) {
  const img = new Image();
  img.onload = () => {
    const c = G.canvas(img.width, img.height), ctx = c.getContext('2d');
    if (rim > 0) {
      const sil = G.canvas(img.width, img.height), s = sil.getContext('2d');
      s.drawImage(img, 0, 0);
      s.globalCompositeOperation = 'source-in'; s.fillStyle = '#fbf8f0'; s.fillRect(0, 0, c.width, c.height);
      for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; ctx.drawImage(sil, Math.cos(a) * rim, Math.sin(a) * rim); }
    }
    ctx.drawImage(img, 0, 0);
    onTex(G.texture(c, { aniso: 8 }));
  };
  img.onerror = () => onTex(null);    // a broken image must not hold the page shut
  img.src = uri;
}
function paperMaterial(w, h, cut) {
  const m = new THREE.MeshStandardMaterial({
    emissive: new THREE.Color(1, 1, 1), emissiveIntensity: EMISSIVE,
    normalMap: G.texture(tooth(), { srgb: false, repeat: [w / 2, h / 2] }), normalScale: new THREE.Vector2(TOOTH, TOOTH),
    roughness: 0.92, metalness: 0, envMapIntensity: 0, toneMapped: false, side: THREE.DoubleSide
  });
  if (cut) { m.transparent = true; m.alphaTest = 0.04; }
  return m;
}
// the full-screen backdrop: a landscape (the day background, or the night
// one on the night spread; never the inside wall), softened, no table
function loadBackdrop(uri, onTex) {
  const img = new Image();
  img.onload = () => {
    const w = 1024, h = Math.round(w * img.height / img.width), c = G.canvas(w, h), ctx = c.getContext('2d');
    ctx.filter = `blur(${BACKDROP_BLUR}px)`;
    ctx.drawImage(img, -8, -8, w + 16, h + 16);    // (oversized: no dark blur rim)
    ctx.filter = 'none'; ctx.fillStyle = `rgba(0,0,0,${1 - BACKDROP_DIM})`; ctx.fillRect(0, 0, w, h);
    onTex(G.texture(c));
  };
  img.onerror = () => onTex(null);
  img.src = uri;
}
function cloudCanvas() {
  const W = 1024, H = 256, c = G.canvas(W, H), ctx = c.getContext('2d'), R = rng(31);
  for (let i = 0; i < 46; i++) {
    const x = R() * W, y = H * (0.25 + R() * 0.55), rx = 40 + R() * 110, ry = 8 + R() * 18;
    for (const dx of [-W, 0, W]) {
      const g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, rx);
      g.addColorStop(0, 'rgba(255,250,240,0.5)'); g.addColorStop(1, 'rgba(255,250,240,0)');
      ctx.save(); ctx.translate(x + dx, y); ctx.scale(1, ry / rx); ctx.translate(-(x + dx), -y);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + dx, y, rx, 0, Math.PI * 2); ctx.fill(); ctx.restore();
    }
  }
  return c;
}
function leafCanvas(seed) {
  const c = G.canvas(64, 64), ctx = c.getContext('2d'), R = rng(seed);
  const g = ctx.createLinearGradient(10, 10, 54, 54);
  const hue = 70 + R() * 30;
  g.addColorStop(0, `hsl(${hue},45%,${42 + R() * 10}%)`); g.addColorStop(1, `hsl(${hue + 10},50%,22%)`);
  ctx.translate(32, 32); ctx.rotate(-0.6);
  ctx.beginPath(); ctx.moveTo(0, -26);
  for (let i = 0; i <= 8; i++) { const t = i / 8; ctx.lineTo(Math.sin(t * Math.PI) * (11 + (i % 2) * 4), -26 + t * 50); }
  for (let i = 8; i >= 0; i--) { const t = i / 8; ctx.lineTo(-Math.sin(t * Math.PI) * (11 + (i % 2) * 4), -26 + t * 50); }
  ctx.closePath(); ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = 'rgba(30,40,10,0.6)'; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.lineTo(0, 27); ctx.stroke();
  return c;
}
// soft round light (glows, embers, fireflies)
const glowTex = {};
function glow(color) {
  if (glowTex[color]) return glowTex[color];
  const c = G.canvas(128, 128), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, color); g.addColorStop(0.25, color + 'aa'); g.addColorStop(1, color + '00');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 128, 128);
  return (glowTex[color] = G.texture(c));
}
// a painted juggling ball (shaded, not a light)
function ballCanvas(col) {
  const c = G.canvas(64, 64), ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(24, 22, 2, 32, 32, 30);
  g.addColorStop(0, '#fff6dc'); g.addColorStop(0.25, col); g.addColorStop(1, '#2a1a10');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(32, 32, 28, 0, Math.PI * 2); ctx.fill();
  return c;
}
// a paper sky lantern, lit from inside (as painted in the night spread)
function lanternCanvas() {
  const c = G.canvas(128, 160), ctx = c.getContext('2d');
  const halo = ctx.createRadialGradient(64, 86, 4, 64, 86, 64);
  halo.addColorStop(0, 'rgba(255,200,110,0.55)'); halo.addColorStop(1, 'rgba(255,170,80,0)');
  ctx.fillStyle = halo; ctx.fillRect(0, 0, 128, 160);
  ctx.beginPath(); ctx.moveTo(40, 40); ctx.lineTo(88, 40); ctx.quadraticCurveTo(98, 90, 84, 124); ctx.lineTo(44, 124); ctx.quadraticCurveTo(30, 90, 40, 40); ctx.closePath();
  const body = ctx.createLinearGradient(0, 40, 0, 124);
  body.addColorStop(0, '#f6d9a0'); body.addColorStop(0.7, '#ffe9b8'); body.addColorStop(1, '#ffd27a');
  ctx.fillStyle = body; ctx.fill();
  const core = ctx.createRadialGradient(64, 112, 2, 64, 108, 34);
  core.addColorStop(0, 'rgba(255,250,220,0.95)'); core.addColorStop(1, 'rgba(255,230,160,0)');
  ctx.fillStyle = core; ctx.fill();
  ctx.strokeStyle = 'rgba(150,90,40,0.35)'; ctx.lineWidth = 1.5;
  for (const x of [52, 64, 76]) { ctx.beginPath(); ctx.moveTo(x, 42); ctx.lineTo(x + (x - 64) * 0.2, 122); ctx.stroke(); }
  return c;
}
function sprite(tex, additive) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false,
    blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending }));
  s.visible = false;
  return s;
}

// ---- the world -------------------------------------------------------------------
function makeCastle(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(TABLE);       // until the landscape has decoded
  // (fog only on the book's far edges; the background picture is not fogged)
  scene.fog = new THREE.Fog(TABLE, 45, 110);
  const camera = new THREE.PerspectiveCamera(CAM_FOV, 1, 0.5, 300);
  const fitCam = new THREE.PerspectiveCamera(CAM_FOV, 1, 0.5, 300);
  let dirty = true;
  const ready = () => { dirty = true; };

  const sun = new THREE.DirectionalLight(0xfff4e4, SUN_I);
  sun.position.set(...SUN);
  sun.castShadow = TIER > 0;
  sun.shadow.mapSize.set(TIER > 1 ? 2048 : 1024, TIER > 1 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -13, right: 13, top: 14, bottom: -6, near: 2, far: 70 });
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.03; sun.shadow.radius = 5;
  sun.target.position.set(0, 2, 4);
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xf4f2ff, 0x8a7a60, HEMI_I));

  // the landscape: one texture per kind, shown as the screen-filling background
  // (cropped to cover the canvas, see coverBackdrop)
  const bgTex = {}, bgKind = i => { const a = ART(SPREADS[i].key); return a && a.background === 'night' ? 'night' : 'day'; };
  let bgShown = null, viewAspect = 1;
  function coverBackdrop() {
    const tex = scene.background;
    if (!tex || !tex.isTexture || !tex.image) return;
    const ia = tex.image.width / tex.image.height, k = viewAspect / ia;
    if (k > 1) { tex.repeat.set(1, 1 / k); tex.offset.set(0, (1 - 1 / k) / 2); }
    else { tex.repeat.set(k, 1); tex.offset.set((1 - k) / 2, 0); }
    tex.updateMatrix(); dirty = true;
  }
  function showBackdrop(i) {
    const kind = bgKind(i);
    if (bgShown === kind) return;
    const tex = bgTex[kind];
    if (tex === undefined) {
      bgTex[kind] = null;
      const art = SPREADS.map(d => ART(d.key)).find(a => a && (a.background === 'night' ? 'night' : 'day') === kind && a.background !== 'inside');
      if (art) loadBackdrop(art.back, t => { bgTex[kind] = t; if (t) t.matrixAutoUpdate = false; bgShown = null; dirty = true; });
      return;
    }
    if (!tex) return;
    bgShown = kind; scene.background = tex; coverBackdrop();
  }

  // the book: front board + page block, spine, and the back board that turns
  const cloth = new THREE.MeshStandardMaterial({ color: COVER, roughness: 0.85 });
  const edge = new THREE.MeshStandardMaterial({ color: PLAIN, emissive: PLAIN, emissiveIntensity: 0.5, roughness: 0.95 });
  const fb = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.5, 0.12, PD + 0.35), cloth); fb.position.set(0, -0.24, PD / 2);
  const fpb = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.16, PD), edge); fpb.position.set(0, -0.09, PD / 2);
  const spine = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, PW + 0.5, 16).rotateZ(Math.PI / 2), cloth); spine.position.set(0, -0.12, -0.05);
  [fb, fpb, spine].forEach(m => { m.receiveShadow = m.castShadow = true; scene.add(m); });
  const backPivot = new THREE.Group(); backPivot.position.y = 0.05; scene.add(backPivot);
  // (as tall as the painting: a taller page block showed as a grey strip above it)
  // its underside kept 0.06 off the back page's painting (it was 0.005 away:
  // the two fought in the depth buffer and the painting blinked while the
  // book first opened)
  const bpb = new THREE.Mesh(new THREE.BoxGeometry(PW, 0.1, BACK_H), edge); bpb.position.set(0, 0.11, BACK_H / 2);
  const bb = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.5, 0.12, BACK_H + 0.35), cloth); bb.position.set(0, 0.23, BACK_H / 2);
  [bpb, bb].forEach(m => { m.receiveShadow = m.castShadow = true; backPivot.add(m); });

  // shared effect textures
  const cloudTex = G.texture(cloudCanvas(), { repeat: [1, 1] });
  cloudTex.wrapT = THREE.ClampToEdgeWrapping;
  const leafTex = Array.from({ length: LEAVES }, (_, i) => G.texture(leafCanvas(50 + i)));
  const ballTex = ['#c8352a', '#e6b321', '#2f64b8'].map(c => G.texture(ballCanvas(c)));
  let lanternTex = null;

  // ---- one spread: its pages, cards and effects (built on demand) ----
  const built = {};
  function build(i) {
    if (built[i]) return built[i];
    const def = SPREADS[i], art = ART(def.key);
    const sp = { i, def, art, cards: {}, list: [], fx: {}, pending: 0, disposables: [] };
    built[i] = sp;
    sp.root = new THREE.Group(); sp.root.visible = false; scene.add(sp.root);
    // the spread's back page turns on its own hinge (at the spine, like the back board)
    sp.page = new THREE.Group(); sp.page.position.y = backPivot.position.y; sp.page.visible = false; scene.add(sp.page);
    sp.back = new THREE.Group(); sp.page.add(sp.back);
    if (!art) return sp;
    const S = PW / art.w;
    sp.S = S;
    const backH = sp.backH = art.h * S;
    const own = o => { sp.disposables.push(o); return o; };
    const painted = (mesh, uri, rim) => {
      sp.pending++;
      mesh.visible = false;
      loadTexture(uri, rim, tex => {
        if (sp.gone) { if (tex) tex.dispose(); return; }
        sp.pending--;
        if (!tex) return;
        own(tex);
        mesh.material.map = mesh.material.emissiveMap = tex;
        mesh.material.needsUpdate = true;
        if (mesh.customDepthMaterial) { mesh.customDepthMaterial.map = tex; mesh.customDepthMaterial.needsUpdate = true; }
        mesh.visible = true;
        ready();
      });
    };
    const mesh = (geo, mat) => { if (mat.normalMap) own(mat.normalMap); return new THREE.Mesh(own(geo), own(mat)); };

    // floor page: the ground band, un-stretched to a top view
    if (art.floor) {
      const floor = mesh(new THREE.PlaneGeometry(PW, PD).rotateX(-Math.PI / 2).translate(0, 0, PD / 2), paperMaterial(PW, PD, false));
      painted(floor, art.floor, 0);
      floor.position.y = 0.001; floor.receiveShadow = true; sp.root.add(floor); sp.floor = floor;
    }
    // back page (printed face down when the book is closed)
    const back = mesh(new THREE.PlaneGeometry(PW, backH).rotateX(Math.PI / 2).translate(0, 0, backH / 2), paperMaterial(PW, backH, false));
    painted(back, art.back, 0);
    // one-sided, like its underside (both were double-sided 0.003 apart: they
    // fought in the depth buffer and the painting blinked while the book opened)
    back.material.side = THREE.FrontSide;
    back.receiveShadow = true; sp.back.add(back);
    // the other side (seen while the page turns): the floor painting of the
    // spread before, so the turning leaf looks like that floor page lifting
    const under = (i > 0 && ART(SPREADS[i - 1].key) && ART(SPREADS[i - 1].key).floor) || art.floor;
    const paper = mesh(new THREE.PlaneGeometry(PW, backH).rotateX(-Math.PI / 2).translate(0, 0.003, backH / 2),
      under ? paperMaterial(PW, backH, false)
        : new THREE.MeshStandardMaterial({ color: PLAIN, emissive: PLAIN, emissiveIntensity: 0.5, roughness: 0.95, side: THREE.FrontSide }));
    if (under) { paper.material.side = THREE.FrontSide; painted(paper, under, 0); }
    paper.receiveShadow = true; sp.back.add(paper);

    // cards
    let nFig = 0;
    art.layers.forEach((L, k) => {
      const base = L.name === 'scenery' ? { a: SCENERY_A, delay: 0.15 } : { a: CARD_A0 + CARD_STEP * nFig++, delay: 0.5 + k * 0.3 };
      const cfg = Object.assign({ scale: 1 }, base, def.cards[L.name] || {});
      const a = cfg.a;
      const w = L.w * S * cfg.scale, h = L.h * S * cfg.scale;
      const cx = (L.x + L.w / 2 - art.w / 2) * S;
      const lift = (art.h - (L.y + L.h)) * S;      // at the height it was painted at
      const pivot = new THREE.Group(); pivot.position.set(0, 0.004 * (k + 1), a);
      const inner = new THREE.Group(); inner.position.x = cx; pivot.add(inner);
      const m = mesh(new THREE.PlaneGeometry(w, h).rotateX(Math.PI / 2).translate(0, 0, h / 2 + lift), paperMaterial(w, h, true));
      m.customDepthMaterial = own(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, alphaTest: 0.5 }));
      painted(m, L.src, RIM_PX);
      m.castShadow = m.receiveShadow = true;
      inner.add(m); sp.root.add(pivot);
      const c = { L, pivot, inner, cfg, a, w, h, cx, lift, k, scale: cfg.scale };
      sp.cards[L.name] = c; sp.list.push(c);
    });
    // painting px -> card-local (x along the card, z up it) / back-page-local
    const onCard = (c, px, py) => [(px - (c.L.x + c.L.w / 2)) * S * c.scale, (c.L.y + c.L.h - py) * S * c.scale + c.lift];
    const onBack = (px, py) => [(px - art.w / 2) * S, (art.h - py) * S];

    const fx = def.fx || {};
    if (fx.clouds) {
      const mat = own(new THREE.MeshBasicMaterial({ map: cloudTex, transparent: true, opacity: 0, depthWrite: false, toneMapped: false, side: THREE.DoubleSide }));
      const skyH = backH * fx.clouds;
      const m = new THREE.Mesh(own(new THREE.PlaneGeometry(PW, skyH).rotateX(Math.PI / 2).translate(0, -0.02, backH - skyH / 2 - 0.15)), mat);
      m.renderOrder = 1; sp.back.add(m);
      sp.fx.clouds = mat;
    }
    if (fx.leaves && sp.cards[fx.leaves]) {
      sp.fx.leaves = leafTex.map(t => {
        const m = new THREE.Mesh(own(new THREE.PlaneGeometry(LEAF_SIZE, LEAF_SIZE)),
          own(new THREE.MeshBasicMaterial({ map: t, transparent: true, alphaTest: 0.05, side: THREE.DoubleSide, toneMapped: false })));
        m.visible = false; sp.root.add(m); return m;
      });
      sp.fx.leafCard = sp.cards[fx.leaves];
    }
    sp.fx.glows = (fx.glows || []).map(([x, y, r, col, dz], n) => {
      const s = sprite(glow(col), true); own(s.material);
      const [gx, gz] = onBack(x, y);
      s.position.set(gx, -(dz || 0.05), gz);
      s.scale.set(r * 2 * S, r * 2 * S, 1);
      sp.back.add(s);
      return { s, n };
    });
    sp.fx.embers = [];
    (fx.embers || []).forEach(([x, y, spread], n) => {
      for (let e = 0; e < EMBERS; e++) {
        const s = sprite(glow('#ffb060'), true); own(s.material);
        const R = rng(400 + n * 50 + e);
        const [gx, gz] = onBack(x + (R() - 0.5) * spread, y);
        s.scale.set(0.09, 0.09, 1);
        sp.back.add(s);
        sp.fx.embers.push({ s, gx, gz, R: [R(), R(), R()], e });
      }
    });
    if (fx.balls && sp.cards[fx.balls.card]) {
      const c = sp.cards[fx.balls.card];
      const b = fx.balls;
      sp.fx.balls = {
        c, from: onCard(c, ...b.from), to: onCard(c, ...b.to), apex: b.apex * S,
        list: ballTex.map(t => {
          const s = sprite(t, false); own(s.material);
          s.scale.set(BALL_SIZE, BALL_SIZE, 1); c.inner.add(s); return s;
        })
      };
    }
    if (fx.lanterns) {
      lanternTex = lanternTex || G.texture(lanternCanvas());
      sp.fx.lanterns = fx.lanterns.slice(0, LANTERNS).map(([x, y], n) => {
        const s = sprite(lanternTex, false); own(s.material);
        const [lx, ly] = onBack(x, y);
        s.scale.set(LANTERN_SIZE, LANTERN_SIZE * 1.25, 1);
        sp.root.add(s);
        return { s, x: lx, y: ly, z: 1.6 + (n % 3) * 0.5, n, R: rng(600 + n) };
      });
    }
    if (fx.fireflies) {
      sp.fx.flies = Array.from({ length: FIREFLIES }, (_, n) => {
        const R = rng(700 + n);
        const s = sprite(glow('#fff39a'), true); own(s.material);
        s.position.set((R() - 0.5) * PW * 0.92, 0.15 + R() * 1.4, 3 + R() * (PD - 3.5));
        s.scale.set(0.13, 0.13, 1);
        sp.root.add(s);
        return { s, base: s.position.clone(), R: [R(), R(), R()] };
      });
    }
    return sp;
  }
  function dispose(i) {
    const sp = built[i];
    if (!sp) return;
    sp.gone = true;
    [sp.root, sp.back, sp.page].forEach(o => o.parent && o.parent.remove(o));
    sp.disposables.forEach(o => o.dispose && o.dispose());
    delete built[i];
  }
  // keep the shown spread and its neighbours; free the rest (GPU memory)
  function keep(i) {
    for (const k in built) if (Math.abs(+k - i) > 1 && +k !== cur && +k !== prev) dispose(+k);
    build(i);
    if (i + 1 < SPREADS.length) build(i + 1);
    if (i > 0) build(i - 1);
  }

  // ---- state ----
  // phase: 'open' (opening or open) or 'turn'. A page turn is a real page
  // of a book opened at 90 degrees: ONE leaf turns about the spine. Its top
  // side is the earlier spread's floor page (with its cards), its underside
  // the later spread's back page. Forward, the leaf rises from the floor
  // (lift 0 -> pi/2): the later back page comes up, the later cards stand
  // up under it, the earlier cards lie down against the back (hidden behind
  // the leaf). Back, the same in reverse (lift pi/2 -> 0).
  // th = back board angle (only the first opening moves it).
  let cur = 0, prev = -1, target = 0, phase = 'open', t = 0, th = 0, act = -1, autoDone = false;
  let opened = false, lift = 0, turnT = 0, turn = null;   // turn = { P, N, dir }
  const leaf = new THREE.Group(); leaf.position.y = backPivot.position.y; scene.add(leaf);
  const LEAF_FLOOR = -0.01, LEAF_BACK = -0.015;   // in the leaf: the earlier floor on top, the later back page under it

  // a card at distance a, seen from the resting camera C, covers the place
  // it was cut from on the back page when scaled by T = (Cz - a) / Cz about
  // the camera and raised by Cy (1 - T) (x: Cx = 0)
  const restC = new THREE.Vector3(0, 12, 40);
  function fit(c) { const T = (restC.z - c.a) / restC.z; return [T, restC.y * (1 - T)]; }
  function rest(c) { const [T, OY] = fit(c); c.inner.position.set(c.cx * T, 0, OY); c.inner.rotation.set(0, 0, 0); c.inner.scale.set(T, 1, T); }
  const riseOf = sp => Math.max(...(sp ? sp.list.map(c => c.cfg.delay) : [0]), 0) + RISE_TIME;
  function stand(c, tt) { return Math.min(th, (Math.PI / 2) * ease((tt - c.cfg.delay) / RISE_TIME)); }
  function startTurn(to) {
    const dir = to > cur ? 1 : -1, P = built[dir > 0 ? cur : to], N = built[dir > 0 ? to : cur];
    turn = { P, N, dir, to };
    prev = to;                          // (keep() spares cur and prev)
    [P, N].forEach(hideFx);
    leaf.add(P.root); P.root.position.y = LEAF_FLOOR;
    // the turning leaf carries no floor: the old floor goes, the new one shows at once
    if (P.floor) { scene.add(P.floor); P.floor.visible = dir < 0; }
    if (N.floor) N.floor.visible = dir > 0;
    leaf.add(N.back); N.back.position.y = LEAF_BACK;
    phase = 'turn'; turnT = 0; act = -1;
    lift = dir > 0 ? 0 : Math.PI / 2;
  }
  // lights and sprites off while a leaf turns
  function hideFx(B) {
    const fx = B.fx;
    (fx.glows || []).forEach(g => { g.s.visible = false; });
    (fx.embers || []).forEach(E => { E.s.visible = false; });
    (fx.leaves || []).forEach(m => { m.visible = false; });
    if (fx.balls) fx.balls.list.forEach(b => { b.visible = false; });
    (fx.lanterns || []).forEach(L => { L.s.visible = false; });
    (fx.flies || []).forEach(F => { F.s.visible = false; });
    if (fx.clouds) fx.clouds.opacity = 0;
  }
  function endTurn() {
    const { P, N, to } = turn;
    scene.add(P.root); P.root.position.y = 0;
    if (P.floor) { P.root.add(P.floor); P.floor.visible = true; }
    if (N.floor) N.floor.visible = true;
    N.page.add(N.back); N.back.position.y = 0;
    turn = null; prev = -1; cur = to; phase = 'open';
    // the shown spread's cards are already up: skip its rise, play soon
    t = OPEN_DELAY + Math.max(OPEN_TIME, riseOf(built[cur])) + 0.06 - AUTO_PLAY * 0.5; autoDone = false;
  }
  function pose() {
    const sp = built[cur];
    backPivot.rotation.x = -th;
    leaf.rotation.x = -lift;
    leaf.visible = !!turn;
    for (const k in built) {
      const B = built[k];
      const shown = turn ? (B === turn.P || B === turn.N) : +k === cur;
      B.root.visible = shown;
      // (the later back page is in the leaf). Near upright the leaf's back
      // page lies only 0.015 in front of the earlier one: the two fought in
      // the depth buffer (the page background blinked at the end of a
      // forward turn / start of a backward one). The leaf covers it there,
      // so the earlier back page is hidden for those frames.
      B.page.visible = turn ? B === turn.P && lift < Math.PI / 2 - 0.08 : shown;
      B.page.rotation.x = -th;
    }
    if (turn) {
      // parallel-fold cards stay parallel to their back page
      for (const c of turn.P.list) { c.pivot.rotation.x = -(Math.PI / 2 - lift); rest(c); }
      for (const c of turn.N.list) { c.pivot.rotation.x = -lift; rest(c); }
      return;
    }
    if (!sp || !sp.art) return;
    const a = act;
    const on = a >= 0 ? Math.sin(Math.PI * clamp(a / PLAY_TIME, 0, 1)) : 0;
    const upright = clamp((th - 1.2) / 0.37, 0, 1);   // effects only show on the open page
    const W = Math.PI * 2;
    for (const c of sp.list) {
      c.pivot.rotation.x = -stand(c, t - OPEN_DELAY);
      const f = c.cfg;
      c.inner.rotation.y = f.sway ? on * f.sway[0] * Math.sin(a * W * f.sway[1] + c.k) : 0;
      let up = 0;
      if (f.hop) up += on * f.hop[0] * Math.max(0, Math.sin(a * W * f.hop[1]));
      if (f.bob) up += on * f.bob[0] * (0.5 - 0.5 * Math.cos(a * W * f.bob[1]));
      const [T, OY] = fit(c);
      c.inner.position.z = OY + up;
      c.inner.position.x = c.cx * T + (f.drift ? on * f.drift : 0);
      c.inner.scale.set(T, 1, T * (f.breathe ? 1 + on * f.breathe[0] * Math.sin(a * W * f.breathe[1]) : 1));
    }
    const fx = sp.fx;
    if (fx.clouds) {
      fx.clouds.opacity = CLOUD_OPACITY * (0.35 + 0.65 * on) * upright;
      fx.clouds.map.offset.x = (t * CLOUD_SPEED * (0.4 + on)) % 1;
    }
    if (fx.leaves) {
      const oak = fx.leafCard;
      fx.leaves.forEach((m, i) => {
        const lt = a - 0.3 - i * 0.45, k = lt / LEAF_FALL;
        m.visible = a >= 0 && k > 0 && k < 1;
        if (!m.visible) return;
        const R = rng(70 + i), x0 = oak.cx - oak.w * (0.1 + R() * 0.35), y0 = oak.lift + oak.h * (0.72 + R() * 0.2);
        m.position.set(x0 - k * (0.8 + R()) + Math.sin(lt * 3 + i) * 0.35, lerp(y0, 0.1, k), oak.a + 0.25 + k * (1.5 + R() * 2));
        m.rotation.set(Math.sin(lt * 2.3 + i) * 0.9, lt * 1.7 + i, Math.cos(lt * 2.9) * 0.8);
      });
    }
    // lights: a steady glow when open, flickering while the tap plays
    fx.glows.forEach(({ s, n }) => {
      s.visible = upright > 0;
      const fl = 0.5 * Math.sin(t * 13 + n * 2.1) + 0.3 * Math.sin(t * 7.3 + n) + 0.2 * Math.sin(t * 23 + n * 5);
      s.material.opacity = upright * (0.55 + on * 0.25 * fl);
    });
    fx.embers.forEach(E => {
      const lt = a - E.R[0] * 3.5;
      const k = lt > 0 ? (lt % EMBER_RISE) / EMBER_RISE : -1;
      E.s.visible = upright > 0.9 && on > 0.05 && k >= 0;
      if (!E.s.visible) return;
      E.s.position.set(E.gx + Math.sin(lt * 3 + E.e) * 0.15 * E.R[1], -0.1, E.gz + k * (0.8 + E.R[2] * 1.2));
      E.s.material.opacity = on * (1 - k) * 0.9;
    });
    if (fx.balls) {
      const B = fx.balls;
      B.list.forEach((s, i) => {
        s.visible = on > 0.05;
        if (!s.visible) return;
        // a three-ball cascade: up from one hand, down into the other, then back low
        const ph = (a * BALL_RATE + i / 3) % 1;
        const go = ph < 0.5, u = go ? ph * 2 : (ph - 0.5) * 2;
        const p0 = go ? B.from : B.to, p1 = go ? B.to : B.from;
        const h = (go ? B.apex : B.apex * 0.25) * 4 * u * (1 - u);
        s.position.set(lerp(p0[0], p1[0], u), -0.06, lerp(p0[1], p1[1], u) + h);
        s.material.opacity = clamp(on * 3, 0, 1);
      });
    }
    if (fx.lanterns) {
      fx.lanterns.forEach(Ln => {
        const lt = a - 0.2 - Ln.n * 0.35, k = lt / LANTERN_RISE;
        Ln.s.visible = upright > 0.9 && a >= 0 && k > 0 && k < 1;
        if (!Ln.s.visible) return;
        const top = sp.backH * 0.97;
        Ln.s.position.set(Ln.x + Math.sin(lt * 0.9 + Ln.n) * 0.25, lerp(Ln.y, top, ease(k)), Ln.z);
        Ln.s.material.opacity = clamp(k * 6, 0, 1) * clamp((1 - k) * 4, 0, 1);
        const sc = LANTERN_SIZE * (1 - 0.45 * k);
        Ln.s.scale.set(sc, sc * 1.25, 1);
      });
    }
    if (fx.flies) {
      fx.flies.forEach(F => {
        F.s.visible = upright > 0.9;
        const tw = 0.5 + 0.5 * Math.sin(t * (1.5 + F.R[0] * 2) + F.R[1] * 9);
        F.s.material.opacity = (0.25 + 0.75 * on) * tw;
        F.s.position.set(F.base.x + Math.sin(t * 0.7 + F.R[2] * 6) * 0.2 * on, F.base.y + Math.sin(t * 1.1 + F.R[0] * 6) * 0.15 * on, F.base.z);
      });
    }
  }

  function enter(section) {
    shownAt = performance.now();
    if (turn) endTurn();
    cur = target = clamp(section | 0, 0, SPREADS.length - 1);
    prev = -1;
    keep(cur);
    phase = 'open'; t = 0; th = 0; act = -1; autoDone = false; opened = false; lift = 0;
    pose(); dirty = true;
  }
  function show(section) {
    const s = clamp(section | 0, 0, SPREADS.length - 1);
    if (s === target) return;
    target = s;
    keep(target);                       // the turn starts once its art has decoded (update)
  }
  function play() { if (phase === 'open' && th > 1.4) act = 0; }
  let shownAt = 0;                                    // (enter() stamps it: the castle is the live world)
  const worldShown = () => shownAt > 0 && !!document.querySelector('.obj-host .layer > svg[data-popup3d="castle"]');

  function update(dt) {
    let moving = false;
    if (phase === 'turn') {
      turnT += dt; moving = true;
      const k = ease(Math.min(1, turnT / TURN_TIME));
      lift = (Math.PI / 2) * (turn.dir > 0 ? k : 1 - k);
      if (turnT >= TURN_TIME) endTurn();
    } else {
      t += dt;
      const sp = built[cur];
      if (sp && sp.pending > 0) t = Math.min(t, OPEN_DELAY);   // wait for the painting before opening
      const opening = t < OPEN_DELAY + Math.max(OPEN_TIME, riseOf(sp)) + 0.05;
      th = opened ? OPEN_A : OPEN_A * ease((t - OPEN_DELAY) / OPEN_TIME);
      if (th >= OPEN_A - 1e-6) { th = OPEN_A; opened = true; }
      moving = opening;
      // a page turn waits for the first opening and for the other spread's art
      const next = built[target];
      if (target !== cur && opened && sp && next && next.pending === 0 && !opening) { startTurn(target); moving = true; }
      else {
        if (!opening && !autoDone && AUTO_PLAY >= 0 && t > OPEN_DELAY + OPEN_TIME + AUTO_PLAY) { autoDone = true; play(); }
        if (act >= 0) {
          act += dt; moving = true;
          if (act > Math.max(PLAY_TIME, 0.3 + LEAVES * 0.45 + LEAF_FALL, 0.2 + LANTERNS * 0.35 + LANTERN_RISE)) act = -1;
        }
      }
    }
    showBackdrop(cur);
    pose();
    const r = moving || dirty; dirty = false;
    return r;
  }

  // ---- camera: the open book fitted into the area above the caption ----
  let dist = 40, tx = 0, ty = 0, camKey = '', target3 = new THREE.Vector3(0, 4.4, 4.4);
  const backH0 = (ART('s1') ? ART('s1').h / ART('s1').w : 848 / 1264) * PW;
  const FIT_PTS = [];
  for (const sx of [-1, 1]) {
    FIT_PTS.push(new THREE.Vector3(sx * PW / 2, backH0 * Math.sin(OPEN_A), backH0 * Math.cos(OPEN_A)));   // back page top corners
    FIT_PTS.push(new THREE.Vector3(sx * PW / 2, 0, PD));                   // floor page near corners
    FIT_PTS.push(new THREE.Vector3(sx * (PW / 2 + 0.1), -0.3, PD + 0.18)); // front board edge
  }
  function camPos(cam, d, pitch, yaw) {
    cam.position.set(target3.x + Math.sin(yaw) * Math.cos(pitch) * d, target3.y + Math.sin(pitch) * d, target3.z + Math.cos(yaw) * Math.cos(pitch) * d);
    cam.lookAt(target3);
    cam.updateMatrixWorld();
  }
  const v = new THREE.Vector3();
  function spanAt(d) {
    camPos(fitCam, d, CAM_PITCH, 0);
    let x = 0, y0 = 1e9, y1 = -1e9;
    for (const p of FIT_PTS) { v.copy(p).project(fitCam); x = Math.max(x, Math.abs(v.x)); y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    return { x, y0, y1 };
  }
  let offY = 0;
  function resize(w, h, free = h) {
    // the whole height: the caption sits over the (empty) bottom page
    free = h;
    target3.set(0, backH0 * TARGET[0], PD * TARGET[1]);
    fitCam.aspect = w / free; fitCam.updateProjectionMatrix();
    let lo = 8, hi = 300;
    for (let i = 0; i < 30; i++) {
      const mid = (lo + hi) / 2, s = spanAt(mid);
      if (s.x <= FIT_X && (s.y1 - s.y0) <= 2 * FIT_Y) hi = mid; else lo = mid;
    }
    dist = hi;
    const s = spanAt(dist);
    restC.copy(fitCam.position);                    // the resting camera (no tilt), for fit()
    offY = -((s.y0 + s.y1) / 2) * free / 2;          // centre the book in the free band
    viewAspect = w / h; coverBackdrop();
    camera.aspect = w / free;
    camera.setViewOffset(w, free, 0, offY, w, h);
    scene.fog.near = dist * 1.4; scene.fog.far = dist * 3.2;
    camera.updateProjectionMatrix();
    camKey = '';
  }
  function placeCamera() {
    const pitch = CAM_PITCH + ty * 0.03, yaw = tx * 0.07;
    const key = pitch.toFixed(4) + yaw.toFixed(4) + dist.toFixed(2);
    if (key === camKey) return false;
    camKey = key;
    camPos(camera, dist, pitch, yaw);
    return true;
  }

  // ---- taps: the floor page turns forward, the top of the back page back ----
  // (the shared stage plays the picture on pointerdown; a tap that turns is
  // taken here, before the engine's own tap handling sees it)
  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  function zoneAt(x, y) {
    const r = renderer.domElement.getBoundingClientRect();
    if (!r.width) return 0;
    ndc.set((x - r.left) / r.width * 2 - 1, -(y - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const o = ray.ray.origin, d = ray.ray.direction;
    const tb = d.z < 0 ? -o.z / d.z : Infinity;          // back page plane z = 0
    const tf = d.y < 0 ? -o.y / d.y : Infinity;          // floor plane y = 0
    if (tb < tf) {
      const hx = o.x + d.x * tb, hy = o.y + d.y * tb;
      return Math.abs(hx) <= PW / 2 && hy >= BACK_H * PREV_ZONE && hy <= BACK_H + 0.3 ? -1 : 0;
    }
    const hx = o.x + d.x * tf, hz = o.z + d.z * tf;
    return Math.abs(hx) <= PW / 2 + 0.3 && hz >= 0 && hz <= PD + 0.4 ? 1 : 0;
  }
  let tapDown = null, eatClick = false;
  const active = () => renderer.domElement.isConnected && document.body.classList.contains('book-scene3d') && worldShown();
  const onControl = t => t && t.closest && t.closest('button, a, input, textarea, select, .mg-panel, .castle-debug');
  window.addEventListener('pointerdown', e => { tapDown = active() && !onControl(e.target) ? { x: e.clientX, y: e.clientY, t: performance.now() } : null; }, true);
  window.addEventListener('pointerup', e => {
    const d = tapDown; tapDown = null;
    if (!d || !active() || Math.hypot(e.clientX - d.x, e.clientY - d.y) > 10 || performance.now() - d.t > 600) return;
    const dir = zoneAt(e.clientX, e.clientY);
    if (!dir || phase !== 'open') return;
    e.preventDefault(); e.stopImmediatePropagation(); eatClick = true;
    window.dispatchEvent(new KeyboardEvent('keydown', { key: dir > 0 ? 'ArrowRight' : 'ArrowLeft', bubbles: true }));
  }, true);
  window.addEventListener('click', e => { if (eatClick) { eatClick = false; e.preventDefault(); e.stopImmediatePropagation(); } }, true);

  return {
    scene, camera, enter, show, play, resize,
    get label() { return SPREADS[target].label; },
    get dirty() { return dirty; }, set dirty(x) { dirty = x; },
    update(dt) { const a = update(dt); return placeCamera() || a; },
    tilt(x, y) { tx = clamp(x, -1, 1); ty = clamp(y, -1, 1); }
  };
}

G.register('castle', r => makeCastle(r));

// A page's picture: the live pop-up, or (no WebGL2) the painting put back
// together from its plate and cut layers as a still picture.
window.castleSpread = function (i) {
  if (TIER >= 0) return G.placeholder('castle', i);
  const art = ART(SPREADS[i].key);
  if (!art) return '<svg viewBox="0 0 1264 848" xmlns="http://www.w3.org/2000/svg"></svg>';
  const img = (x, y, w, h, src) => `<image x="${x}" y="${y}" width="${w}" height="${h}" href="${src}" preserveAspectRatio="none"/>`;
  return `<svg viewBox="0 0 ${art.w} ${art.h}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${SPREADS[i].label}">` +
    img(0, 0, art.w, art.h, art.back) + art.layers.map(L => img(L.x, L.y, L.w, L.h, L.src)).join('') + '</svg>';
};
window.CASTLE_SPREADS = SPREADS.length;

// ---- #debug panel: sliders for the book's size and the camera --------------
// Values are saved to localStorage.castleDebug and the page reloads with them
// (the 3D book is built once, so sizes cannot change live).
if (DEBUG) {
  const F = [
    ['width', 'Book width (both pages)', 8, 28, 0.1, PW],
    ['floorLen', 'Bottom page length', 0.5, 40, 0.1, PD],
    ['openDeg', 'Top page angle (°, 90 = upright)', 60, 120, 1, OPEN_A * 180 / Math.PI],
    ['pitchDeg', 'Camera angle (° above table)', 0, 45, 0.5, CAM_PITCH * 180 / Math.PI],
    ['fov', 'Camera lens (°, low = flat)', 6, 60, 1, CAM_FOV],
    ['aimHeight', 'Aim height (× top page)', 0, 1, 0.01, TARGET[0]],
    ['aimDepth', 'Aim depth (× bottom page)', 0, 1, 0.01, TARGET[1]],
    ['fitX', 'Fill width', 0.5, 1, 0.01, FIT_X],
    ['fitY', 'Fill height', 0.5, 1, 0.01, FIT_Y],
  ];
  const mount = () => {
    const p = document.createElement('div');
    p.style.cssText = 'position:fixed;top:8px;right:8px;z-index:99999;background:rgba(20,20,28,.88);color:#fff;font:12px/1.3 system-ui,sans-serif;padding:10px 12px;border-radius:10px;width:260px;max-height:90vh;overflow:auto';
    p.className = 'castle-debug';
    // taps and keys on the panel must not reach the book (page turns, swipes)
    ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'keydown', 'wheel'].forEach(ev =>
      p.addEventListener(ev, e => e.stopPropagation()));
    const val = {};
    p.innerHTML = '<b>Castle debug</b>' + F.map(([k, l, a, b, s, v]) => {
      val[k] = +(+v).toFixed(3);
      return `<label style="display:block;margin-top:8px">${l}: <output id="cd-${k}o">${val[k]}</output>
        <input id="cd-${k}" type="range" min="${a}" max="${b}" step="${s}" value="${val[k]}" style="width:100%"></label>`;
    }).join('') +
      '<div style="margin-top:10px;display:flex;gap:6px"><button id="cd-apply">Apply</button><button id="cd-reset">Reset</button><button id="cd-copy">Copy</button></div>';
    document.body.appendChild(p);
    F.forEach(([k]) => {
      const i = p.querySelector('#cd-' + k);
      i.addEventListener('input', () => { val[k] = +i.value; p.querySelector('#cd-' + k + 'o').textContent = i.value; });
      i.addEventListener('change', () => { localStorage.castleDebug = JSON.stringify(val); location.reload(); });
    });
    p.querySelector('#cd-apply').onclick = () => { localStorage.castleDebug = JSON.stringify(val); location.reload(); };
    p.querySelector('#cd-reset').onclick = () => { delete localStorage.castleDebug; location.reload(); };
    p.querySelector('#cd-copy').onclick = () => navigator.clipboard && navigator.clipboard.writeText(JSON.stringify(val));
  };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
}
})();
