// THE RED RACER: one toy-brick world (three.js, hosted by the shared
// assets/js/webgl-stage.js as kind 'redracer'). A garage, a long race track
// with a start gantry, a chicane, a pit lane with garages, a finish gantry
// with a chequered flag and a podium, all laid out along x. Each page is a
// camera position (or the driver's seat) and a set-up of the cars. Space /
// Enter / a tap (world.forward) plays that page's action, the next one turns
// the page: build the car, the start lights, the start, the first corner, the
// worn tyres and the pit entry, the pit stop, the overtake (new tyres), the
// overtake from the driver's seat, the finish, the podium. Cars keep a car length apart in
// a lane and pull out to a lane of their own to pass (CAR_L / CAR_W, LANE).
// Every part is an instance of one InstancedMesh per shape (bricks.js). Whole
// cars and figures are "actors": a matrix that their parts follow.
// Tune by eye: the named constants below and the PAGES table.
(function () {
'use strict';
const G = window.WEBGL_STAGE, THREE = G.THREE, TIER = G.TIER, DK = window.DRAWKIT, B = window.BRICKS;
const { clamp, lerp, ease, easeOut, rng } = DK;
const { C, PLATE, kit, buildCar, figure, pose } = B;

// ---- tune by eye -------------------------------------------------------------
const KEY_I = 2.3, ENV_I = 0.6, HEMI_I = 0.35, ROUGH = 0.24;
const SUN_DIR = new THREE.Vector3(-0.45, 0.8, 0.5).normalize();
const SKY = '#cfe6f2', GRASS = '#5aa646';
const CAM_FOV = 26, COCKPIT_FOV = 58, FLY_T = 1.8;
const STEP_T = 0.8, STEP_SPREAD = 2.6, ARC = 3.0;       // the car building itself
const PILE_R = 11, PILE_SINK = 0.82;
// A car is 32 studs long and about 13 wide: two side by side need 30 studs of track,
// and cars in a line keep CAR_GAP between their centres so they never overlap.
const CAR_L = 32, CAR_W = 13.2, CAR_GAP = 38;
const TRACK = { x0: 60, x1: 700, w: 20 };              // the track: x range, half width (studs)
const LANE = 9;                                        // the two racing lines: z = +-LANE
// the pit lane: a wide lane behind the pit wall, the garages behind it (open to the lane)
// (the garages are 17 deep and 16 plates high: a parked car, 13.2 wide and 14 plates high, fits inside)
const PIT = { x0: 372, x1: 580, z0: -45, z1: -27, mid: -36, box: 470, wall: -24, gFront: -49, gBack: -66 };
const GARAGE_H = 16;
const GANTRY_X = 198, FINISH_X = 610, CHICANE_X = 340;
const GRID = [[166, -LANE], [146, LANE], [126, -LANE], [106, LANE]];   // hero, blue, green, yellow
const GARAGE = [-30, 0], PODIUM = [748, 0];
const LIGHT_OFF = '#3a1414', LIGHT_ON = '#ff2a1a', RING = C.red, RING_WORN = '#77797c';

// ---- materials and instancing --------------------------------------------------------
function makeWorld(renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  scene.fog = new THREE.Fog(SKY, 260, 700);
  const camera = new THREE.PerspectiveCamera(CAM_FOV, 1, 0.5, 1500);
  const sun = new THREE.DirectionalLight(0xfff3e0, KEY_I);
  sun.castShadow = TIER > 0;
  sun.shadow.mapSize.set(TIER > 1 ? 2048 : 1024, TIER > 1 ? 2048 : 1024);
  Object.assign(sun.shadow.camera, { left: -55, right: 55, top: 55, bottom: -55, near: 5, far: 260 });
  sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.03; sun.shadow.radius = 4;
  scene.add(sun, sun.target, new THREE.HemisphereLight(0xffffff, 0x8a9a7a, HEMI_I));
  scene.environment = G.env(renderer); scene.environmentIntensity = ENV_I;
  const MATS = {
    plastic: new THREE.MeshStandardMaterial({ roughness: ROUGH, metalness: 0 }),
    rubber: new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0 }),
    chrome: new THREE.MeshStandardMaterial({ roughness: 0.28, metalness: 0.9 }),
    gloss: new THREE.MeshStandardMaterial({ roughness: 0.06, metalness: 0.1 })
  };

  // the studded green base under everything: one plane with a stud texture (no stud geometry)
  {
    const c = G.canvas(64, 64), x = c.getContext('2d');
    x.fillStyle = GRASS; x.fillRect(0, 0, 64, 64);
    x.fillStyle = 'rgba(0,0,0,0.22)'; x.beginPath(); x.arc(35, 35, 19, 0, Math.PI * 2); x.fill();
    x.fillStyle = '#62b04d'; x.beginPath(); x.arc(32, 32, 19, 0, Math.PI * 2); x.fill();
    x.fillStyle = 'rgba(255,255,255,0.18)'; x.beginPath(); x.arc(27, 27, 9, 0, Math.PI * 2); x.fill();
    const t = G.texture(c, { repeat: [1400, 300] });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(1400, 300).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, roughness: 0.6 }));
    ground.position.set(350, 0, 0); ground.receiveShadow = true; scene.add(ground);
  }

  const parts = [], actors = [];
  // lift: cars and figures stand on one-plate floors (asphalt, garage, pit lane, podium square)
  const actor = (name, lift = 0) => { const a = { name, lift, m: new THREE.Matrix4(), parts: [], x: 0, y: 0, z: 0, yaw: 0, roll: 0, pitch: 0 }; actors.push(a); return a; };
  const own = (a, list) => list.forEach(p => { p.actor = a; p.cur = Object.assign({}, p.at); a.parts.push(p); parts.push(p); });
  const statics = list => list.forEach(p => { p.actor = null; p.cur = Object.assign({}, p.at); parts.push(p); });

  // ---- the cars, figures and sets ----
  const hero = actor('hero', PLATE); own(hero, buildCar(C.red, C.white, C.yellow));
  const rivals = [['blue', C.blue, C.white], ['green', C.green, C.yellow], ['yellow', C.yellow, C.black]].map(([n, c, a]) => {
    const r = actor(n, PLATE); own(r, buildCar(c, a, C.white)); return r;
  });
  const [blue, green, yellow] = rivals;
  const crew = [];
  for (let i = 0; i < 6; i++) { const f = actor('crew' + i, PLATE); own(f, figure(C.red, C.black)); crew.push(f); }
  const driver = actor('driver', PLATE); own(driver, figure(C.red, C.yellow, { helmet: true, legs: C.red }));

  // the hero's parts: their pile (page 1) in the car's own frame
  (function pile() {
    const RP = rng(11), CELL = 0.5, N = Math.ceil(PILE_R * 2.6 / CELL), half = N * CELL / 2, hgt = new Float32Array(N * N);
    const gauss = () => { let s = 0; for (let i = 0; i < 4; i++) s += RP(); return (s - 2) / 0.58; };
    hero.parts.slice().sort((a, b) => (b.size[0] * b.size[2]) - (a.size[0] * a.size[2]) + (RP() - 0.5) * 6).forEach(p => {
      let fx = p.size[0], fz = p.size[2], hy = p.size[1], rx = 0, rz = 0;
      if (p.wheel) { fx = fz = 2 * p.r; hy = p.wd; rx = Math.PI / 2; }
      else if (!p.helmet) { const big = Math.max(fx, fz), tip = (RP() - 0.5) * (big > 3 ? 0.25 : 0.9); if (RP() < 0.5) rx = tip; else rz = tip; hy = hy * Math.cos(Math.abs(tip)) + Math.min(big, 3) * Math.sin(Math.abs(tip)); }
      const yaw = RP() * Math.PI * 2;
      const px = clamp(gauss() * PILE_R * 0.42, -PILE_R, PILE_R), pz = clamp(gauss() * PILE_R * 0.32, -PILE_R * 0.8, PILE_R * 0.8);
      const c = Math.cos(yaw), s = Math.sin(yaw), cells = [];
      for (let u = -fx / 2; u <= fx / 2 + 1e-6; u += CELL * 0.7) for (let v = -fz / 2; v <= fz / 2 + 1e-6; v += CELL * 0.7) {
        const gx = Math.floor((px + u * c - v * s + half) / CELL), gz = Math.floor((pz + u * s + v * c + half) / CELL);
        if (gx >= 0 && gz >= 0 && gx < N && gz < N) cells.push(gz * N + gx);
      }
      let base = 0; cells.forEach(k => { base = Math.max(base, hgt[k]); }); base *= PILE_SINK;
      cells.forEach(k => { hgt[k] = Math.max(hgt[k], base + hy); });
      p.pile = pose(px, B.STUD_H + base + hy / 2, pz, rx, yaw, rz);
    });
  })();

  // the track and everything round it (static)
  const lights = [], flag = [];
  (function sets() {
    const K = kit(0, 0, 0);
    const { brick, tile, round } = K;
    // garage
    tile(GARAGE[0] - 26, -18, 52, 36, 0, 1, '#9aa5ad');
    for (let x = -26; x < 26; x += 4) { brick(GARAGE[0] + x, -18, 4, 1, 1, 3, C.white); brick(GARAGE[0] + x, -18, 4, 1, 4, 3, x % 8 === 0 ? C.red : C.white); brick(GARAGE[0] + x, -18, 4, 1, 7, 3, C.white); }
    for (let z = -17; z < 14; z += 4) { brick(GARAGE[0] - 26, z, 1, 4, 1, 3, C.white); brick(GARAGE[0] - 26, z, 1, 4, 4, 3, C.white); }
    brick(GARAGE[0] - 22, -16, 6, 3, 1, 9, C.red); brick(GARAGE[0] - 22, -16, 6, 3, 10, 1, C.dgrey);        // tool chest
    for (let i = 0; i < 3; i++) for (let k = 0; k < 3; k++) round(GARAGE[0] + 14 + i * 4, -15, 3, 1 + k * 3, 3, C.black);   // tyre stacks
    // the track: asphalt, white edges, red and white kerbs
    for (let x = TRACK.x0; x < TRACK.x1; x += 16) tile(x, -TRACK.w, 16, TRACK.w * 2, 0, 1, C.asphalt);
    for (let x = TRACK.x0; x < TRACK.x1; x += 16) { tile(x, -TRACK.w + 0.6, 16, 0.4, 1, 0.2, C.white); tile(x, TRACK.w - 1, 16, 0.4, 1, 0.2, C.white); }
    for (let x = TRACK.x0; x < TRACK.x1; x += 2) { const c = (x / 2) % 2 ? C.red : C.white; tile(x, TRACK.w, 2, 1.5, 0, 1.4, c); tile(x, -TRACK.w - 1.5, 2, 1.5, 0, 1.4, c); }
    // the grid boxes and the start line
    GRID.forEach(([x, z]) => { tile(x + 17, z - 7.5, 0.6, 15, 1, 0.2, C.white); tile(x + 12, z - 7.5, 5, 0.4, 1, 0.2, C.white); tile(x + 12, z + 7.1, 5, 0.4, 1, 0.2, C.white); });
    for (let i = 0; i < TRACK.w * 2; i++) for (let j = 0; j < 2; j++) tile(GANTRY_X - 4 + j, -TRACK.w + i, 1, 1, 1, 0.25, (i + j) % 2 ? C.black : C.white);
    // the start gantry with five lights
    const gantry = (x, h) => {
      for (const z of [-TRACK.w - 4, TRACK.w + 2]) for (let y = 0; y < h; y += 3) brick(x, z, 2, 2, y, 3, C.dgrey);
      brick(x - 1, -TRACK.w - 4, 4, TRACK.w * 2 + 8, h, 2, C.dgrey);
    };
    gantry(GANTRY_X, 33);
    // five light boxes; the lamps face the grid (-x), where the drivers and the camera are
    for (let i = 0; i < 5; i++) {
      const z = -8 + i * 4;
      brick(GANTRY_X, z - 1, 2, 2, 27, 6, C.black);
      lights.push(round(GANTRY_X - 1.25, z - 0.6, 1.2, 30, 1, LIGHT_OFF, false));
      lights.push(round(GANTRY_X - 1.25, z - 0.6, 1.2, 28, 1, LIGHT_OFF, false));
    }
    // the chicane: kerbs into the track, gravel and tyre walls outside
    for (let i = 0; i < 10; i++) {
      tile(CHICANE_X - 24 + i * 2, -TRACK.w, 2, 4, 1, 1.2, i % 2 ? C.red : C.white);
      tile(CHICANE_X + 6 + i * 2, TRACK.w - 4, 2, 4, 1, 1.2, i % 2 ? C.red : C.white);
    }
    // on the pit side the gravel and tyres stop where the pit lane starts (they overlapped its
    // floor: z-fighting and a tyre wall standing in the lane)
    for (let x = CHICANE_X - 40; x < CHICANE_X + 40; x += 8) { tile(x, TRACK.w + 1.5, 8, 6, 0, 1, C.tan); if (x + 8 <= PIT.x0) tile(x, -TRACK.w - 7.5, 8, 6, 0, 1, C.tan); }
    for (let x = CHICANE_X - 40; x < CHICANE_X + 40; x += 3) { round(x, TRACK.w + 8, 3, 0, 3, x % 6 ? C.black : C.red); if (x + 3 <= PIT.x0) round(x, -TRACK.w - 11, 3, 0, 3, x % 6 ? C.black : C.white); }
    // the pit lane, pit wall, pit box, garages
    // the lane runs from the track edge back to the garages; the pit wall starts only after the
    // entry (the car is fully in the lane by then)
    for (let x = PIT.x0; x < PIT.x1; x += 16) tile(x, PIT.gFront, 16, -TRACK.w - 1.5 - PIT.gFront, 0, 1, '#5b6068');
    for (let x = PIT.x0 + 76; x < PIT.x1 - 8; x += 4) brick(x, PIT.wall, 4, 1, 0, 6, x % 8 ? C.lgrey : C.white);
    tile(PIT.box - 20, PIT.z0 + 0.5, 40, 0.5, 1, 0.2, C.yellow); tile(PIT.box - 20, PIT.z1 - 1, 40, 0.5, 1, 0.2, C.yellow);
    const gd = PIT.gFront - PIT.gBack;
    [[PIT.box - 60, C.blue], [PIT.box - 20, C.red], [PIT.box + 20, C.green]].forEach(([x, c]) => {
      // walls stand ON the floor plate (not through it: their outer faces flickered with its edge);
      // the front fascia hangs just outside the side walls (inside them it shared their front
      // faces and flickered at every garage corner)
      const H = GARAGE_H;
      tile(x, PIT.gBack, 40, gd, 0, 1, '#7d848c');
      for (let i = 0; i < 40; i += 4) { brick(x + i, PIT.gBack, 4, 1, 1, H - 5, C.white); brick(x + i, PIT.gBack, 4, 1, H - 4, 4, c); }
      for (let z = PIT.gBack + 1; z < PIT.gFront; z += 4) { const d = Math.min(4, PIT.gFront - z); brick(x, z, 1, d, 1, H - 1, C.lgrey); brick(x + 39, z, 1, d, 1, H - 1, C.lgrey); }
      tile(x, PIT.gBack, 40, gd, H, 1, c); tile(x, PIT.gFront, 40, 0.6, H - 4, 4, c);
    });
    // the finish gantry with a chequered flag board
    gantry(FINISH_X, 36);
    // the board hangs right under the beam (the beam's underside is at 36 plates; it used to float below it)
    for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) flag.push({ p: tile(FINISH_X + 0.4, -6 + i, 1.2, 1, 27.2 + j * 2.2, 2.2, (i + j) % 2 ? C.black : C.white), i, j });
    for (let x = 0; x < 2; x++) for (let i = 0; i < TRACK.w * 2; i++) tile(FINISH_X - 1 + x, -TRACK.w + i, 1, 1, 1, 0.25, (i + x) % 2 ? C.black : C.white);
    // the podium square and the stands
    tile(PODIUM[0] - 30, -20, 60, 54, 0, 1, '#9aa5ad');
    // the stands behind the podium in the colours of the Italian flag: green, white, red (left to right as seen)
    for (let x = PODIUM[0] - 24; x < PODIUM[0] + 24; x += 4) for (let k = 0; k < 3; k++) brick(x, -26 - k * 3, 4, 3, k * 3, 3, x < PODIUM[0] - 8 ? C.green : x < PODIUM[0] + 8 ? C.white : C.red);
    statics(K.parts);
  })();
  // the podium and trophy: built on the last page (their pile in front of them)
  const podium = actor('podium');
  (function () {
    const K = kit(0, 0, 0), { brick, tile, round, tube } = K;
    brick(-3, -3, 6, 6, 1, 3, C.white); brick(-3, -3, 6, 6, 4, 3, C.white); tile(-3, -3, 6, 6, 7, 1, C.yellow);
    brick(-9, -3, 6, 6, 1, 3, C.white); tile(-9, -3, 6, 6, 4, 1, C.lgrey);
    brick(3, -3, 6, 6, 1, 2, C.white); tile(3, -3, 6, 6, 3, 1, C.bronze);
    tile(-3, 2.9, 6, 0.15, 2, 1, C.red); tile(-9, 2.9, 6, 0.15, 2, 1, C.red); tile(3, 2.9, 6, 0.15, 1.5, 1, C.red);
    const R2 = rng(41);
    K.parts.forEach(p => { p.pile = pose((R2() - 0.5) * 16, 0.6 + R2() * 0.8, 9 + R2() * 6, 0, R2() * 6, 0); });
    own(podium, K.parts);
  })();
  // the trophy: its own actor, so the winner can hold it (in the driver's hands it follows him).
  // Base at 0, 0; the handles point along z, to the driver's hands.
  const cup = actor('cup');
  (function () {
    const K = kit(0, 0, 0), { round, tube } = K;
    round(-0.8, -0.8, 1.6, 0, 1, C.yellow, false); round(-0.3, -0.3, 0.6, 1, 2, C.yellow, false);
    round(-0.8, -0.8, 1.6, 3, 2, C.yellow, false); round(-0.9, -0.9, 1.8, 5, 1, C.yellow, false);
    tube([[0, 3.4, 0.75], [0, 4.0, 1.15], [0, 4.7, 0.85]], 0.1, C.yellow); tube([[0, 3.4, -0.75], [0, 4.0, -1.15], [0, 4.7, -0.85]], 0.1, C.yellow);
    own(cup, K.parts);
  })();
  // confetti: little plates that rain down on the last page
  const confetti = actor('confetti');
  (function () {
    const K = kit(0, 0, 0), R2 = rng(5), cols = [C.red, C.yellow, C.blue, C.green, C.white, C.orange];
    for (let i = 0; i < (TIER === 0 ? 40 : 80); i++) {
      const p = K.tile(-0.5, -0.5, 1, 1, 0, 0.5, cols[i % cols.length]);
      p.fall = { x: (R2() - 0.5) * 30, z: (R2() - 0.5) * 20, y0: 20 + R2() * 14, sp: 4 + R2() * 5, rot: R2() * 9, at: R2() * 1.6 };
    }
    own(confetti, K.parts);
  })();

  // ---- instancing ----
  // Moving parts (cars, figures, podium, cup, confetti, the flag) and still ones (the track and
  // everything round it) get SEPARATE instanced meshes: one moving car used to mark the shared
  // stud / brick meshes of the whole world dirty, so every frame of an action re-sent all their
  // thousands of matrices to the GPU (slow on iPads). Now only the small moving meshes are re-sent.
  flag.forEach(f => { f.p.dyn = true; });
  const groups = new Map();
  parts.forEach(p => p.slots.forEach(s => {
    const k = s.geo.uuid + '|' + s.mat + '|' + (p.actor || p.dyn ? 'd' : 's');
    if (!groups.has(k)) groups.set(k, { geo: s.geo, mat: s.mat, slots: [] });
    groups.get(k).slots.push(s);
  }));
  const meshes = [], col = new THREE.Color();
  groups.forEach((g, key) => {
    const im = new THREE.InstancedMesh(g.geo, MATS[g.mat], g.slots.length);
    g.slots.forEach((s, i) => { s.im = im; s.idx = i; im.setColorAt(i, col.set(s.col)); });
    im.frustumCulled = false; im.castShadow = im.receiveShadow = true;
    // the moving ones are rewritten often: tell the GPU driver so
    if (key.endsWith('|d')) im.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(im); meshes.push(im);
  });
  const _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), ONE = new THREE.Vector3(1, 1, 1);
  const _M = new THREE.Matrix4(), _m = new THREE.Matrix4(), _P = new THREE.Matrix4();
  const touched = new Set();
  function place(p) {
    const a = p.cur;
    _e.set(a.rx, a.ry, a.rz, 'YXZ'); _q.setFromEuler(_e); _v.set(a.x, a.y, a.z);
    _P.compose(_v, _q, ONE);
    if (p.actor) _M.multiplyMatrices(p.actor.m, _P); else _M.copy(_P);
    for (const s of p.slots) { s.im.setMatrixAt(s.idx, s.local ? _m.multiplyMatrices(_M, s.local) : _M); touched.add(s.im); }
  }
  function setColour(p, c, pred) { p.slots.forEach(s => { if (!pred || pred(s)) { s.im.setColorAt(s.idx, col.set(c)); s.im.instanceColor.needsUpdate = true; } }); }
  function moveActor(a, x, y, z, yaw = 0, roll = 0, pitch = 0) {
    a.x = x; a.y = y; a.z = z; a.yaw = yaw; a.roll = roll; a.pitch = pitch;
    _e.set(pitch, yaw, roll, 'YXZ'); _q.setFromEuler(_e); a.m.compose(_v.set(x, y + a.lift, z), _q, ONE);
    a.parts.forEach(place);
  }
  function flush() { touched.forEach(m => { m.instanceMatrix.needsUpdate = true; }); touched.clear(); }
  // out of sight until their page: the driver, the confetti; the podium stands built on its square
  confetti.parts.forEach(p => { p.cur = pose(0, -40, 0); });
  moveActor(driver, 9999, -80, 0); moveActor(cup, 9999, -80, 0); moveActor(confetti, PODIUM[0], 0, 0); moveActor(podium, PODIUM[0], 0, 0);
  rivals.forEach(r => moveActor(r, 9999, -80, 0)); crew.forEach(f => moveActor(f, 9999, -80, 0));
  parts.forEach(place);

  // ---- page helpers ----
  const HIDE = [9999, -80, 0];
  const ROAD_Y = PLATE;                       // the top of the asphalt (a one-plate floor)
  const lightsOn = n => lights.forEach((p, i) => setColour(p, Math.floor(i / 2) < n ? LIGHT_ON : LIGHT_OFF));
  const tyres = c => hero.parts.filter(p => p.wheel).forEach(p => setColour(p, c, s => s.ring));
  // the built car with new tyres (pages that want worn ones set them after this)
  const built = () => { hero.parts.forEach(p => { p.cur = Object.assign({}, p.at); }); tyres(RING); };
  const heroHelmet = hero.parts.find(p => p.helmet);
  const smooth = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
  const GAR_Z = (PIT.gFront + PIT.gBack) / 2 + 1;   // a car parked in its garage
  function parkRivals() {                            // in their own garages, off the pit lane
    moveActor(blue, PIT.box - 40, 0, GAR_Z); moveActor(green, PIT.box + 40, 0, GAR_Z); moveActor(yellow, ...HIDE);
  }
  // the crew: around the car in the pit box (on), or waiting inside the red garage (off).
  // A figure faces +x at yaw 0; facing = (cos yaw, -sin yaw) in x, z.
  const CREW_ON = [[20, 0, Math.PI], [-21, 0, 0], [9, 9.5, Math.PI / 2], [9, -9.5, -Math.PI / 2], [-10.5, 9.5, Math.PI / 2], [-10.5, -9.5, -Math.PI / 2]];
  function crewAt(on) {
    crew.forEach((f, i) => {
      if (on) { const [dx, dz, yaw] = CREW_ON[i]; moveActor(f, PIT.box + dx, 0, PIT.mid + dz, yaw); }
      else moveActor(f, PIT.box - 10 + (i % 3) * 10 + (i > 2 ? 5 : 0), 0, i > 2 ? GAR_Z - 3 : GAR_Z + 2, -Math.PI / 2);
    });
  }
  function reattach() {                         // loose bricks from the first corner go back on the blue car
    blue.parts.forEach(p => { if (p.loose) { p.actor = blue; p.loose = null; p.cur = Object.assign({}, p.at); } });
  }
  const looseList = blue.parts.filter(p => !p.wheel && !p.tube && p.at.x > 11 && Math.abs(p.at.z) > 3.5 && p.at.y < 2).slice(0, 4);
  function detach(p) {                          // a brick flies off the car: from the car's frame to the world
    _e.set(p.cur.rx, p.cur.ry, p.cur.rz, 'YXZ'); _q.setFromEuler(_e);
    _M.multiplyMatrices(blue.m, _P.compose(_v.set(p.cur.x, p.cur.y, p.cur.z), _q, ONE));
    const pos = new THREE.Vector3(), q = new THREE.Quaternion(), sc = new THREE.Vector3(); _M.decompose(pos, q, sc);
    const e = new THREE.Euler().setFromQuaternion(q, 'YXZ');
    p.actor = null; p.cur = pose(pos.x, pos.y, pos.z, e.x, e.y, e.z);
    const R2 = rng(p.at.x * 13 + p.at.z * 7);
    // it lands lying flat on its thinnest side, on top of the asphalt (was: centre at 0.3, half sunk)
    const [sx, sy, sz] = p.size, thin = Math.min(sx, sy, sz);
    const rest = thin === sy ? { rx: 0, rz: 0 } : thin === sz ? { rx: Math.PI / 2, rz: 0 } : { rx: 0, rz: Math.PI / 2 };
    rest.y = ROAD_Y + thin / 2;
    p.loose = { from: Object.assign({}, p.cur), rest, vx: 6 + R2() * 6, vz: (p.at.z > 0 ? 1 : -1) * (9 + R2() * 5), vy: 9 + R2() * 4, spin: 4 + R2() * 6, t: 0 };
  }

  // a path through the chicane (x along, z across); cars follow it in single file
  const CHI_A = 9;
  const chicaneZ = x => { const u = (x - (CHICANE_X - 40)) / 80; return u <= 0 || u >= 1 ? 0 : -Math.sin(u * Math.PI * 2) * CHI_A; };
  function drive(a, x, zBase) {
    const z = zBase + chicaneZ(x), dz = chicaneZ(x + 2) - chicaneZ(x - 2);
    moveActor(a, x, 0, z, -Math.atan2(dz, 4));
  }
  // an overtake: `slow` drives on in lane zIn; the hero comes up behind it in the same lane,
  // pulls out to zOut while the two are side by side (never closer than a car length in x
  // while in the same lane), and back in ahead. dx: hero x minus the slow car's x.
  // xs(t): the slow car's x; pass(t): dx. The lane change is spread over 20 studs of dx, and the
  // heading comes from the hero's real world motion (x and z a moment later), capped so the car
  // never turns sideways (the old fixed "* 6 / 4" slope swung it by up to 75 degrees).
  const MAX_YAW = 0.3;
  function overtake(slow, xs, zIn, zOut, pass, t) {
    const side = d => 1 - smooth(CAR_L + 2, CAR_L + 22, Math.abs(d));
    const at = u => { const dx = pass(u); return [xs(u) + dx, lerp(zIn, zOut, side(dx))]; };
    const [x, z] = at(t), [x2, z2] = at(t + 0.05);
    moveActor(slow, xs(t), 0, zIn);
    moveActor(hero, x, 0, z, clamp(-Math.atan2(z2 - z, Math.max(0.01, x2 - x)), -MAX_YAW, MAX_YAW));
  }
  function grid() {
    [hero, blue, green, yellow].forEach((a, i) => moveActor(a, GRID[i][0], 0, GRID[i][1]));
    crewAt(false);
  }
  const gridGo = d => [hero, blue, green, yellow].forEach((a, i) => moveActor(a, GRID[i][0] + d * [1, 0.95, 0.9, 0.86][i], 0, GRID[i][1]));
  function flyLoose(t) {
    looseList.forEach(p => {
      const L = p.loose; if (!L) return;
      const s = Math.max(0, t - 2.3), g = 22, R = L.rest;
      const land = (L.vy + Math.sqrt(L.vy * L.vy + 2 * g * Math.max(0, L.from.y - R.y))) / g;
      if (s < land) p.cur = pose(L.from.x + L.vx * s, L.from.y + L.vy * s - g * s * s / 2, L.from.z + L.vz * s, L.from.rx + L.spin * s, L.from.ry + L.spin * s * 0.7, L.from.rz);
      else p.cur = pose(L.from.x + L.vx * land, R.y, L.from.z + L.vz * land, R.rx, L.from.ry + L.spin * land * 0.7, R.rz);
      place(p);
    });
  }
  // the pit entry: from the right racing line into the lane, then along it to the box
  const pitZ = x => x < PIT.x0 ? -LANE : lerp(-LANE, PIT.mid, smooth(PIT.x0, PIT.x0 + 60, x));
  const TOP_Y = 7 * PLATE;                      // the top step (the driver stands one plate up already)
  const P0 = PODIUM[0];

  // ---- the pages: camera, set-up, action ----
  // cam: { t: target, d: direction, dist } or 'cockpit'; act(k, t): k = 0..1 of the action, t its seconds
  const PAGES = [
    { // 1 the garage: the pile clicks together
      cam: { t: [GARAGE[0], 2, 0], d: [0.45, 0.62, 0.86], dist: 72 }, dur: STEP_SPREAD + STEP_T * 1.3,
      setup() { moveActor(hero, GARAGE[0], 0, 0); hero.parts.forEach(p => { p.cur = Object.assign({}, p.pile); p.delay = 0; }); parkRivals(); crewAt(false); lightsOn(0); tyres(RING); },
      start() {
        const R = rng(31); let maxY = 0;
        hero.parts.forEach(p => { maxY = Math.max(maxY, p.at.y); });
        hero.parts.forEach(p => { p.delay = clamp(p.at.y / maxY, 0, 1) * STEP_SPREAD * 0.75 + R() * STEP_SPREAD * 0.25; p.dur = STEP_T * (0.85 + R() * 0.3); p.arc = ARC * (0.7 + R() * 0.6); });
      },
      act(k, t) {
        hero.parts.forEach(p => {
          const q = clamp((t - p.delay) / p.dur, 0, 1), a = p.pile, b = p.at, e = easeOut(q), er = ease(q);
          p.cur = pose(lerp(a.x, b.x, e), lerp(a.y, b.y, e) + p.arc * Math.sin(Math.PI * q), lerp(a.z, b.z, e), lerp(a.rx, b.rx, er), lerp(a.ry, b.ry, er), lerp(a.rz, b.rz, er));
          place(p);
        });
      }
    },
    { // 2 the grid: two columns, staggered; five red lights come on one by one, then go out
      // the lights come on quicker: one every 0.45 s, all five by 1.8 s, out at 2.8 s
      cam: { t: [150, 5, 0], d: [-0.62, 0.5, 0.72], dist: 118 }, dur: 4.4,
      setup() { built(); grid(); lightsOn(0); },
      act(k, t) { const n = t < 2.8 ? Math.min(5, Math.floor(t / 0.45) + 1) : 0; lightsOn(n); const go = clamp((t - 2.8) / 1.6, 0, 1); gridGo(go * go * 10); }
    },
    { // 3 the driver's view: lights out, go!
      cam: 'cockpit', fov: COCKPIT_FOV, dur: 6,
      setup() { built(); grid(); lightsOn(5); },
      act(k, t) { lightsOn(t < 0.8 ? 5 : 0); const s = Math.max(0, t - 0.8); gridGo(s * s * 4.2); }
    },
    { // 4 the first corner: through the chicane in single file; the blue car clips the kerb and loses bricks
      cam: { t: [CHICANE_X + 10, 2, 0], d: [0.05, 0.92, 0.4], dist: 205 }, dur: 6,
      setup() { built(); reattach(); crewAt(false); lightsOn(0); this.act(0, 0); },
      act(k, t) {
        const x = CHICANE_X - 70 + t * 26;
        drive(hero, x + CAR_GAP, 0); drive(blue, x, 2.5); drive(green, x - CAR_GAP, 0); drive(yellow, x - CAR_GAP * 2, 0);
        if (t > 2.3) looseList.forEach(p => { if (!p.loose) detach(p); });
        flyLoose(t);
      }
    },
    { // 5 worn-out tyres: the red stripes wear away, into the pit lane (the blue car's bricks are back on)
      cam: { t: [420, 2, -18], d: [0.55, 0.72, 0.6], dist: 140 }, dur: 6,
      setup() { built(); reattach(); parkRivals(); crewAt(true); tyres(RING); this.act(0, 0); },
      act(k, t) {
        const w = clamp(t / 1.6, 0, 1);
        tyres('#' + new THREE.Color(RING).lerp(new THREE.Color(RING_WORN), w).getHexString());
        const u = clamp((t - 1.4) / 4.4, 0, 1), e = 1 - Math.pow(1 - u, 2);
        const x = lerp(320, PIT.box, e), z = pitZ(x);
        moveActor(hero, x, 0, z, clamp(-Math.atan2(pitZ(x + 1) - z, 1), -0.6, 0.6));
        // the rear man waits beside the lane (he stood in the car's path) and steps in once it has stopped
        const [dx, , yaw] = CREW_ON[1];
        moveActor(crew[1], PIT.box + dx, 0, PIT.mid - 12 * (1 - smooth(5.0, 5.8, t)), yaw);
      }
    },
    { // 6 the pit stop: jack up, four wheels off and on, jack down
      cam: { t: [PIT.box, 2, PIT.mid], d: [0.32, 0.6, 0.9], dist: 66 }, dur: 4.4,
      setup() { built(); parkRivals(); crewAt(true); tyres(RING_WORN); moveActor(hero, PIT.box, 0, PIT.mid); },
      act(k, t) {
        const lift = t < 0.4 ? t / 0.4 : t < 3.6 ? 1 : Math.max(0, 1 - (t - 3.6) / 0.4);
        const off = t < 0.6 ? 0 : t < 1.6 ? (t - 0.6) : t < 2.2 ? 1 : t < 3.2 ? 1 - (t - 2.2) : 0;
        if (t > 1.9) tyres(RING);
        moveActor(hero, PIT.box, lift * 1.2, PIT.mid);
        hero.parts.filter(p => p.wheel).forEach(p => { p.cur = pose(p.at.x, p.at.y - off * 0.6, p.at.z + Math.sign(p.at.z) * off * 3, 0, 0, 0); place(p); });
        crew.slice(2).forEach((f, i) => { const [dx, dz, yaw] = CREW_ON[i + 2]; moveActor(f, PIT.box + dx, 0, PIT.mid + dz + Math.sign(dz) * off * 1.2, yaw); });
      }
    },
    { // 7 the overtake, from the side, on new tyres: the red car slips past the blue one
      cam: { follow: true, t: [0, 2, 0], d: [0.08, 0.38, 1], dist: 92 }, dur: 5,
      setup() { built(); reattach(); crewAt(false); moveActor(green, ...HIDE); moveActor(yellow, ...HIDE); this.act(0, 0); },
      act(k, t) {
        const pass = u => lerp(-CAR_L - 24, CAR_L + 26, ease(clamp((u - 0.4) / 4.2, 0, 1)));
        overtake(blue, u => 430 + u * 12, 4, -11, pass, t);
      }
    },
    { // 8 back on track, from the driver's seat: the green car's wing comes closer and closer, then past.
      // Only an overtake, no line crossed: on the straight after the chicane, the hero x 387..569
      // (nose 585), clear of the start line (196) and the finish line (609).
      cam: 'cockpit', fov: COCKPIT_FOV, dur: 5.5,
      setup() { built(); tyres(RING); crewAt(false); parkRivals(); moveActor(blue, ...HIDE); moveActor(yellow, ...HIDE); this.act(0, 0); },
      act(k, t) {
        const pass = u => lerp(-CAR_L - 26, CAR_L + 26, ease(clamp((u - 0.8) / 4.2, 0, 1)));
        overtake(green, u => 445 + u * 12, -4, 11, pass, t);
      }
    },
    { // 9 the finish: the chequered flag waves, the red car crosses the line
      cam: { t: [FINISH_X, 5, 0], d: [-0.62, 0.42, 0.78], dist: 110 }, dur: 5,
      setup() { built(); tyres(RING); crewAt(false); parkRivals(); moveActor(green, ...HIDE); this.act(0, 0); },
      act(k, t) {
        const v = Math.max(0, 1 - t / 4.6);
        moveActor(hero, FINISH_X - 60 + (1 - v * v) * 120 * 0.9 + t * 4, 0, 0);
        // a gentle ripple: each column swings as one, the bottom more than the top (fixed at the beam),
        // no per-tile tilt (that sheared the board into a saw-tooth with gaps)
        flag.forEach(f => { const sway = (3.5 - f.j) / 3.5; f.p.cur = Object.assign({}, f.p.at, { x: f.p.at.x + Math.sin(t * 6 - f.i * 0.45) * 0.6 * sway * Math.min(1, t) }); place(f.p); });
      }
    },
    { // 10 the podium: bricks fly in, the driver gets out, climbs to the top and lifts the trophy, confetti
      cam: { t: [P0, 5, 6], d: [0.3, 0.5, 0.9], dist: 92 }, dur: 9.4,
      setup() {
        built(); tyres(RING);
        moveActor(hero, P0 - 4, 0, 25.5, 0.12);   // clear of the podium's pile (it reaches z 18)
        heroHelmet.cur = pose(0, -40, 0);          // the driver has got out: no second helmet in the car
        moveActor(podium, P0, 0, 0); podium.parts.forEach(p => { p.cur = Object.assign({}, p.pile); place(p); });
        moveActor(cup, ...HIDE);
        moveActor(driver, P0 + 16, 0, 19, 2.39);
        moveActor(confetti, P0, 0, 0); confetti.parts.forEach(p => { p.cur = pose(0, -40, 0); place(p); });
      },
      act(k, t) {
        podium.parts.forEach((p, i) => {
          const q = clamp((t - i * 0.08) / 0.8, 0, 1), a = p.pile, b = p.at, e = easeOut(q);
          p.cur = pose(lerp(a.x, b.x, e), lerp(a.y, b.y, e) + 4 * Math.sin(Math.PI * q), lerp(a.z, b.z, e), 0, lerp(a.ry, b.ry, e), 0); place(p);
        });
        // the trophy flies onto the front of the top step once he is up there (before, his jump
        // passed through it)
        const c = clamp((t - 4.9) / 0.9, 0, 1), cupStep = [P0, 8 * PLATE, 1.7];
        // the driver walks from the car to the podium, jumps to the top, turns to face us
        const w = ease(clamp((t - 2.6) / 1.3, 0, 1)), j = clamp((t - 4.0) / 0.8, 0, 1);
        if (j <= 0) moveActor(driver, lerp(P0 + 16, P0, w), Math.abs(Math.sin(w * Math.PI * 5)) * 0.25 * (w < 1 ? 1 : 0), lerp(19, 6.5, w), 2.39);
        else moveActor(driver, P0, Math.sin(Math.PI * j) * 3 + j * TOP_Y, lerp(6.5, -1, j), lerp(2.39, Math.PI * 1.5, j));
        // then he picks the trophy up: from the step into his hands, in front of his chest
        // (1.4 in front of him: the cup is 0.9 round and his chest reaches 0.43, at 1.0 it went into him)
        const h = ease(clamp((t - 6.0) / 0.7, 0, 1));
        const hand = [driver.x, driver.y + driver.lift + 1.1 + h * 0.4, driver.z + 1.4];
        if (c <= 0) moveActor(cup, ...HIDE);
        else if (h <= 0) moveActor(cup, lerp(P0 + 4, cupStep[0], c), lerp(0.6, cupStep[1], c) + 3 * Math.sin(Math.PI * c), lerp(13, cupStep[2], c), -Math.PI / 2);
        else moveActor(cup, lerp(cupStep[0], hand[0], h), lerp(cupStep[1], hand[1], h), lerp(cupStep[2], hand[2], h), driver.yaw);
        confetti.parts.forEach(p => {
          const f = p.fall, s = t - 6.5 - f.at;
          p.cur = s < 0 ? pose(0, -40, 0) : pose(f.x + Math.sin(s * 2 + f.rot) * 1.5, Math.max(0.3, f.y0 - s * f.sp), f.z, s * f.rot, s * 2, s * f.rot * 0.7); place(p);
        });
      }
    }
  ];

  // ---- state, camera ----
  let page = 0, actT = -1, played = false, dirty = true, tx = 0, ty = 0, fly = null, aspect = 1, free = 1;
  const camPos = new THREE.Vector3(), camTgt = new THREE.Vector3();
  function camFor(i) {
    const P = PAGES[i];
    if (P.cam === 'cockpit') {
      const eye = new THREE.Vector3(-0.6, 4.9, 0).applyMatrix4(hero.m), look = new THREE.Vector3(40, 2.4, 0).applyMatrix4(hero.m);
      return { pos: eye, tgt: look, fov: P.fov };
    }
    const c = P.cam, tgt = new THREE.Vector3(...c.t);
    if (c.follow) tgt.add(new THREE.Vector3(hero.x, 0, hero.z));
    const d = new THREE.Vector3(...c.d).normalize();
    d.applyAxisAngle(new THREE.Vector3(0, 1, 0), tx * 0.08); d.y = Math.max(0.2, d.y + ty * 0.04); d.normalize();
    const k = aspect < 1 ? 1.25 / Math.max(0.55, aspect) : 1;
    return { pos: tgt.clone().addScaledVector(d, c.dist * k / Math.max(0.6, free)), tgt, fov: CAM_FOV };
  }
  function applyCam(c) {
    camera.position.copy(c.pos); camera.lookAt(c.tgt);
    // the haze starts beyond what this shot looks at: on portrait screens the
    // camera stands much further back (wide shots past 400 units), inside the
    // fixed fog, and the whole picture was washed out as if under an overlay
    const cd = c.pos.distanceTo(c.tgt);
    scene.fog.near = Math.max(260, cd + 80); scene.fog.far = Math.max(700, cd * 2.6);
    if (camera.fov !== c.fov) { camera.fov = c.fov; camera.updateProjectionMatrix(); }
    camPos.copy(c.pos); camTgt.copy(c.tgt);
    sun.position.copy(c.tgt).addScaledVector(SUN_DIR, 150); sun.target.position.copy(c.tgt);
  }
  function setPage(i, instant) {
    page = i; actT = -1; played = false;
    PAGES[i].setup(); parts.forEach(place);
    const to = camFor(i);
    if (instant) { applyCam(to); fly = null; }
    else fly = { t: 0, fromP: camPos.clone(), fromT: camTgt.clone(), fromF: camera.fov };
    dirty = true;
  }
  function update(dt) {
    let moving = false;
    if (actT >= 0) {
      actT += dt; moving = true;
      const P = PAGES[page], k = clamp(actT / P.dur, 0, 1);
      P.act(k, Math.min(actT, P.dur));
      if (actT >= P.dur) actT = -1;
    }
    const to = camFor(page);
    if (fly) {
      fly.t += dt; moving = true;
      const k = ease(clamp(fly.t / FLY_T, 0, 1));
      applyCam({ pos: fly.fromP.clone().lerp(to.pos, k), tgt: fly.fromT.clone().lerp(to.tgt, k), fov: lerp(fly.fromF, to.fov, k) });
      if (fly.t >= FLY_T) fly = null;
    } else if (moving || dirty || PAGES[page].cam === 'cockpit' || PAGES[page].cam.follow) applyCam(to);
    flush();
    const r = moving || dirty; dirty = false;
    return r;
  }
  function resize(w, h, f = h) {
    aspect = w / h; free = Math.max(0.4, Math.min(1, f / h));
    camera.aspect = aspect;
    // portrait: a little lower, centred in the space above the caption
    camera.setViewOffset(w, h, 0, (h - f) / 2 + f * (aspect < 1 ? -0.06 : 0.03), w, h);
    camera.updateProjectionMatrix(); dirty = true;
    if (!fly) applyCam(camFor(page));
  }
  function play() {
    const P = PAGES[page];
    P.setup(); if (P.start) P.start();
    parts.forEach(place);
    actT = 0; played = true;
  }
  // one Space (or tap, Enter, arrow, next button) at a time, as in the other one-world books:
  // the first plays this page's action, the next turns the page (also while it still plays)
  function forward() { if (played) return false; play(); return true; }

  return {
    scene, camera, resize, update, play, forward, back: () => false,
    enter(section) { setPage(section, true); },
    show(section) { setPage(section, false); },
    label: 'A toy-brick world: a red racing car, a race track with a start gantry, a pit lane and a podium. Space or a tap plays what happens on each page; the next one turns the page.',
    get dirty() { return dirty; }, set dirty(v) { dirty = v; },
    tilt(x, y) { tx = clamp(x, -1, 1); ty = clamp(y, -1, 1); if (!fly && PAGES[page].cam !== 'cockpit') { applyCam(camFor(page)); dirty = true; } }
  };
}

G.register('redracer', r => makeWorld(r));
})();
