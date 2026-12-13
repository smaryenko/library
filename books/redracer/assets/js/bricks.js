// THE RED RACER: the toy-brick kit (from the approved style preview,
// books/preview/assets/js/lego.js). Parts are built from studded plastic
// bricks, no logos or prints. Part kinds: brick / plate (studs on top; long
// ones are split into real sizes so the seams show), tile (smooth), slope
// (flat row with studs, then a straight slope), curve (curved slope), round,
// tube (bars), wheel (tyre + rim + spokes + hub + nut + sidewall rings), helmet,
// figure (a little brick person). Units: x, z in studs, y and heights in plates
// (3 plates = a brick). window.BRICKS = { kit, buildCar, figure, C, PLATE, ... }.
(function () {
'use strict';
const THREE = window.THREE;

const PLATE = 0.4, STUD_R = 0.3, STUD_H = 0.18, GAP = 0.03, BEVEL = 0.05;
const C = {
  red: '#c91a1f', black: '#1b1b1e', dgrey: '#545a61', lgrey: '#a9aeb3', white: '#f2f1ec', yellow: '#f5c518',
  silver: '#c9ccd1', light: '#ff4a3d', bronze: '#b5732e', visor: '#141418', blue: '#1f5fbf', green: '#2f9a4a',
  orange: '#f08a24', tan: '#d8c08a', skin: '#f5cd3a', asphalt: '#3b3f45', grass: '#4f9a3e', navy: '#21345a'
};

// ---- geometry (cached by shape and size) ------------------------------------------
const GEO = {};
const geo = (key, make) => GEO[key] || (GEO[key] = make());
function boxGeo(w, h, d) {
  return geo(`box:${w}:${h}:${d}`, () => {
    const W = Math.max(0.05, w - GAP), H = Math.max(0.05, h - 0.006), D = Math.max(0.05, d - GAP);
    const r = Math.min(BEVEL, Math.min(W, H, D) * 0.3);
    return new THREE.RoundedBoxGeometry(W, H, D, 2, r);
  });
}
const DIR_ROT = { '+x': 0, '-x': Math.PI, '+z': -Math.PI / 2, '-z': Math.PI / 2 };
function slopeGeo(len, wid, hh, dir, curved) {
  return geo(`slope:${len}:${wid}:${hh}:${dir}:${curved ? 1 : 0}`, () => {
    const L = len - GAP, Wd = wid - GAP, lip = Math.min(0.12, hh * 0.25);
    const flat = curved ? 0 : (len > 1 ? 1 - GAP / 2 : 0);
    const s = new THREE.Shape();
    s.moveTo(0, 0); s.lineTo(L, 0); s.lineTo(L, lip);
    if (curved) for (let i = 1; i <= 14; i++) { const k = i / 14; s.lineTo(L * (1 - k), lip + (hh - lip) * Math.sin(k * Math.PI / 2)); }
    else s.lineTo(flat, hh);
    s.lineTo(0, hh); s.lineTo(0, 0);
    const g = new THREE.ExtrudeGeometry(s, { depth: Wd, bevelEnabled: false, curveSegments: 8 });
    g.translate(-L / 2, -hh / 2, -Wd / 2); g.rotateY(DIR_ROT[dir]); g.computeVertexNormals();
    return g;
  });
}
const cylGeo = (r, h, n = 20) => geo(`cyl:${r}:${h}:${n}`, () => new THREE.CylinderGeometry(r, r, h, n));
const studGeo = () => geo('stud', () => new THREE.CylinderGeometry(STUD_R, STUD_R, STUD_H, 14).translate(0, STUD_H / 2, 0));
function tyreGeo(r, wd) {
  return geo(`tyre:${r}:${wd}`, () => {
    const ri = r * 0.64, h = wd / 2, b = Math.min(0.3, r * 0.18), pts = [new THREE.Vector2(ri, -h)];
    for (let i = 0; i <= 6; i++) { const a = -Math.PI / 2 + (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, -h + b + Math.sin(a) * b)); }
    for (let i = 0; i <= 6; i++) { const a = (i / 6) * Math.PI / 2; pts.push(new THREE.Vector2(r - b + Math.cos(a) * b, h - b + Math.sin(a) * b)); }
    pts.push(new THREE.Vector2(ri, h), new THREE.Vector2(ri, -h));
    const g = new THREE.LatheGeometry(pts, 36); g.rotateX(Math.PI / 2); g.computeVertexNormals();
    return g;
  });
}
const ringGeo = (r0, r1) => geo(`ring:${r0}:${r1}`, () => new THREE.RingGeometry(r0, r1, 36));
const spokeGeo = (len, wd) => geo(`spoke:${len}:${wd}`, () => new THREE.BoxGeometry(len, 0.2, wd).translate(len / 2, 0, 0));
const sphereGeo = r => geo(`sph:${r}`, () => new THREE.SphereGeometry(r, 24, 16));
const visorGeo = r => geo(`visor:${r}`, () => new THREE.SphereGeometry(r * 1.04, 20, 10, Math.PI - 0.95, 1.9, 1.05, 0.62));

// ---- parts --------------------------------------------------------------------------
const T = (x, y, z) => new THREE.Matrix4().makeTranslation(x, y, z);
const RX = a => new THREE.Matrix4().makeRotationX(a), RY = a => new THREE.Matrix4().makeRotationY(a), RZ = a => new THREE.Matrix4().makeRotationZ(a);
const pose = (x, y, z, rx = 0, ry = 0, rz = 0, off = false) => ({ x, y, z, rx, ry, rz, off });
const isInt = v => Math.abs(v - Math.round(v)) < 1e-6;

// part makers. ox, oz: offset of the model (studs); y0: the ground (world y) the model stands on
function kit(ox = 0, oz = 0, y0 = 0) {
  const parts = [];
  const wy = y => y0 + y * PLATE;
  function block(x, z, fx, fz, y, h, c, opts = {}) {
    const hh = h * PLATE, cx = x + fx / 2 + ox, cy = wy(y) + hh / 2, cz = z + fz / 2 + oz;
    const slots = [];
    if (opts.slope) slots.push({ geo: slopeGeo(opts.slope === 'x' ? fx : fz, opts.slope === 'x' ? fz : fx, hh, opts.dir, opts.curved), mat: 'plastic', col: c });
    else if (opts.round) slots.push({ geo: cylGeo(fx / 2 - GAP / 2, hh - 0.006), mat: 'plastic', col: c });
    else slots.push({ geo: boxGeo(fx, hh, fz), mat: 'plastic', col: c });
    if (opts.studs !== false && isInt(fx) && isInt(fz) && !opts.curved) {
      const top = hh / 2;
      if (opts.round) slots.push({ geo: studGeo(), mat: 'plastic', col: c, local: T(0, top, 0) });
      else if (opts.slope) {
        if ((opts.slope === 'x' ? fx : fz) > 1) {
          const ax = opts.dir[1], s = opts.dir[0] === '+' ? -1 : 1, n = ax === 'x' ? fz : fx;
          for (let j = 0; j < n; j++) {
            const across = -n / 2 + j + 0.5, along = s * ((ax === 'x' ? fx : fz) / 2 - 0.5);
            slots.push({ geo: studGeo(), mat: 'plastic', col: c, local: ax === 'x' ? T(along, top, across) : T(across, top, along) });
          }
        }
      } else if (fx * fz <= 64) {
        for (let i = 0; i < fx; i++) for (let j = 0; j < fz; j++)
          slots.push({ geo: studGeo(), mat: 'plastic', col: c, local: T(-fx / 2 + i + 0.5, top, -fz / 2 + j + 0.5) });
      }
    }
    const p = { slots, size: [fx, hh, fz], at: pose(cx, cy, cz), col: c };
    parts.push(p); return p;
  }
  const segs = (len, max) => { const out = []; let r = len; while (r > 0) { const s = Math.min(max, r); out.push(s); r -= s; } return out; };
  function bricks(x, z, fx, fz, y, h, c) {
    if (!isInt(fx) || !isInt(fz)) return block(x, z, fx, fz, y, h, c);
    const longX = fx >= fz, big = h >= 3 ? [4, 2] : [6, 4];
    const mx = longX ? big[0] : big[1], mz = longX ? big[1] : big[0];
    let xx = x, last = null;
    for (const sx of segs(fx, mx)) { let zz = z; for (const sz of segs(fz, mz)) { last = block(xx, zz, sx, sz, y, h, c); zz += sz; } xx += sx; }
    return last;
  }
  return {
    parts, wy,
    brick: bricks,
    tile: (x, z, fx, fz, y, h, c) => block(x, z, fx, fz, y, h, c, { studs: false }),
    slope: (x, z, fx, fz, y, h, c, dir) => block(x, z, fx, fz, y, h, c, { slope: dir[1], dir }),
    curve: (x, z, fx, fz, y, h, c, dir) => block(x, z, fx, fz, y, h, c, { slope: dir[1], dir, curved: true }),
    round: (x, z, d, y, h, c, studs = true) => block(x, z, d, d, y, h, c, { round: true, studs }),
    tube(pts, r, c) {
      const v = pts.map(q => new THREE.Vector3(q[0] + ox, wy(q[1]), q[2] + oz));
      const g = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(v), Math.max(8, pts.length * 8), r, 8, false);
      g.computeBoundingBox();
      const ctr = g.boundingBox.getCenter(new THREE.Vector3()), sz = g.boundingBox.getSize(new THREE.Vector3());
      g.translate(-ctr.x, -ctr.y, -ctr.z);
      const p = { slots: [{ geo: g, mat: 'plastic', col: c }], size: [sz.x, sz.y, sz.z], at: pose(ctr.x, ctr.y, ctr.z), col: c, tube: true };
      parts.push(p); return p;
    },
    wheel(x, z, r, wd, ring) {
      const ri = r * 0.64, rotX = RX(Math.PI / 2);
      const slots = [{ geo: tyreGeo(r, wd), mat: 'rubber', col: C.black }, { geo: cylGeo(ri * 0.99, wd * 0.9, 28), mat: 'plastic', col: C.dgrey, local: rotX }];
      for (const side of [1, -1]) {
        const zf = side * (wd * 0.45 + 0.01);
        for (let k = 0; k < 5; k++) slots.push({ geo: spokeGeo(ri * 0.92, 0.08), mat: 'chrome', col: C.silver, local: T(0, 0, zf).multiply(RZ(k / 5 * Math.PI * 2 + (side > 0 ? 0 : Math.PI / 5))) });
        const ringL = T(0, 0, side * (wd / 2 + 0.006)); if (side < 0) ringL.multiply(RY(Math.PI));
        slots.push({ geo: ringGeo(r * 0.78, r * 0.85), mat: 'plastic', col: ring, local: ringL, ring: true });
        slots.push({ geo: ringGeo(ri * 0.9, ri), mat: 'chrome', col: C.silver, local: T(0, 0, side * (wd * 0.45 + 0.012)).multiply(RY(side > 0 ? 0 : Math.PI)) });
      }
      slots.push({ geo: cylGeo(r * 0.16, wd * 1.02, 12), mat: 'chrome', col: C.silver, local: rotX });
      slots.push({ geo: cylGeo(r * 0.09, wd * 1.1, 6), mat: 'plastic', col: C.red, local: rotX });
      const p = { slots, size: [2 * r, 2 * r, wd], at: pose(x + ox, y0 + r, z + oz), col: C.black, wheel: true, r, wd };
      parts.push(p); return p;
    },
    helmet(x, yWorld, z, r, col = C.yellow) {
      const p = { slots: [{ geo: sphereGeo(r), mat: 'plastic', col }, { geo: visorGeo(r), mat: 'gloss', col: C.visor }],
        size: [2 * r, 2 * r, 2 * r], at: pose(x + ox, yWorld, z + oz), col, helmet: true, r };
      parts.push(p); return p;
    }
  };
}

