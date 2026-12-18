// AROUND THE WORLD: the little paper world (three.js, hosted by the shared
// assets/js/webgl-stage.js as kind 'globe'). Built on the approved style
// preview (books/preview/assets/js/paris.js).
//
// - The ground is a patch of a big sphere bent round the z axis, so the
//   horizon falls away like a little planet. Pieces are flat printed cards
//   standing on it, with baked soft shadows, turned a little to the camera.
// - Each page is one place (window.GLOBE_PLACES, in the shuffled order
//   window.GLOBE_ORDER). Turning the page turns the world ONE place onward
//   (or back), whatever the jump, so it never unwinds round the loop. The new
//   place's ground comes in over the horizon and its pieces stand up, the
//   landmark first, in daylight.
// - A tap (Space / Enter) turns it to night: the sky goes deep blue with stars
//   and a moon, everything takes a cool tint, the lit windows, lanterns and
//   lamps (glow masks made by the cutter) light up, the landmark lights up and
//   plays its night touch (sparkles, fireworks, petals). The next tap brings
//   the day back.
// - People and animals walk straight lanes, turning at the ends; they face
//   the way they walk on screen (pictures are drawn facing right).
// - Art loads per place (assets/art/<place>.js and ground-<ground>.js, plain
//   scripts, so it works from file://); the next and previous places preload.
// Tune by eye: the named constants below.
(function () {
'use strict';
const G = window.WEBGL_STAGE, THREE = G.THREE, TIER = G.TIER, DK = window.DRAWKIT;
const { clamp, lerp, ease, rng } = DK;

// ---- tune by eye -------------------------------------------------------------
const R = 185;                       // radius of the little world (bigger = flatter; the preview had 140)
const HALF_W = 32;                   // half width of one place (units)
const PSI0 = Math.asin(HALF_W / R);
const Z_NEAR = 45, Z_FAR = -125;
// Places sit TWO place widths apart round the world (STEP), so a turn rolls a big part of the
// globe, and the ground between two places is a soft cross-fade one place wide (the new
// place's ground fades out towards the old one), not a straight cut.
const STEP = 4 * PSI0;
const GROUND_SPAN = 3.4;             // the ground reaches this many place half-widths to each side (>= STEP / PSI0 - 1)
// a turned ground (place.groundTurn): the print is turned 90 degrees, its right edge comes to the
// front (the harbour's water in front of the landmark, the quay under it); TURN_A0 = the print
// column at the front edge of the place
const TURN_A0 = 0.85;
const CAM_FOV = 30, CAM_PITCH = 0.66, TARGET = [0, 3, -8];
const FIT_HALF_W = 31, FIT_HALF_H = 19;
const LOWER = 0.12;                  // the whole scene sits this much lower on the screen
const PORTRAIT_FIT = 0.62, PORTRAIT_LOWER = 0.1;    // tall screens: closer (the world fills the width and reaches below the bottom edge), a little lower
const LEAN = 0.30;                   // cards lean back a little
const FOLD_T = 0.85, RISE_SPREAD = 1.7, LAND_FOLD_T = 1.6;
// a turn takes TURN_T; a click during a turn carries on from there in CHAIN_T
const TURN_T = 3.0, CHAIN_T = 1.6, NEXT_RISE_AT = 0.5;
// pieces are pulled apart: on screen a piece may cover another by at most this share of the
// smaller one (first try, then a looser second try); nothing may overlap the landmark at all
const OVERLAP = 0.08, OVERLAP_LOOSE = 0.25, PLANT_OVERLAP = 0.3;
// the landmark is tested against its painted outline (MASK_N grid), not its box: a piece may
// touch at most LAND_OVERLAP of its own box to the painted building
const MASK_N = 32, LAND_OVERLAP = 0.03;
// every piece stays inside the view (screen units -1..1): off the side edges, below the top,
// and above the caption's top (capNdc) by VIEW_BOTTOM
const VIEW_X = 0.9, VIEW_TOP = 0.94, VIEW_BOTTOM = 0.04;
const SWAY = 0.014, AMBIENT_FPS = 30;
const NIGHT_T = 1.3;                 // s, day <-> night
// night: a soft moonlit blue, not black; the lights glow gently (GLOW_K scales every glow)
// The landmark is only a little brighter than the rest at night, and its floodlight is a faint
// warm wash: it used to be tinted much lighter AND have its own picture added on top at 54%,
// which burnt the light parts out to white beside the dark ones (far too much contrast).
const NIGHT_TINT = [0.56, 0.62, 0.8], LANDMARK_NIGHT = [0.64, 0.67, 0.84], GLOW_K = 0.6;
const FLOOD_COL = [0.42, 0.32, 0.2], FLOOD_K = 0.32;
const SHADOW_COL = '70,48,30', SHADOW_OP = 0.5;
const DAY_SKY = ['#c7d6dc', '#f3e6cd'], NIGHT_SKY = ['#1a2756', '#46578c'];
const FOG_DAY = '#f3e6cd', FOG_NIGHT = '#3a4876';
const EDGE = 0.1;                    // taps in the outer 10% at the left / right turn the page; the rest day <-> night
// pictures drawn facing LEFT (read on enlarged crops of the cut pieces), by art file and piece index;
// everything else faces right. Walkers are mirrored to face the way they walk.
const FACING_LEFT = { amsterdam: [16], china: [8], egypt: [5], japan: [8], kyiv: [11], london: [8], malta: [10],
  newyork: [10], paris: [23], peru: [6], prague: [7, 11], vienna: [10] };
// bridges (by art file and piece index): they stand across water, never on dry ground
const BRIDGES = { budapest: [0], china: [7], prague: [0] };
const WALK = { p: 1.4, a: 1.8 }, WALK_PAUSE = 0.8, WALK_BOB = 0.1, WALK_STEP = 2.2;
const LANES = [8, 1, -5, -11, -17, -24];
// other lane depths a walker may try when its own has no room; MIN_RUN: the shortest walk (in sx)
const LANE_TRY = [10, 6, 3, 0, -3, -7, -10, -14, -20, -27, -31];
const MIN_RUN = 0.12;
const MAX_WALKERS = 6;
const COUNT = TIER === 0 ? 0.6 : 1;
const TREE_K = 0.8;                  // every tree count (own copies and shared trees) times this
const BUSH_K = 0.8;                  // the shared bushes' count times this
const YAW_CAM_Z = 70;

const UP = new THREE.Vector3(0, 1, 0);
const _p = new THREE.Vector3(), _n = new THREE.Vector3(), _w0 = new THREE.Vector3(), _w1 = new THREE.Vector3();
const popEase = t => { t = clamp(t, 0, 1); const c = 1.1; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };

// ---- loading ---------------------------------------------------------------------
const scripts = {};
function loadScript(src) {
  if (!scripts[src]) scripts[src] = new Promise(res => {
    const s = document.createElement('script');
    s.src = src; s.onload = () => res(true); s.onerror = () => res(false);
    document.head.appendChild(s);
  });
  return scripts[src];
}
const artReady = key => (window.GLOBE_ART || {})[key];
const groundReady = key => (window.GLOBE_GROUND || {})[key];
function loadPlace(pl) {
  return Promise.all([
    artReady(pl.art) || loadScript(`assets/art/${pl.art}.js?v=2`),
    groundReady(pl.ground) || loadScript(`assets/art/ground-${pl.ground}.js?v=2`),
    artReady('nature') || loadScript('assets/art/nature.js?v=2'),
    artReady('people') || loadScript('assets/art/people.js?v=2')
  ]);
}
const texCache = new Map();          // data URI -> Promise<THREE.Texture>
let RENDERER = null;                  // set by makeGlobe, for texture upload ahead
function texture(uri, repeat) {
  const k = uri.length + ':' + uri.slice(-48) + (repeat ? 'r' : '');
  if (!texCache.has(k)) texCache.set(k, new Promise(res => {
    const im = new Image();
    // decoded and uploaded to the GPU as soon as it loads (in the
    // background, ahead of the turn): before, the first frame that showed a
    // new place decoded + uploaded every picture at once, which stalled the
    // page turn (a blink)
    im.onload = () => {
      const t = new THREE.Texture(im);
      t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
      if (repeat) t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping;
      t.needsUpdate = true; t.userData.img = im;
      const up = () => { try { if (RENDERER && RENDERER.initTexture) RENDERER.initTexture(t); } catch (e) { /* uploaded on first use */ } res(t); };
      (im.decode ? im.decode() : Promise.resolve()).then(up, up);
    };
    im.onerror = () => res(null);
    im.src = uri;
  }));
  return texCache.get(k);
}

// the landmark's outline: its picture's alpha on a MASK_N x MASK_N grid (row 0 = top), grown by
// one cell so pieces keep a little clear of its edges. All ones if the picture can't be read.
const maskCache = new Map();
async function maskOf(src) {
  if (maskCache.has(src)) return maskCache.get(src);
  const N = MASK_N, m = new Uint8Array(N * N).fill(1);
  const tex = await texture(src), im = tex && tex.userData.img;
  if (im) {
    try {
      const c = G.canvas(N, N), x = c.getContext('2d');
      x.drawImage(im, 0, 0, N, N);
      const d = x.getImageData(0, 0, N, N).data, raw = new Uint8Array(N * N);
      for (let i = 0; i < N * N; i++) raw[i] = d[i * 4 + 3] > 60 ? 1 : 0;
      for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
        let v = 0;
        for (let b = -1; b <= 1 && !v; b++) for (let a = -1; a <= 1 && !v; a++) {
          const ii = i + a, jj = j + b;
          if (ii >= 0 && jj >= 0 && ii < N && jj < N && raw[jj * N + ii]) v = 1;
        }
        m[j * N + i] = v;
      }
    } catch (e) { /* unreadable: keep the whole box */ }
  }
  maskCache.set(src, m);
  return m;
}

// ---- small textures made in code ---------------------------------------------------
function canvasTex(w, h, draw) { const c = G.canvas(w, h); draw(c.getContext('2d'), w, h); return G.texture(c, { aniso: 1 }); }
const blobTex = () => canvasTex(64, 64, (x) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  g.addColorStop(0, `rgba(${SHADOW_COL},1)`); g.addColorStop(0.55, `rgba(${SHADOW_COL},0.55)`); g.addColorStop(1, `rgba(${SHADOW_COL},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
});
const starTex = () => canvasTex(64, 64, (x) => {
  const g = x.createRadialGradient(32, 32, 0, 32, 32, 16);
  g.addColorStop(0, 'rgba(255,248,214,1)'); g.addColorStop(1, 'rgba(255,214,120,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  x.fillStyle = 'rgba(255,246,206,0.95)';
  x.beginPath(); x.moveTo(32, 2); x.lineTo(35, 29); x.lineTo(62, 32); x.lineTo(35, 35); x.lineTo(32, 62); x.lineTo(29, 35); x.lineTo(2, 32); x.lineTo(29, 29); x.closePath(); x.fill();
});
const haloTex = () => canvasTex(128, 128, (x) => {
  const g = x.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,214,140,0.9)'); g.addColorStop(0.4, 'rgba(255,190,110,0.35)'); g.addColorStop(1, 'rgba(255,170,90,0)');
  x.fillStyle = g; x.fillRect(0, 0, 128, 128);
});
// the full moon as it looks: a pale grey-white disc, darker grey "seas" (maria) in their
// real places, fine crater speckle, a little darker toward the rim, and a faint halo
const moonTex = () => canvasTex(256, 256, (x, W) => {
  const img = x.createImageData(W, W), d = img.data, c = W / 2, r = W * 0.2;
  // the big maria, in disc units (-1..1, y down): Imbrium, Serenitatis, Tranquillitatis, Crisium, Procellarum, Nubium, Fecunditatis
  const MARIA = [[-0.28, -0.42, 0.3], [0.18, -0.36, 0.2], [0.3, -0.06, 0.24], [0.66, -0.2, 0.13], [-0.58, -0.02, 0.34], [-0.2, 0.36, 0.2], [0.5, 0.2, 0.15]];
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) {
    const u = (i - c) / r, v = (j - c) / r, q = u * u + v * v, k = (j * W + i) * 4;
    if (q <= 1) {
      let b = 0.9 * Math.pow(1 - q, 0.12);                               // limb darkening
      let m = 0;
      MARIA.forEach(([mx, my, mr]) => { const dd = Math.hypot(u - mx, v - my) / mr; m = Math.max(m, 1 - DK.smooth(0.55, 1.15, dd + (DK.fbm(u * 4 + 9, v * 4 + 3, 0, 7, 3) - 0.5) * 0.7)); });
      b -= m * 0.26;
      b += (DK.fbm(u * 18, v * 18, 0, 11, 3) - 0.5) * 0.12;              // crater speckle
      const edge = DK.smooth(1, 0.94, Math.sqrt(q));                        // soft anti-aliased rim
      d[k] = 236 * b; d[k + 1] = 233 * b; d[k + 2] = 222 * b; d[k + 3] = 255 * edge;
    } else {
      const h = Math.max(0, 1 - (Math.sqrt(q) - 1) / 1.4);                  // faint halo
      d[k] = 220; d[k + 1] = 228; d[k + 2] = 245; d[k + 3] = 60 * h * h;
    }
  }
  x.putImageData(img, 0, 0);
  // a few bright young craters with rays (Tycho, Copernicus)
  [[-0.12, 0.62, 0.05], [-0.32, -0.12, 0.04]].forEach(([u, v, s]) => {
    const g = x.createRadialGradient(c + u * r, c + v * r, 0, c + u * r, c + v * r, s * r * 3);
    g.addColorStop(0, 'rgba(255,255,250,0.75)'); g.addColorStop(1, 'rgba(255,255,250,0)');
    x.fillStyle = g; x.beginPath(); x.arc(c + u * r, c + v * r, s * r * 3, 0, Math.PI * 2); x.fill();
  });
});
const petalTex = () => canvasTex(32, 32, (x) => {
  x.fillStyle = '#f9d9e2'; x.beginPath(); x.ellipse(16, 16, 9, 5, 0.6, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#f2b8c8'; x.beginPath(); x.ellipse(18, 17, 4, 2, 0.6, 0, Math.PI * 2); x.fill();
});

// ---- the world -----------------------------------------------------------------------
function makeGlobe(renderer) {
  RENDERER = renderer;
  const PLACES = window.GLOBE_PLACES, ORDER = window.GLOBE_ORDER || PLACES.map((_, i) => i), BIOMES = window.GLOBE_BIOMES;
  const placeOf = section => PLACES[ORDER[((section % ORDER.length) + ORDER.length) % ORDER.length]];
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(FOG_DAY, 60, 200);
  const camera = new THREE.PerspectiveCamera(CAM_FOV, 1, 1, 900);
  scene.add(camera);

  // the sky: a big quad hung behind everything on the camera, day and night gradients and stars
  const skyMat = new THREE.ShaderMaterial({
    uniforms: { uNight: { value: 0 }, uTime: { value: 0 }, uPx: { value: 1 }, uD0: { value: new THREE.Color(DAY_SKY[0]) }, uD1: { value: new THREE.Color(DAY_SKY[1]) },
      uN0: { value: new THREE.Color(NIGHT_SKY[0]) }, uN1: { value: new THREE.Color(NIGHT_SKY[1]) } },
    vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    // stars: tiny round points on a screen-pixel grid (never big squares), of mixed brightness
    // and slightly mixed colour, a few bright ones with a soft glow; a gentle twinkle
    fragmentShader: `varying vec2 vUv; uniform float uNight, uTime, uPx; uniform vec3 uD0, uD1, uN0, uN1;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float starLayer(vec2 px, float cell, float dens, float size){
        vec2 p = px / cell, g = floor(p), f = fract(p);
        float r = h(g);
        if (r < 1.0 - dens) return 0.0;
        vec2 o = vec2(h(g + 1.7), h(g + 5.3)) * 0.7 + 0.15;
        float d = length((f - o) * cell);
        float b = 0.35 + 0.65 * h(g + 9.1);
        float tw = 0.75 + 0.25 * sin(uTime * (1.5 + 3.0 * h(g + 2.3)) + 6.28 * h(g + 4.4));
        return b * tw * (smoothstep(size, 0.0, d) + 0.25 * smoothstep(size * 4.0, 0.0, d) * step(0.85, b));
      }
      void main(){
        float t = smoothstep(0.35, 1.0, vUv.y);
        vec3 day = mix(uD1, uD0, t), night = mix(uN1, uN0, t);
        vec3 c = mix(day, night, uNight);
        vec2 px = gl_FragCoord.xy / uPx;
        float s = starLayer(px, 9.0, 0.10, 0.9) + starLayer(px + 37.0, 23.0, 0.16, 1.4) + starLayer(px + 91.0, 61.0, 0.22, 1.9);
        vec3 sc = mix(vec3(0.82, 0.88, 1.0), vec3(1.0, 0.93, 0.8), h(floor(px / 23.0)));
        c += sc * s * uNight * smoothstep(0.42, 0.75, vUv.y);
        gl_FragColor = vec4(c, 1.0);
        #include <colorspace_fragment>
      }`,
    depthWrite: false, depthTest: false, fog: false
  });
  const sky = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), skyMat);
  sky.renderOrder = -10; sky.frustumCulled = false; camera.add(sky);
  const moon = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: moonTex(), transparent: true, depthWrite: false, depthTest: false, fog: false, toneMapped: false, opacity: 0 }));
  moon.renderOrder = -9; moon.frustumCulled = false; camera.add(moon);

  const globe = new THREE.Group(); globe.position.set(0, -R, 0); scene.add(globe);
  const blobMat = new THREE.MeshBasicMaterial({ map: blobTex(), transparent: true, depthWrite: false, toneMapped: false, opacity: SHADOW_OP, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  const blobGeo = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const cardGeo = new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0);
  const STAR = starTex(), HALO = haloTex(), PETAL = petalTex();
  const night = { v: 0, to: 0 };
  const tint = new THREE.Color(), tintL = new THREE.Color(), WHITE = new THREE.Color(1, 1, 1);

  // ---- ground ----
  // Each place has one wide ground mesh (its print, mirrored on past its edges to fill the
  // view). While the world turns two places are up, STEP apart: the old ground is solid, the
  // new one is drawn over it (polygon offset, so no z-fighting) and fades out towards the old
  // place over the gap between their cores, a soft cross-fade instead of a cut. When the
  // turn ends the new ground turns solid.
  const NZ = 72;
  // texture coordinates of a ground point: p across the place (0..1 over its core), q the depth
  // from z = 24 (texD units). Mirrored places flip p; a turned ground swaps the axes.
  const gUV = (p, q, mirror, turn) => { if (mirror) p = 1 - p; return turn ? [TURN_A0 - q, 1 - p] : [p, q]; };
  // fadeDir: 0 = solid; +-1 = the side (in local psi) where the old place lies: the ground fades
  // out towards it, from this place's core edge to the old place's core edge
  const fadeAlpha = (psi, fadeDir) => {
    const k = psi / PSI0 * fadeDir;
    return k <= 1 ? 1 : 1 - DK.smooth(1, STEP / PSI0 - 1, k);
  };
  function groundGeometry(mirror, texD, span, turn, fadeDir) {
    // a whole number of columns (span 3.4 gave 163.2: the index rows broke and no ground showed)
    const NX = Math.round(24 * span * 2), pos = [], uv = [], col = [], idx = [];
    for (let j = 0; j <= NZ; j++) {
      const z = lerp(Z_NEAR, Z_FAR, j / NZ), rho = Math.sqrt(R * R - z * z);
      for (let i = 0; i <= NX; i++) {
        const psi = lerp(-span * PSI0, span * PSI0, i / NX);
        pos.push(rho * Math.sin(psi), rho * Math.cos(psi), z);
        uv.push(...gUV(psi / PSI0 / 2 + 0.5, (24 - z) / texD, mirror, turn));
        col.push(1, 1, 1, fadeDir ? fadeAlpha(psi, fadeDir) : 1);
      }
    }
    for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) {
      const a = j * (NX + 1) + i, b = a + 1, c = a + NX + 1, d = c + 1;
      idx.push(a, b, c, b, d, c);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4));
    g.setIndex(idx);
    return g;
  }
  function pose(g, sx, z) {
    const rho = Math.sqrt(R * R - z * z), psi = sx * PSI0;
    _p.set(rho * Math.sin(psi), rho * Math.cos(psi), z);
    g.position.copy(_p);
    g.quaternion.setFromUnitVectors(UP, _n.copy(_p).multiplyScalar(1 / R));
  }
  const yawFor = (sx, z) => { const rho = Math.sqrt(R * R - z * z); return Math.atan2(-rho * Math.sin(sx * PSI0), YAW_CAM_Z - z); };
  const mirrorT = t => { t = ((t % 2) + 2) % 2; return t > 1 ? 2 - t : t; };

  // ---- the two place slots (the current one and the one turning in) ----
  const slots = [0, 1, 2].map(() => {
    const group = new THREE.Group(); globe.add(group);
    return { group, ground: null, items: [], land: null, active: false, t: 0, pos: 0, place: null, mats: [], glows: [], fx: null };
  });
  const allMats = () => slots.flatMap(s => s.active ? s.mats : []);
  // the turn is over: this place's ground loses its fade and goes under any next one
  function solidify(s) {
    const m = s && s.ground; if (!m) return;
    const a = m.geometry.getAttribute('color');
    for (let i = 0; i < a.count; i++) a.setW(i, 1);
    a.needsUpdate = true;
    // back: how many newer places are up (each pushes this ground one step further under, so
    // two older grounds that overlap never z-fight)
    const back = s.back || 0;
    Object.assign(m.material, { transparent: false, polygonOffsetFactor: 1 + back, polygonOffsetUnits: 2 + 2 * back });
    m.material.needsUpdate = true;
  }

  function clearSlot(s) {
    [s.ground, s.ext].forEach(m => { if (m) { m.geometry.dispose(); m.material.dispose(); } });
    while (s.group.children.length) s.group.remove(s.group.children[0]);
    s.items = []; s.land = null; s.active = false; s.mats = []; s.glows = []; s.fx = null; s.ground = null; s.ext = null; s.place = null; s.back = 0; s.gen = (s.gen || 0) + 1;
  }

  async function makeCard(spec, hu, flip) {
    const tex = await texture(spec.src);
    if (!tex) return null;
    const w = hu * spec.w / spec.h;
    const g = new THREE.Group(), face = new THREE.Group(), hinge = new THREE.Group();
    g.add(face); face.add(hinge);
    const mat = new THREE.MeshBasicMaterial({ map: tex, transparent: true, alphaTest: 0.06, toneMapped: false });
    const mesh = new THREE.Mesh(cardGeo, mat); mesh.scale.set(w * (flip ? -1 : 1), hu, 1); hinge.add(mesh);
    let glow = null;
    if (spec.glow) {
      const gt = await texture(spec.glow);
      if (gt) {
        glow = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: gt, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0, fog: false }));
        glow.scale.copy(mesh.scale); glow.position.z = 0.02; hinge.add(glow);
      }
    }
    const shadow = new THREE.Mesh(blobGeo, blobMat); g.add(shadow);
    shadow.position.set(w * 0.2, 0.04, -Math.min(w, hu) * 0.1);
    return { g, face, hinge, mesh, mat, glow, shadow, w, h: hu, sw: Math.max(w * 0.9, 1), sd: Math.max(w * 0.34, hu * 0.17, 0.8), tex };
  }

  async function populate(s, place, pos, how = 0) {
    clearSlot(s);
    const gen = s.gen;
    s.place = place; s.pos = pos; s.active = true; s.t = -9999;  // not rising until ready
    s.group.rotation.z = -pos * STEP;
    const mirror = ((pos % 2) + 2) % 2 === 1;
    const art = artReady(place.art), gr = groundReady(place.ground), nat = artReady('nature'), ppl = artReady('people');
    if (!art || !gr) return;
    const rnd = rng(1234 + pos * 977 + ORDER.length * 31);
    // ground
    const gtex = await texture(gr.src, true);
    if (s.gen !== gen) return;
    const texD = HALF_W * 2 * gr.h / gr.w, turnG = !!place.groundTurn;
    // the old place's ground (if one is up) goes solid and under; this one fades in over it
    // towards the old place (how: +1 onward, -1 back; the old place lies at local psi -how * STEP)
    // (with quick clicks a place may finish loading after a newer one: it then goes under it,
    // solid, by how far behind it is; only the newest place fades over the others)
    const newest = !how || s.pos === nowPos();    // (populate's own `pos` argument shadows the current one)
    if (newest) slots.forEach(o => { if (o !== s && o.active) { o.back = (o.back || 0) + 1; solidify(o); } });
    const fadeDir = how && newest ? -how : 0;
    const gmat = new THREE.MeshBasicMaterial({ map: gtex, toneMapped: false, vertexColors: true, transparent: !!fadeDir,
      polygonOffset: true, polygonOffsetFactor: fadeDir ? -1 : 1, polygonOffsetUnits: fadeDir ? -2 : 2 });
    s.ground = new THREE.Mesh(groundGeometry(mirror, texD, GROUND_SPAN, turnG, fadeDir), gmat);
    s.ground.renderOrder = -5;                  // first of the see-through things, under every card
    s.group.add(s.ground); s.mats.push({ m: gmat, k: 1 });
    if (!newest) { s.back = Math.abs(nowPos() - s.pos); solidify(s); }
    else if (fadeDir && !turn) solidify(s);      // the turn already ended while this loaded
    // what the print shows at a spot (w water, p path, g ground). The class map's row 0 is the
    // TOP of the print, and a texture's v = 0 is its BOTTOM (flipY): read the map the same way
    // the ground is drawn (this was upside down, so boats and bridges missed the water).
    const cls = gr.map.cls, MW = gr.map.w, MH = gr.map.h;
    const terrain = (sx, z) => {
      const [tu, tv] = gUV((sx + 1) / 2, (24 - z) / texD, mirror, turnG);
      const i = Math.min(MW - 1, Math.floor(mirrorT(tu) * MW)), j = Math.min(MH - 1, Math.floor((1 - mirrorT(tv)) * MH));
      return cls[j * MW + i];
    };
    const hasPath = cls.indexOf('p') >= 0, hasWater = cls.indexOf('w') >= 0;
    const near = (sx, z, rw, pred) => { const dx = rw / HALF_W; return [[0, 0], [dx, 0], [-dx, 0], [0, rw * 0.6], [0, -rw * 0.6]].some(o => pred(terrain(sx + o[0], z + o[1]))); };
    // a card's whole footprint (its base across x, a little in front and behind, plus a margin):
    // does any point of it satisfy pred? (stricter than near(): no tram half in the river)
    const anyUnder = (sx, z, hw, pred, m = 1.2) => {
      for (let dx = -hw - m; dx <= hw + m + 1e-6; dx += 1) for (const dz of [-1.6, 0, 1.6]) if (pred(terrain(sx + dx / HALF_W, z + dz))) return true;
      return false;
    };
    const isW = t => t === 'w';
    const used = [];
    const fits = (x, z, r) => used.every(u => Math.hypot(x - u.x, z - u.z) > (r + u.r) * 0.78);
    // On-screen boxes of the standing cards (as seen from the resting camera, this place in the
    // middle). The landmark stands alone: nothing may overlap its box at all, in front or
    // behind, so everything goes round it; other pieces may overlap each other only a little
    // (trees no longer hide the pieces: there is plenty of room to pull them apart).
    const rects = [];
    // boxes in screen coordinates (-1..1) through the real camera at rest, this place centred
    placeCamera(); camera.updateMatrixWorld();
    const _a = new THREE.Vector3(), _b = new THREE.Vector3(), _c = new THREE.Vector3();
    function screenRect(sx, z, w, h) {
      const psi = sx * PSI0, rho = Math.sqrt(R * R - z * z), sn = Math.sin(psi), cs = Math.cos(psi);
      let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      for (const up of [0, 1]) for (const side of [-1, 1]) {
        _a.set(rho * sn, rho * cs - R, z);                                         // the foot of the card
        _a.addScaledVector(_b.set(cs, -sn, 0), side * w / 2);                       // its side
        if (up) _a.addScaledVector(_b.set(rho * sn, rho * cs, z).divideScalar(R), h * Math.cos(LEAN)).add(_c.set(0, 0, -h * Math.sin(LEAN)));
        _a.project(camera);
        x0 = Math.min(x0, _a.x); x1 = Math.max(x1, _a.x); y0 = Math.min(y0, _a.y); y1 = Math.max(y1, _a.y);
      }
      return { x0, x1, y0, y1 };
    }
    // the whole card inside the view, clear of the side edges, the top and the caption at the bottom
    const inView = r => r.x0 > -VIEW_X && r.x1 < VIEW_X && r.y1 < VIEW_TOP && r.y0 > capNdc + VIEW_BOTTOM;
    const share = (a, b) => {
      const ix = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), iy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0);
      if (ix <= 0 || iy <= 0) return 0;
      return ix * iy / Math.max(1e-6, Math.min((a.x1 - a.x0) * (a.y1 - a.y0), (b.x1 - b.x0) * (b.y1 - b.y0)));
    };
    // does a card of width w, height h at sx, z cover (or hide behind) something already standing?
    // (a card that would stick out of the view, or sit under the caption, counts as a clash too)
    // plants (trees, bushes, rocks) may stand closer together as a grove (PLANT_OVERLAP), but
    // must not cover a piece that is not a plant any more than OVERLAP
    const isPlant = t => t === 't' || t === 'b' || t === 'r';
    const clash = (sx, z, w, h, limit = OVERLAP, tag = '') => {
      const r = screenRect(sx, z, w, h);
      return !inView(r) || rects.some(o => o.mask ? landCover(r, o) > LAND_OVERLAP : share(r, o.r) > (isPlant(tag) && isPlant(o.tag) ? Math.max(limit, PLANT_OVERLAP) : limit));
    };
    // How much of box a lies on the landmark's PAINTED outline (its picture's alpha, on a
    // MASK_N grid spread over its screen box), as a share of a. The empty sky round the domes
    // and the ground beside the building are free: blocking the landmark's whole box left only
    // a thin strip at each side (2.5% of the page) and the trees found no room.
    function landCover(a, o) {
      const b = o.r, N = MASK_N, cw = (b.x1 - b.x0) / N, chh = (b.y1 - b.y0) / N;
      const i0 = Math.max(0, Math.floor((a.x0 - b.x0) / cw)), i1 = Math.min(N - 1, Math.floor((a.x1 - b.x0) / cw));
      const j0 = Math.max(0, Math.floor((b.y1 - a.y1) / chh)), j1 = Math.min(N - 1, Math.floor((b.y1 - a.y0) / chh));
      if (i1 < i0 || j1 < j0) return 0;
      let cov = 0;
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        if (!o.mask[j * N + i]) continue;
        const cx0 = b.x0 + i * cw, cy1 = b.y1 - j * chh;
        const ix = Math.min(a.x1, cx0 + cw) - Math.max(a.x0, cx0), iy = Math.min(a.y1, cy1) - Math.max(a.y0, cy1 - chh);
        if (ix > 0 && iy > 0) cov += ix * iy;
      }
      return cov / Math.max(1e-6, (a.x1 - a.x0) * (a.y1 - a.y0));
    }
    // Big pieces keep off the paths. Plants try that first, then may stand on paving too: on
    // grounds that are nearly all paved (Kyiv's old town) no tree found room off the paths.
    function spot(where, r, zr, sxr = [-0.94, 0.94], tries = 160, h = r * 2, tag = '') {
      const passes = isPlant(tag) ? [[OVERLAP, false], [OVERLAP, true], [OVERLAP_LOOSE, true]] : [[OVERLAP, false], [OVERLAP_LOOSE, false]];
      for (const [limit, onPath] of passes) for (let k = 0; k < tries; k++) {
        const z = lerp(zr[0], zr[1], rnd()), sx = lerp(sxr[0], sxr[1], rnd()), x = sx * HALF_W;
        if (!fits(x, z, r) || clash(sx, z, r * 2, h, limit, tag)) continue;
        if (where === 'water') { if (anyUnder(sx, z, r, t => t !== 'w', 0.6)) continue; }
        else if (where === 'land') { if (anyUnder(sx, z, r, isW)) continue; if (!onPath && hasPath && r > 1.5 && near(sx, z, Math.max(r, 1.2), t => t === 'p')) continue; }
        else if (where === 'beside') { if (anyUnder(sx, z, r, isW)) continue; if (hasPath && !near(sx, z, Math.max(r, 1.2) + 3.2, t => t === 'p')) continue; }
        return { sx, z, x };
      }
      return null;
    }
    // a bridge: its middle over water, both ends on dry land (else it is left out)
    function bridgeSpot(hw, h) {
      const found = [];
      for (let z = -40; z <= 14; z += 2) for (let sx = -0.9; sx <= 0.9; sx += 0.03) {
        const x = sx * HALF_W;
        if (!fits(x, z, hw) || clash(sx, z, hw * 2, h)) continue;
        if (!isW(terrain(sx, z))) continue;
        const e0 = sx - hw * 0.85 / HALF_W, e1 = sx + hw * 0.85 / HALF_W;
        if (isW(terrain(e0, z)) || isW(terrain(e1, z)) || Math.abs(e0) > 1 || Math.abs(e1) > 1) continue;
        found.push({ sx, z, x });
      }
      return found.length ? found[Math.floor(rnd() * found.length)] : null;
    }
    const leftSet = new Set((FACING_LEFT[place.art] || []).map(i => art.pieces[i]));
    const bridgeSet = new Set((BRIDGES[place.art] || []).map(i => art.pieces[i]));
    const jobs = [];
    function add(spec, sp, o = {}) {
      jobs.push(makeCard(spec, spec.hu * (o.scale || 1), o.flip).then(it => {
        if (!it || s.gen !== gen) return;
        pose(it.g, sp.sx, sp.z); it.face.rotation.y = o.land ? 0 : yawFor(sp.sx, sp.z);
        it.shadow.scale.set(it.sw, 1, it.sd);
        it.sx = sp.sx; it.z = sp.z; it.tag = spec.tag; it.left = !!spec.left || leftSet.has(spec);
        it.phase = rnd() * 6.28; it.rate = 0.9 + rnd() * 0.8;
        it.amp = 'tb'.includes(spec.tag) ? SWAY * (0.6 + rnd() * 0.8) : 0;
        it.bob = spec.tag === 'w';
        it.walk = o.walk || null;
        it.delay = o.land ? 0 : clamp(Math.hypot(sp.x, sp.z + 8) / 48, 0, 1) * RISE_SPREAD + 0.35 + rnd() * 0.4;
        it.g.visible = false;
        s.group.add(it.g); s.items.push(it); s.mats.push({ m: it.mat, k: o.land ? 2 : 1 });
        if (it.glow) s.glows.push(it.glow);
        if (o.land) s.land = it;
      }));
      const sc = o.scale || 1, cw = spec.hu * spec.w / spec.h * sc;
      used.push({ x: sp.x, z: sp.z, r: cw * 0.5 });
      // walkers move, so their lanes keep only the ground clear (used), not the view
      if (!o.walk) rects.push({ r: screenRect(sp.sx, sp.z, cw, spec.hu * sc), land: !!o.land, tag: spec.tag, mask: o.land ? landMask : null });
    }
    const half = spec => spec.hu * spec.w / spec.h * 0.5;
    // 1 the landmark: always in the very middle of the page, facing straight out
    const L = art.landmark;
    const landMask = await maskOf(L.src);         // its painted outline, for the overlap tests
    if (s.gen !== gen) return;
    const LZ = 4;
    add(L, { sx: 0, z: LZ, x: 0 }, { land: true });
    // 2 the walkers, each once, on their lanes: the longest dry run that keeps clear of the
    // landmark (they walk round it, at its sides or behind its view, never across it)
    const local = art.pieces;
    const walkers = local.filter(p => p.tag === 'p').slice(0, 3).concat(local.filter(p => p.tag === 'a').slice(0, 2));
    const shared = (ppl ? ppl.pieces.filter(p => p.tag === 'p') : []).slice();
    for (let i = shared.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [shared[i], shared[j]] = [shared[j], shared[i]]; }
    walkers.push(...shared.slice(0, Math.max(1, MAX_WALKERS - walkers.length)));
    const lanes = LANES.slice(); for (let i = lanes.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [lanes[i], lanes[j]] = [lanes[j], lanes[i]]; }
    // the longest free run along a lane at depth z: dry, out of the landmark's box (walkers go
    // round it, never behind or in front), inside the view, clear of other lanes
    const laneRun = (z, hw, hu) => {
      let best = null, run = null;
      for (let k = 0; k <= 90; k++) {
        const sx = lerp(-0.96, 0.96, k / 90), ok = !anyUnder(sx, z, hw, isW, 0.8) && !clash(sx, z, hw * 2, hu, 1) && fits(sx * HALF_W, z, hw);
        if (ok && !run) run = [sx, sx]; else if (ok) run[1] = sx;
        if ((!ok || k === 90) && run) { if (!best || run[1] - run[0] > best[1] - best[0]) best = run; run = null; }
      }
      return best;
    };
    walkers.slice(0, MAX_WALKERS).forEach((spec, i) => {
      const hw = Math.min(half(spec), 2);
      // try the walker's own lane first, then every other depth (only some are in view: the
      // front of the place is below the screen, and beside the landmark the room is short)
      const depths = LANE_TRY.slice();
      for (let a = depths.length - 1; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)); [depths[a], depths[b]] = [depths[b], depths[a]]; }
      depths.unshift(lanes[i % lanes.length]);
      let best = null, z = 0;
      for (const z0 of depths) {
        const zz = z0 + (rnd() - 0.5) * 2, b = laneRun(zz, hw, spec.hu);
        if (b && b[1] - b[0] >= MIN_RUN) { best = b; z = zz; break; }
      }
      if (!best) return;
      const x0 = (best[0] + 0.01) * HALF_W, x1 = (best[1] - 0.01) * HALF_W, x = lerp(x0, x1, rnd());
      add(spec, { sx: x / HALF_W, z, x }, { walk: { x, z, x0, x1, dir: rnd() < 0.5 ? 1 : -1, v: (WALK[spec.tag] || 1.4) * (0.85 + rnd() * 0.3), walked: rnd() * 10, pause: 0 } });
      // the lane keeps a narrow strip clear (it used to reserve 2.2 each side: on the crowded
      // sides of a big landmark the lanes took the room the trees needed)
      for (let lx = x0 - 1; lx <= x1 + 1; lx += 1.6) used.push({ x: lx, z, r: 1.3 });
    });
    // 3 bridges across the water, then boats on it
    if (hasWater) local.filter(p => bridgeSet.has(p)).forEach(spec => { const sp = bridgeSpot(half(spec), spec.hu); if (sp) add(spec, sp); });
    // boats: the whole hull on water (canals are narrow: many tries, a smaller boat if need be)
    if (hasWater) local.filter(p => p.tag === 'w').forEach(spec => {
      for (const sc of [1, 0.85, 0.7]) {
        const sp = spot('water', half(spec) * sc, [-44, 22], [-0.96, 0.96], 260, spec.hu * sc);
        if (sp) { add(spec, sp, { flip: rnd() < 0.5, scale: sc }); break; }
      }
    });
    // 4 the place's own pieces, never in the water. Everything that is not a tree goes first,
    // then the bushes and rocks of the biome, and the trees LAST: the many trees only fill the
    // free room that is left, they never take a piece's place.
    const ownPiece = (spec, sc0 = 0.92) => {
      const where = spec.tag === 'l' || spec.tag === 'v' ? 'beside' : 'land';
      // a tree that finds no room tries again smaller (Kyiv's chestnut group is 8.5 wide)
      for (const sc of spec.tag === 't' ? [sc0 + rnd() * 0.16, 0.72, 0.58] : [sc0 + rnd() * 0.16]) {
        const sp = spot(where, half(spec) * sc, [-42, 16], undefined, 160, spec.hu * sc, spec.tag) || spot('land', half(spec) * sc, [-46, 18], undefined, 160, spec.hu * sc, spec.tag);
        if (sp) { add(spec, sp, { flip: rnd() < 0.5, scale: sc }); return; }
      }
    };
    const own = local.filter(p => 'tbrslv'.includes(p.tag) && !bridgeSet.has(p));
    own.filter(p => p.tag !== 't').forEach(spec => ownPiece(spec));
    // 5 shared plants for the biome
    const B = BIOMES[place.biome] || BIOMES.green;
    const plants = k => {
      // a place may choose its own shared trees and their number (place.trees / place.treeN)
      const list = k === 'trees' && place.trees ? place.trees : B[k]; if (!nat || !list.length) return;
      const n = k === 'trees' && place.treeN != null ? place.treeN : B.n[['trees', 'bushes', 'rocks'].indexOf(k)];
      const count = Math.round(n * COUNT * (k === 'trees' ? TREE_K : k === 'bushes' ? BUSH_K : 1));
      for (let i = 0; i < count; i++) {
        const spec = nat.pieces[list[Math.floor(rnd() * list.length)]]; if (!spec) continue;
        // a tree that finds no room tries again a little smaller
        for (const sc of k === 'trees' ? [0.85 + rnd() * 0.3, 0.75, 0.62] : [0.85 + rnd() * 0.3]) {
          const sp = spot('land', spec.hu * spec.w / spec.h * sc * 0.5, [-50, 18], undefined, 60, spec.hu * sc, spec.tag);
          if (sp) { add(spec, sp, { flip: rnd() < 0.5, scale: sc }); break; }
        }
      }
    };
    plants('bushes'); plants('rocks');
    // 6 the trees: the place's own (place.ownTrees of each, default 3; taken in turns so every
    // kind gets its share of the room), then the shared ones
    const ownTrees = own.filter(p => p.tag === 't'), nOwn = Math.max(1, Math.round((place.ownTrees || 3) * COUNT * TREE_K));
    for (let i = 0; i < nOwn; i++) ownTrees.forEach(spec => ownPiece(spec, i < 3 ? 0.92 : 0.8));
    plants('trees');
    await Promise.all(jobs);
    if (s.gen !== gen) return;
    // night extras: a warm halo behind the landmark, the landmark's own light, its effect
    if (s.land) {
      const halo = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).translate(0, 0.5, 0), new THREE.MeshBasicMaterial({ map: HALO, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0, fog: false }));
      halo.scale.set(s.land.w * 1.6, s.land.h * 1.35, 1); halo.position.set(0, -s.land.h * 0.12, -0.3);
      s.land.hinge.add(halo); s.glows.push(halo); halo.userData.k = 0.55;
      if (place.glow) {
        const lit = new THREE.Mesh(cardGeo, new THREE.MeshBasicMaterial({ map: s.land.tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false, opacity: 0, fog: false, color: new THREE.Color(...FLOOD_COL) }));
        lit.scale.copy(s.land.mesh.scale); lit.position.z = 0.03; s.land.hinge.add(lit); s.glows.push(lit); lit.userData.k = FLOOD_K;
      }
      s.fx = makeEffect(place.effect, s);
    }
    s.t = -0.05;
    dirty = true;
  }

  // ---- the landmark's night touch ----
  function makeEffect(kind, s) {
    const L = s.land; if (!kind || !L) return null;
    const parts = [], R2 = rng(77 + s.pos);
    if (kind === 'sparkle') {
      const mat = new THREE.MeshBasicMaterial({ map: STAR, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false, color: 0xffe6a0 });
      for (let i = 0; i < (TIER === 0 ? 12 : 22); i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat);
        const v = 0.08 + R2() * 0.85, u = 0.5 + (R2() * 2 - 1) * lerp(0.42, 0.08, v);
        m.position.set((u - 0.5) * L.w, v * L.h, 0.1); m.visible = false;
        m.userData = { size: (0.9 + R2() * 1.1) * L.h / 27, ph: R2() * 6.28, rate: 3 + R2() * 4 };
        L.hinge.add(m); parts.push(m);
      }
      return { kind, parts, t: 0 };
    }
    if (kind === 'fireworks') {
      const mat = new THREE.MeshBasicMaterial({ map: STAR, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, toneMapped: false });
      const cols = [0xff6a5a, 0xffd36a, 0x8fe3ff, 0xb9ff8f, 0xffffff];
      const bursts = [];
      for (let b = 0; b < 4; b++) {
        const c = new THREE.Vector3((R2() - 0.5) * L.w * 0.9, L.h * (1.05 + R2() * 0.5), 0.2), list = [];
        for (let i = 0; i < 18; i++) {
          const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat.clone()); m.material.color.setHex(cols[(b + i) % cols.length]);
          const a = i / 18 * Math.PI * 2;
          m.userData = { dir: new THREE.Vector2(Math.cos(a), Math.sin(a)) }; m.visible = false;
          L.hinge.add(m); list.push(m);
        }
        bursts.push({ c, list, at: b * 0.7 + R2() * 0.3 });
      }
      return { kind, bursts, t: 0 };
    }
    if (kind === 'petals') {
      const mat = new THREE.MeshBasicMaterial({ map: PETAL, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide });
      for (let i = 0; i < 40; i++) {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(0.7, 0.7), mat);
        m.userData = { x: (R2() - 0.5) * 60, y: 6 + R2() * 18, z: -30 + R2() * 46, ph: R2() * 6.28, sp: 0.6 + R2() * 0.6 };
        m.visible = false; s.group.add(m); parts.push(m);
      }
      return { kind, parts, t: 0 };
    }
    return null;
  }
  function updateEffect(s, dt, n) {
    const fx = s.fx; if (!fx) return false;
    fx.t += dt;
    const on = n > 0.6;
    if (fx.kind === 'sparkle') {
      fx.parts.forEach(m => {
        const d = m.userData, tw = Math.pow(Math.max(0, Math.sin(fx.t * d.rate + d.ph)), 3);
        const k = d.size * (0.25 + tw) * (n > 0.05 ? n : 0);
        m.visible = k > 0.03; m.scale.set(k, k, 1); m.rotation.z = fx.t * 0.6;
      });
      return n > 0.05;
    }
    if (fx.kind === 'fireworks') {
      const L = s.land, cyc = 3.2;
      fx.bursts.forEach(b => {
        const a = ((fx.t - b.at) % cyc + cyc) % cyc, k = clamp(a / 1.4, 0, 1);
        b.list.forEach(m => {
          m.visible = on && a < 1.4;
          if (!m.visible) return;
          const r = L.h * 0.28 * Math.sqrt(k);
          m.position.set(b.c.x + m.userData.dir.x * r, b.c.y + m.userData.dir.y * r - k * k * L.h * 0.08, 0.2);
          const sz = L.h * 0.05 * (1 - k * 0.7); m.scale.set(sz, sz, 1); m.material.opacity = (1 - k) * n;
        });
      });
      return on;
    }
    if (fx.kind === 'petals') {
      fx.parts.forEach(m => {
        const d = m.userData, y = d.y - ((fx.t * d.sp * 2) % 24);
        m.visible = n > 0.05;
        pose(_dummy, (d.x + Math.sin(fx.t * d.sp + d.ph) * 2) / HALF_W, d.z);
        m.position.copy(_dummy.position).addScaledVector(_n.copy(_dummy.position).normalize(), y < 0 ? y + 24 : y);
        m.rotation.set(fx.t * d.sp, fx.t * d.sp * 1.3 + d.ph, 0);
        m.material.opacity = n;
      });
      return n > 0.05;
    }
    return false;
  }
  const _dummy = new THREE.Object3D();

  // ---- walking ----
  function walk(s, it, dt) {
    const w = it.walk;
    if (w.screenRight === undefined) {
      s.group.updateMatrixWorld();
      const at = (sx, z, v) => { const rho = Math.sqrt(R * R - z * z), psi = sx * PSI0; return v.set(rho * Math.sin(psi), rho * Math.cos(psi), z); };
      at(w.x0 / HALF_W, w.z, _w0); s.group.localToWorld(_w0).project(camera);
      at(w.x1 / HALF_W, w.z, _w1); s.group.localToWorld(_w1).project(camera);
      w.screenRight = _w1.x > _w0.x;
    }
    if (w.pause > 0) w.pause -= dt;
    else {
      w.x += w.dir * w.v * dt; w.walked += w.v * dt;
      if (w.x >= w.x1) { w.x = w.x1; w.dir = -1; w.pause = WALK_PAUSE; }
      else if (w.x <= w.x0) { w.x = w.x0; w.dir = 1; w.pause = WALK_PAUSE; }
    }
    pose(it.g, w.x / HALF_W, w.z); it.face.rotation.y = yawFor(w.x / HALF_W, w.z);
    const right = (w.dir > 0) === w.screenRight;
    it.face.scale.x = (it.left ? !right : right) ? 1 : -1;
    it.hinge.position.y = w.pause > 0 ? 0 : Math.abs(Math.sin(w.walked * WALK_STEP * Math.PI)) * WALK_BOB;
  }

  function animateSlot(s, dt) {
    let moving = false;
    if (s.t < -100) return true;                       // still loading: keep drawing
    s.t += dt;
    for (const it of s.items) {
      const k = clamp((s.t - it.delay) / (it === s.land ? LAND_FOLD_T : FOLD_T), 0, 1);
      it.g.visible = s.t >= it.delay;
      if (!it.g.visible) { moving = true; continue; }
      it.hinge.rotation.x = lerp(-Math.PI / 2, -LEAN, popEase(k));
      const kk = clamp(k * 1.25, 0, 1);
      it.shadow.scale.set(it.sw * (0.25 + 0.75 * kk), 1, it.sd * (0.25 + 0.75 * kk));
      if (k < 1) { moving = true; continue; }
      if (it.amp) it.hinge.rotation.z = Math.sin(t * it.rate + it.phase) * it.amp;
      if (it.bob) { it.hinge.position.y = Math.sin(t * 1.3 + it.phase) * 0.12; it.hinge.rotation.z = Math.sin(t * 1.1 + it.phase) * 0.02; }
      if (it.walk) walk(s, it, dt);
    }
    return moving;
  }

  // ---- state ----
  let t = 0, cur = null, curSection = 0, turn = null, amb = 0, dirty = true, tx = 0, ty = 0, globeRot = 0, pos = 0;
  const live = () => slots.find(s => s.active && s.pos === pos) || null;
  const nowPos = () => pos;

  // A turn starts AT ONCE on the click (it used to wait for the place's art to load, and a
  // click during a turn snapped the globe to the end of it: quick clicks jumped and stalled).
  // A click during a turn carries on from where the globe is, a shorter turn that starts at
  // speed (CHAIN_T, ease-out); a third slot keeps the place behind visible while it rolls away.
  async function arrive(section, how) {
    const place = placeOf(section);
    if (how === 'snap') {
      await loadPlace(place);
      [section + 1, section - 1].forEach(k => loadPlace(placeOf(k)));
      slots.forEach(clearSlot);
      populate(slots[0], place, pos);
      globe.rotation.z = globeRot = pos * STEP;
      return;
    }
    const from = pos; pos += how;          // one place onward or back
    const mine = pos;
    // the slot to use: a free one, else the place furthest from here (rolled out of sight)
    const free = slots.find(s => !s.active) || slots.filter(s => s.pos !== from).sort((a, b) => Math.abs(b.pos - mine) - Math.abs(a.pos - mine))[0];
    // going back to a place that is still up (rolling away after a quick
    // forward turn): drop that old copy, or the place stood up twice, its
    // landmark popping up over its own still-standing copy
    slots.forEach(s => { if (s !== free && s.active && s.pos === mine) clearSlot(s); });
    clearSlot(free); free.active = true; free.pos = mine; free.t = -9999;   // claimed (no other click takes it)
    turn = turn
      ? { t: 0, from: globeRot, to: mine * STEP, dur: CHAIN_T, chain: true }
      : { t: 0, from: globeRot, to: mine * STEP, dur: TURN_T, chain: false };
    night.to = 0;                          // every place arrives in daylight
    // the art: two places ahead in the way we go are loaded while this one turns in
    [section + how, section + 2 * how, section - how].forEach(k => loadPlace(placeOf(k)));
    await loadPlace(place);
    if (!free.active || free.pos !== mine) return;          // the slot went to a later click
    const gen0 = (free.gen || 0) + 1;
    populate(free, place, mine, how).then(() => {
      if (free.gen !== gen0 || free.t <= -100) return;
      // the pieces stand up once the turn is past NEXT_RISE_AT (at once if it is over)
      free.t = turn && pos === mine ? -Math.max(0, turn.dur * NEXT_RISE_AT - turn.t) : -0.05;
    });
  }

  function setNight(n) {
    night.v = n;
    tint.setRGB(lerp(1, NIGHT_TINT[0], n), lerp(1, NIGHT_TINT[1], n), lerp(1, NIGHT_TINT[2], n));
    tintL.setRGB(lerp(1, LANDMARK_NIGHT[0], n), lerp(1, LANDMARK_NIGHT[1], n), lerp(1, LANDMARK_NIGHT[2], n));
    slots.forEach(s => {
      if (!s.active) return;
      s.mats.forEach(o => o.m.color.copy(o.k === 2 && s.place && s.place.glow ? tintL : tint));
      s.glows.forEach(g => { g.material.opacity = n * GLOW_K * (g.userData.k || 1) * (0.92 + 0.08 * Math.sin(t * 3 + g.id)); });
    });
    skyMat.uniforms.uNight.value = n;
    moon.material.opacity = n;
    scene.fog.color.set(FOG_DAY).lerp(new THREE.Color(FOG_NIGHT), n);
  }

  function update(dt) {
    t += dt;
    skyMat.uniforms.uTime.value = t;
    let moving = false;
    if (placeCamera()) dirty = true;
    camera.updateMatrixWorld();
    if (turn) {
      turn.t += dt; moving = true;
      const k = clamp(turn.t / turn.dur, 0, 1);
      globeRot = lerp(turn.from, turn.to, turn.chain ? 1 - Math.pow(1 - k, 3) : ease(k));
      globe.rotation.z = globeRot;
      if (turn.t >= turn.dur) {
        globe.rotation.z = globeRot = turn.to;
        slots.forEach(s => { if (s.active && s.pos !== pos) clearSlot(s); });
        const L = live(); if (L) { L.back = 0; solidify(L); }
        turn = null;
      }
    }
    if (night.v !== night.to) {
      const step = dt / NIGHT_T;
      setNight(night.to > night.v ? Math.min(night.to, night.v + step) : Math.max(night.to, night.v - step));
      moving = true;
    } else if (night.v > 0) setNight(night.v);       // the glows flicker gently
    for (const s of slots) {
      if (!s.active) continue;
      if (animateSlot(s, dt)) moving = true;
      if (updateEffect(s, dt, night.v)) moving = true;
    }
    if (!moving) {
      amb += dt;
      if (amb < 1 / AMBIENT_FPS && !dirty) return false;
    }
    amb = 0; dirty = false;
    return true;
  }

  // ---- camera, sky and size ----
  let dist = 60, camKey = '', capNdc = -1;     // capNdc: the caption's top in screen units (-1 = none)
  // Fitted once per screen size: the stage calls this again after every turn
  // and whenever the caption changes height (a longer place name), which
  // moved the camera each time. Same width x height = keep the fit as it is;
  // only a real size change (rotation) fits again.
  let fitKey = '', fitAt = 0;
  function resize(w, h, free = h) {
    // (the first ~1.5 s at a size still settle it: the caption gets laid
    // out and measured a moment after the book opens / the phone turns)
    const key = w + 'x' + h, now = performance.now();
    if (key === fitKey && now - fitAt > 1500) { skyMat.uniforms.uPx.value = renderer.getPixelRatio(); dirty = true; return; }
    if (key !== fitKey) { fitKey = key; fitAt = now; }
    camera.aspect = w / h;
    const tn = Math.tan(CAM_FOV * Math.PI / 360), f = Math.max(0.4, Math.min(1, free / h));
    capNdc = free < h ? 1 - 2 * free / h : -1;
    // a caption at the bottom only pulls the camera back a little (sqrt): further back the
    // little world shows more of its curve and looks too round
    dist = Math.max(FIT_HALF_H / (tn * Math.sqrt(f)), FIT_HALF_W / (tn * camera.aspect));
    skyMat.uniforms.uPx.value = renderer.getPixelRatio();
    // portrait phones: the world is fitted to the width, so it came out small
    // in the lower half with an empty sky above. There it may fill more of the
    // width (the edges of the curve may crop a little) and sits higher.
    const tall = camera.aspect < 1;
    if (tall) dist = Math.max(FIT_HALF_H / (tn * Math.sqrt(f)), FIT_HALF_W * PORTRAIT_FIT / (tn * camera.aspect));
    camera.setViewOffset(w, h, 0, (h - free) / 2 - free * (tall ? PORTRAIT_LOWER : LOWER), w, h);
    scene.fog.near = dist * 1.3; scene.fog.far = dist * 3.4;
    camera.updateProjectionMatrix();
    // the sky quad fills the view just inside the far plane; the moon up and to the right
    const d = 800, hh = Math.tan(CAM_FOV * Math.PI / 360) * d * 1.6, ww = hh * Math.max(camera.aspect, 1) * 1.6;
    sky.position.set(0, 0, -d); sky.scale.set(ww * 2, hh * 2, 1);
    moon.position.set(hh * camera.aspect * 0.55, hh * 0.5, -d + 1); moon.scale.set(hh * 0.2, hh * 0.2, 1);
    camKey = ''; dirty = true;
  }
  function placeCamera() {
    const pitch = CAM_PITCH + ty * 0.03, yaw = tx * 0.06;
    const key = pitch.toFixed(4) + yaw.toFixed(4) + dist.toFixed(2);
    if (key === camKey) return false;
    camKey = key;
    camera.position.set(TARGET[0] + Math.sin(yaw) * Math.cos(pitch) * dist, TARGET[1] + Math.sin(pitch) * dist, TARGET[2] + Math.cos(yaw) * Math.cos(pitch) * dist);
    camera.lookAt(TARGET[0], TARGET[1], TARGET[2]);
    return true;
  }

  function enter(section) {
    curSection = section; t = 0; night.v = night.to = 0; setNight(0);
    arrive(section, 'snap');
  }
  // the page turned: one place onward or back, also across the loop
  function show(section) {
    const N = ORDER.length, d = ((section - curSection) % N + N) % N;
    if (d === 0) return;
    const dir = d <= N / 2 ? 1 : -1;
    curSection = section;
    arrive(section, dir);
  }
  // a tap: day <-> night
  function toggle() { if (turn) return; night.to = night.to > 0.5 ? 0 : 1; dirty = true; }
  // Space / Enter (the engine's picture-activate) toggle here; taps are handled by the
  // listeners below (anywhere but the outer edges), so a pointer-born call is ignored
  function play() { const ev = window.event; if (ev && /^pointer|^mouse|^touch|^click/.test(ev.type || '')) return; toggle(); }
  globeToggle = toggle;

  return {
    scene, camera, enter, show, play, resize, update,
    label: 'A little paper world seen from above, with a famous landmark, trees, people and animals. Tap anywhere (or press Space) to turn day into night and back; the arrow buttons, the arrow keys or a tap at the very left or right edge travel on.',
    get dirty() { return dirty; }, set dirty(v) { dirty = v; },
    tilt(x, y) { tx = clamp(x, -1, 1); ty = clamp(y, -1, 1); }
  };
}

G.register('globe', r => makeGlobe(r));

// ---- taps ------------------------------------------------------------------------------
// On the globe a tap anywhere turns day <-> night, except in the outer EDGE of the screen
// at the left and right, where it turns the page (the engine's own left / right tap). A
// sideways swipe in the middle turns the page too.
// Capture listeners on window: the engine's pointer handlers never see a middle press.
let globeToggle = null, press = null;
const globeUp = () => document.body.classList.contains('book-scene3d') &&
  Array.from(document.querySelectorAll('.obj-host .layer > svg[data-popup3d="globe"]')).some(s => !s.closest('.obj-prerender'));
const onUi = t => !!(t && t.closest && t.closest('button, a, input, .page-nav, .music-btn, .library-btn'));
const inMiddle = x => x > innerWidth * EDGE && x < innerWidth * (1 - EDGE);
window.addEventListener('pointerdown', e => {
  press = null;
  if (!globeToggle || !globeUp() || onUi(e.target) || !inMiddle(e.clientX) || e.button > 0) return;
  press = { x: e.clientX, y: e.clientY, id: e.pointerId };
  e.stopImmediatePropagation();
}, true);
window.addEventListener('pointerup', e => {
  const p = press; press = null;
  if (!p || e.pointerId !== p.id) return;
  e.stopImmediatePropagation();
  const dx = e.clientX - p.x, dy = e.clientY - p.y;
  if (Math.hypot(dx, dy) < 14) { globeToggle(); return; }
  // a sideways swipe turns the page like in the other books (right-to-left
  // = onward), through the page buttons so the engine does the turn
  if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy)) {
    const b = document.querySelector(dx < 0 ? '.page-btn.next' : '.page-btn.prev');
    if (b) b.click();
  }
}, true);
window.addEventListener('pointercancel', () => { press = null; }, true);
})();