// ---- the car (the approved preview's red racer, about 280 parts) ----------------------------
// main: the body colour (team colour); the car's nose points to +x, centred on 0, 0
function buildCar(main = C.red, accent = C.white, helmetCol = C.yellow) {
  const K = kit(-15.5, 0, 0);
  const { brick, tile, slope, curve, round, tube, wheel } = K;
  const both = f => { f(1); f(-1); };
  const Z = (z, fz, s) => s > 0 ? z : -(z + fz);
  const D = (d, s) => s > 0 ? d : d === '+z' ? '-z' : d === '-z' ? '+z' : d;
  const { black, dgrey, yellow } = C, red = main, white = accent;
  brick(2, -2, 6, 4, 1, 1, black); brick(8, -2, 6, 4, 1, 1, black); brick(14, -2, 6, 4, 1, 1, black); brick(20, -2, 6, 4, 1, 1, black);
  both(s => { brick(8, Z(2, 3, s), 6, 3, 1, 1, black); brick(14, Z(2, 3, s), 5, 3, 1, 1, black); tile(8, Z(4, 1, s), 6, 1, 2, 1, dgrey); tile(14, Z(4, 1, s), 5, 1, 2, 1, dgrey); });
  for (const z of [-3, -1, 1]) slope(0, z, 2, 2, 1, 2, black, '+x');
  brick(18, -1, 2, 2, 2, 3, red); brick(20, -1, 2, 2, 2, 3, red); slope(20, -1, 2, 2, 5, 2, red, '+x');
  slope(22, -1, 4, 2, 2, 3, red, '+x');
  brick(26, -1, 4, 2, 2, 1, red); tile(26, -1, 2, 2, 3, 1, white); tile(28, -1, 2, 2, 3, 1, red);
  round(30, -0.5, 1, 2, 1, red, false);
  brick(12, -1, 2, 2, 2, 3, red); brick(14, -1, 4, 2, 2, 1, black);
  brick(14, -1, 2, 2, 3, 3, red); brick(14, -1, 2, 2, 6, 1, black);
  tile(16.4, -1, 0.3, 2, 5, 2, black); round(16.2, -0.25, 0.5, 6, 1, yellow, false);
  curve(12, -1, 2, 2, 5, 3, black, '+x');
  K.helmet(15, K.wy(7) + 0.7, 0, 0.74, helmetCol);
  both(s => { brick(12, Z(1, 1, s), 8, 1, 2, 3, red); brick(12, Z(1, 1, s), 5, 1, 5, 3, red); brick(17, Z(1, 1, s), 3, 1, 5, 1, red); curve(17, Z(1, 1, s), 3, 1, 6, 2, red, '+x'); tile(12, Z(1, 1, s), 5, 1, 8, 1, white); });
  tube([[13.3, 8.6, -1.35], [16, 9.6, -1.2], [18.4, 9.8, -0.8], [18.9, 9.6, 0], [18.4, 9.8, 0.8], [16, 9.6, 1.2], [13.3, 8.6, 1.35]], 0.16, black);
  tube([[19.6, 5.8, 0], [19.3, 8, 0], [18.9, 9.6, 0]], 0.16, black);
  both(s => { tube([[17.6, 7.6, 1.9 * s], [17.6, 8.6, 2.7 * s]], 0.08, black); tile(17.1, Z(2.5, 0.9, s), 0.8, 0.9, 8, 2, black); tile(17.9, Z(2.6, 0.7, s), 0.05, 0.7, 8.4, 1, C.silver); });
  both(s => {
    curve(8, Z(2, 2, s), 2, 2, 2, 3, red, '-x'); brick(10, Z(2, 2, s), 6, 2, 2, 3, red); brick(16, Z(2, 2, s), 2, 2, 2, 3, red);
    tile(17.95, Z(2.2, 1.6, s), 0.15, 1.6, 3, 2, black); curve(10, Z(2, 2, s), 8, 2, 5, 2, red, D('+z', s));
    tile(10, Z(3.98, 0.1, s), 8, 0.1, 3, 1, white); tile(18.4, Z(2.4, 0.18, s), 1.8, 0.18, 2, 3, black); tile(18.8, Z(3.4, 0.18, s), 1.4, 0.18, 2, 2, black);
    for (let i = 0; i < 4; i++) tile(8 + i, Z(1, 1, s), 1, 1, 5, 1, dgrey);
    tile(16, Z(2, 2, s), 2, 2, 5, 1, red);
  });
  brick(8, -2, 4, 4, 2, 3, red); brick(2, -1, 6, 2, 2, 3, red);
  both(s => curve(4, Z(1, 1, s), 4, 1, 2, 3, red, '-x'));
  brick(8, -1, 2, 2, 5, 3, red); curve(2, -1, 6, 2, 5, 3, red, '-x');
  brick(10, -1, 2, 2, 5, 3, red); brick(10, -1, 2, 2, 8, 3, red); slope(8, -1, 2, 2, 8, 3, red, '-x');
  tile(11.95, -0.6, 0.12, 1.2, 9, 2, black); tile(10, -1, 2, 2, 11, 1, white); round(10.5, -0.5, 1, 12, 1, yellow);
  tile(3, -0.1, 5, 0.2, 6, 4, white); brick(0, -1, 2, 2, 3, 3, black); tile(-0.25, -0.4, 0.25, 0.8, 4, 1, C.light);
  tube([[1.8, 6.6, 0], [-0.6, 6.9, 0]], 0.28, dgrey);
  tile(0.2, -0.2, 1, 0.4, 6, 6, black); both(s => tile(-1, Z(4, 0.3, s), 3, 0.3, 4, 9, red));
  brick(-1, -4, 3, 8, 10, 1, black); tile(-1, -4, 1.4, 8, 11, 1, red); tile(-1, -4, 2, 8, 6, 1, black);
  brick(27, -5, 4, 10, 1, 1, black);
  both(s => { tile(27, Z(5, 0.3, s), 4, 0.3, 1, 4, black); brick(29, Z(1, 4, s), 2, 4, 2, 1, red); brick(28, Z(1, 4, s), 1, 4, 2, 1, red); brick(28, Z(1, 4, s), 1, 4, 3, 1, red); tile(28, Z(1, 4, s), 1, 4, 4, 1, white); });
  both(s => {
    tube([[21, 5, 1 * s], [24.5, 5.2, 4.0 * s]], 0.12, black); tube([[26, 5, 1 * s], [24.5, 5.2, 4.0 * s]], 0.12, black);
    tube([[21, 3, 1 * s], [24.5, 3.2, 4.0 * s]], 0.12, black); tube([[26, 3, 1 * s], [24.5, 3.2, 4.0 * s]], 0.12, black);
    tube([[23, 3.4, 1 * s], [24.5, 5.0, 3.8 * s]], 0.09, black);
    tube([[3, 5.5, 1.6 * s], [5, 6, 4 * s]], 0.12, black); tube([[7, 5.5, 1.6 * s], [5, 6, 4 * s]], 0.12, black);
    tube([[3, 2.5, 1.6 * s], [5, 3.2, 4 * s]], 0.12, black); tube([[7, 2.5, 1.6 * s], [5, 3.2, 4 * s]], 0.12, black);
    tile(24, Z(3.6, 0.4, s), 1, 0.4, 3, 2, black); tile(4.5, Z(3.6, 0.4, s), 1, 0.4, 3, 3, black);
  });
  both(s => wheel(24.5, 5.1 * s, 1.6, 2.2, C.red));
  both(s => wheel(5, 5.3 * s, 1.85, 2.6, C.red));
  both(s => {
    tile(27.85, Z(1, 4, s), 0.15, 4, 4, 2, black); tile(29.2, Z(4.3, 0.15, s), 1.8, 0.15, 2, 2, black); tile(29.2, Z(2.6, 0.15, s), 1.8, 0.15, 2, 1, black);
    tile(27, Z(4.5, 0.5, s), 1, 0.5, 4, 1, red); slope(25, Z(1, 1, s), 1, 1, 3, 2, red, D('+z', s)); round(25.4, Z(1.05, 0.4, s), 0.4, 5, 1, black, false);
    tile(13, Z(0.75, 0.25, s), 3, 0.25, 5, 3, black);
    tube([[14.9, 6.4, 0.85 * s], [15.8, 6.0, 0.75 * s], [16.3, 6.2, 0.6 * s]], 0.14, red);
    round(16.15, Z(0.35, 0.4, s), 0.4, 5.9, 1, black, false); round(16.5, Z(0.8, 0.3, s), 0.3, 6.6, 1, black, false);
    tile(17.85, Z(2, 2, s), 0.15, 2, 5, 0.5, black); tile(17.85, Z(3.8, 0.2, s), 0.15, 0.2, 2, 3, black);
    for (let i = 0; i < 2; i++) tile(16 + i, Z(2.2, 0.8, s), 1, 0.8, 6, 0.4, dgrey);
    tile(16.5, Z(4.05, 0.15, s), 1.5, 0.15, 5, 2, black); tile(19.5, Z(2.9, 0.12, s), 1, 0.12, 2, 2, black);
    tile(18.6, Z(2.6, 0.12, s), 2, 0.12, 0.4, 0.6, black); tile(18.8, Z(3.3, 0.12, s), 1.6, 0.12, 0.4, 0.6, black); tile(8, Z(3.3, 0.12, s), 0.12, 1.7, 2, 1, black);
    tile(0.2, Z(0.5, 0.3, s), 1, 0.3, 6, 6, black);
    for (let i = 0; i < 3; i++) tile(-0.8, Z(4.3, 0.05, s), 2.6, 0.05, 6 + i * 1.2, 0.3, black);
    tile(-1, Z(4, 0.3, s), 3, 0.3, 13, 0.3, white); tile(4.3, Z(3.35, 0.2, s), 1.4, 0.2, 6, 1, black); tile(4.3, Z(3.35, 0.2, s), 1.4, 0.2, 7.2, 0.6, black);
    tube([[5, 3.3, 1.6 * s], [5, 5.8, 3.8 * s]], 0.09, black); tube([[24.6, 4.2, 1 * s], [24.6, 4.4, 3.9 * s]], 0.07, black);
    tile(20, Z(0.6, 0.4, s), 2, 0.4, 7, 0.4, white); tile(8, Z(1.95, 0.1, s), 2, 0.1, 5, 0.6, yellow);
  });
  tile(1.8, -4, 0.2, 8, 11, 1, white); tile(0.3, -0.15, 0.6, 0.3, 11, 1.5, black); tile(11.2, -0.8, 0.3, 1.6, 13, 1, black);
  tube([[9, 8.6, 0.6], [9, 10.6, 0.6]], 0.05, black); tile(1.6, -0.6, 0.4, 1.2, 6, 2, dgrey); tile(-0.35, -0.6, 0.1, 1.2, 3.8, 1.4, black); tile(22, -0.5, 2, 1, 2, 0.4, yellow);
  return K.parts;
}

// ---- a little brick person (about 4.6 studs tall), standing at 0, 0, facing +x ---------------
function figure(suit = C.red, hat = C.black, o = {}) {
  const K = kit(0, 0, 0), parts = K.parts;
  const P = (slots, at, size) => { const p = { slots, at, size, col: suit }; parts.push(p); return p; };
  const box = (w, h, d, c, x, y, z) => ({ geo: boxGeo(w, h, d), mat: 'plastic', col: c, local: T(x, y, z) });
  // legs and hips
  P([box(0.78, 1.55, 0.95, o.legs || C.black, 0, 0.78, -0.4), box(0.78, 1.55, 0.95, o.legs || C.black, 0, 0.78, 0.4), box(0.8, 0.35, 1.6, o.legs || C.black, 0, 1.7, 0)], pose(0, 0, 0), [1, 2, 1.6]);
  // torso, arms, hands
  const torso = [box(0.85, 1.35, 1.7, suit, 0, 2.55, 0), box(0.9, 0.3, 0.35, C.white, 0.02, 2.7, 0.3),
    { geo: cylGeo(0.22, 1.05, 10), mat: 'plastic', col: suit, local: T(0.15, 2.55, 1.0).multiply(RX(0.15)) },
    { geo: cylGeo(0.22, 1.05, 10), mat: 'plastic', col: suit, local: T(0.15, 2.55, -1.0).multiply(RX(-0.15)) },
    { geo: cylGeo(0.2, 0.25, 10), mat: 'plastic', col: C.skin, local: T(0.2, 1.95, 1.05) },
    { geo: cylGeo(0.2, 0.25, 10), mat: 'plastic', col: C.skin, local: T(0.2, 1.95, -1.05) }];
  P(torso, pose(0, 0, 0), [1, 3, 2]);
  // head and helmet or cap
  const head = [{ geo: cylGeo(0.48, 0.95, 18), mat: 'plastic', col: C.skin, local: T(0, 3.75, 0) },
    { geo: sphereGeo(0.56), mat: 'plastic', col: hat, local: T(0, 4.15, 0) },
    { geo: boxGeo(0.12, 0.28, 0.5), mat: 'gloss', col: C.visor, local: T(0.48, 3.85, 0) }];
  if (o.helmet) head.push({ geo: visorGeo(0.56), mat: 'gloss', col: C.visor, local: T(0, 4.0, 0) });
  P(head, pose(0, 0, 0), [1, 1.5, 1]);
  return parts;
}

window.BRICKS = { THREE, PLATE, STUD_H, C, kit, buildCar, figure, pose, boxGeo, cylGeo, studGeo, T, RX, RY, RZ };
})();
