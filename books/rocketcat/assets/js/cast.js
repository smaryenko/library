// ROCKET CAT: the cast. The cat (from the approved style preview) and her three
// friends: the mouse (grey, round glasses, a pencil), the dog (brown, floppy
// ears, a red collar) and the bird (small, blue). Same ink, cel shading and
// halftone as everything else. Every character stands with its feet on 0, 0
// and faces the reader; heads are centred on 0, 0.
//   COMIC.cat(pose, expr, look, o)    poses: bat, sit, bust, stand, wave, float, jump
//   COMIC.mouse / dog / bird(pose, expr, look, o)   poses: stand, wave, float, bust
//   COMIC.face(who, expr, look)      just the head (for the rocket's portholes)
//   expr: happy | surprised | worried | determined   look: [x, y] -1..1
(function (root) {
'use strict';
const K = root.COMIC, { C, INK, brush, part, circlePts, smoothPath, P, f1, id } = K;
const mirror = pts => pts.map(([x, y]) => [-x, y]);

// ---- eyes and brows (shared) ----
function eye(ex, ey, expr, look, sz = 1, lid = C.fur, irisC = C.iris) {
  if (expr === 'happy') return brush([[ex - 13 * sz, ey + 3 * sz], [ex, ey - 8 * sz], [ex + 13 * sz, ey + 3 * sz]], 5.5 * sz);
  const big = expr === 'surprised', rx = (big ? 16 : 14) * sz, ry = (big ? 19 : 17) * sz;
  let s = part(circlePts(ex, ey, rx, ry, 18), '#fff', '#dfe6ea', { shade: 0.5 * sz, lw: 3 });
  const ir = (big ? 7.5 : 10) * sz, ix = ex + look[0] * (rx - ir - 2) * 0.7, iy = ey + look[1] * (ry - ir - 2) * 0.7;
  if (irisC) {
    s += `<circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir)}" fill="${irisC}" stroke="${INK}" stroke-width="1.8"/>`;
    s += `<ellipse cx="${f1(ix)}" cy="${f1(iy)}" rx="${f1((big ? 3 : 4.6) * sz)}" ry="${f1((big ? 3.6 : 7.4) * sz)}" fill="${INK}"/>`;
  } else s += `<circle cx="${f1(ix)}" cy="${f1(iy)}" r="${f1(ir * 0.75)}" fill="${INK}"/>`;
  s += `<circle cx="${f1(ix - ir * 0.4)}" cy="${f1(iy - ir * 0.45)}" r="${f1(ir * 0.32)}" fill="#fff"/><circle cx="${f1(ix + ir * 0.35)}" cy="${f1(iy + ir * 0.35)}" r="${f1(ir * 0.14)}" fill="#fff"/>`;
  if (expr === 'determined') {
    const cid = id('e');
    s += `<clipPath id="${cid}"><ellipse cx="${ex}" cy="${ey}" rx="${rx}" ry="${ry}"/></clipPath>`;
    s += `<g clip-path="url(#${cid})"><polygon points="${P([[ex - rx - 2, ey - ry - 2], [ex + rx + 2, ey - ry - 2], [ex + rx + 2, ey - 4 + (ex < 0 ? 4 : -2)], [ex - rx - 2, ey - 4 + (ex < 0 ? -2 : 4)]])}" fill="${lid}"/></g>`;
    s += brush([[ex - rx - 2, ey - 4 + (ex < 0 ? -2 : 4)], [ex + rx + 2, ey - 4 + (ex < 0 ? 4 : -2)]], 5, { start: 0.1, end: 0.1 });
  }
  return s;
}
function brows(expr, x = 22, y = -10, k = 1) {
  const B = {
    happy: [[[-34, -32], [-22, -37], [-11, -33]], [[11, -33], [22, -37], [34, -32]]],
    surprised: [[[-36, -36], [-23, -44], [-10, -38]], [[10, -38], [23, -44], [36, -36]]],
    worried: [[[-35, -27], [-22, -31], [-10, -38]], [[10, -38], [22, -31], [35, -27]]],
    determined: [[[-36, -36], [-22, -31], [-9, -24]], [[9, -24], [22, -31], [36, -36]]]
  }[expr] || [];
  return B.map(b => brush(b.map(([px, py]) => [px * x / 22 * k, (py + 10) * k + y]), 5.5 * k)).join('');
}
function mouth(expr, y = 22, k = 1, nose = true) {
  const m = (pts, w) => brush(pts.map(([x, yy]) => [x * k, yy * k + y - 22 * k]), w * k);
  if (expr === 'happy') return `<path d="M${f1(-15 * k)} ${f1(y - 1 * k)} Q0 ${f1(y + 4 * k)} ${f1(15 * k)} ${f1(y - 1 * k)} Q${f1(12 * k)} ${f1(y + 18 * k)} 0 ${f1(y + 19 * k)} Q${f1(-12 * k)} ${f1(y + 18 * k)} ${f1(-15 * k)} ${f1(y - 1 * k)}Z" fill="${C.mouth}" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` +
    `<path d="M${f1(-8 * k)} ${f1(y + 12 * k)} Q0 ${f1(y + 8 * k)} ${f1(8 * k)} ${f1(y + 12 * k)} Q${f1(6 * k)} ${f1(y + 18 * k)} 0 ${f1(y + 18.5 * k)} Q${f1(-6 * k)} ${f1(y + 18 * k)} ${f1(-8 * k)} ${f1(y + 12 * k)}Z" fill="${C.tongue}"/>`;
  if (expr === 'surprised') return part(circlePts(0, y + 8 * k, 7 * k, 9 * k, 12), C.mouth, null, { lw: 2.4 });
  if (expr === 'worried') return m([[-13, 30], [-6, 26], [0, 29], [6, 26], [13, 30]], 3);
  return m([[0, 22], [-8, 26], [-13, 23]], 2.8) + m([[0, 22], [10, 27], [19, 20]], 3.2);
}

// ---- the cat (from the preview) ----
const HEAD = [[0, -48], [24, -46], [44, -36], [56, -18], [60, 0], [67, 11], [58, 16], [65, 26], [50, 30], [44, 40], [24, 48], [0, 50],
  [-24, 48], [-44, 40], [-50, 30], [-65, 26], [-58, 16], [-67, 11], [-60, 0], [-56, -18], [-44, -36], [-24, -46]];
function catHead(expr = 'happy', look = [0.3, -0.2], o = {}) {
  let s = '';
  [1, -1].forEach(k => {
    const ear = [[20, -40], [42, -78], [50, -80], [58, -30]].map(([x, y]) => [x * k, y]);
    s += part(ear, C.fur, C.furD, { d: `M${P(ear.slice(0, 1))} L${P(ear.slice(1))}Z`, weight: 2.4 });
    s += `<polygon points="${P([[28, -40], [44, -68], [50, -40]].map(([x, y]) => [x * k, y]))}" fill="${C.ear}"/>`;
  });
  const stripes = brush([[-10, -47], [-8, -35]], 5, { fill: C.stripe }) + brush([[0, -49], [0, -31]], 6, { fill: C.stripe }) + brush([[10, -47], [8, -35]], 5, { fill: C.stripe }) +
    [1, -1].map(k => brush([[56 * k, -6], [42 * k, -3]], 5, { fill: C.stripe }) + brush([[60 * k, 7], [46 * k, 8]], 5, { fill: C.stripe })).join('');
  s += part(HEAD, C.fur, C.furD, { inner: stripes, weight: 3.6 });
  s += part([[-25, 20], [-17, 9], [0, 11], [17, 9], [25, 20], [21, 33], [8, 37], [0, 35], [-8, 37], [-21, 33]], C.white, C.whiteD, { lw: 2.4, shade: 0.5 });
  s += eye(-22, -10, expr, look) + eye(22, -10, expr, look) + brows(expr);
  s += `<path d="M-7 8 Q0 6 7 8 Q4 14 0 17 Q-4 14 -7 8Z" fill="${C.nose}" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/>` + brush([[0, 17], [0, 22]], 2.4) + mouth(expr);
  [1, -1].forEach(k => { s += brush([[26 * k, 19], [60 * k, 12]], 1.8) + brush([[27 * k, 24], [62 * k, 25]], 1.8) + brush([[26 * k, 29], [56 * k, 36]], 1.8); });
  if (o.helmet) s += helmet(78);
  return s;
}
// a glass space helmet over a head of radius r
function helmet(r) {
  return `<circle cx="0" cy="-4" r="${r}" fill="${C.helmet}" opacity="0.32" stroke="${INK}" stroke-width="3"/>` + brush([[-r * 0.6, -r * 0.45], [-r * 0.25, -r * 0.8]], 8, { fill: '#fff', op: 0.85 }) +
    `<path d="M${-r * 0.8} ${r * 0.55} Q0 ${r * 0.85} ${r * 0.8} ${r * 0.55}" fill="none" stroke="#9aa0a8" stroke-width="8"/>`;
}
function scarf(y, w, flap) {
  let s = part([[-w, y - 8], [0, y - 12], [w, y - 8], [w + 2, y + 8], [0, y + 12], [-w - 2, y + 8]], C.scarf, C.scarfD, { weight: 2.4 });
  if (flap) s += part(flap, C.scarf, C.scarfD, { weight: 2.4, inner: brush([flap[0], flap[2]], 3, { fill: '#fff', op: 0.6 }) });
  return s;
}
// a generic standing body for the cat and friends: col / colD fur, belly colour; arms 'down' | 'wave' | 'up' | 'out'
function body(col, colD, belly, bellyD, o = {}) {
  const fur = (pts, extra = {}) => part(pts, col, colD, Object.assign({ weight: 3 }, extra));
  const W = o.w || 1, arms = o.arms || 'down';
  let s = '';
  if (o.tail) s += o.tail;
  // far arm
  if (arms === 'up' || arms === 'out') s += fur([[-22 * W, -100], [-10 * W, -98], [-54 * W, arms === 'up' ? -150 : -110], [-60 * W, arms === 'up' ? -140 : -98]]);
  else s += fur([[-24 * W, -104], [-12 * W, -98], [-30 * W, -60], [-44 * W, -60], [-38 * W, -80]]);
  // legs
  s += fur([[-26 * W, -50], [-8 * W, -50], [-14 * W, -8], [-34 * W, -8]]) + fur([[6 * W, -50], [28 * W, -50], [26 * W, -8], [8 * W, -8]]);
  s += fur(circlePts(-26 * W, -7, 19 * W, 9, 14), { shade: 0.6 }) + fur(circlePts(22 * W, -7, 21 * W, 9, 14), { shade: 0.6 });
  // torso and belly
  s += fur([[-38 * W, -42], [-32 * W, -92], [-12 * W, -120], [16 * W, -120], [36 * W, -94], [40 * W, -44], [22 * W, -20], [-24 * W, -20]]);
  s += part([[-6 * W, -112], [14 * W, -112], [22 * W, -82], [10 * W, -50], [-8 * W, -56], [-14 * W, -88]], belly, bellyD, { shade: 0.7, lw: 2.6 });
  if (o.stripes) s += o.stripes;
  // near arm
  if (arms === 'wave') s += `<g class="${o.armCls || ''}">` + fur([[12, -104], [28, -114], [64, -152], [54, -166], [6, -122]].map(([x, y]) => [x * W, y]), { d: smoothPath([[12, -104], [28, -114], [64, -152], [54, -166], [6, -122]].map(([x, y]) => [x * W, y]), true) }) + fur(circlePts(62 * W, -162, 13, 11, 12, -0.7)) + `</g>`;
  else if (arms === 'up' || arms === 'out') s += fur([[22 * W, -100], [10 * W, -98], [54 * W, arms === 'up' ? -150 : -110], [60 * W, arms === 'up' ? -140 : -98]]);
  else s += fur([[24 * W, -104], [12 * W, -98], [30 * W, -60], [44 * W, -60], [38 * W, -80]]);
  if (o.collar) s += o.collar;
  return s;
}
function cat(pose, expr, look, o = {}) {
  let s = '', neck = [2, -164], tilt = o.tilt || 0;
  const fur = (pts, extra = {}) => part(pts, C.fur, C.furD, Object.assign({ weight: 3 }, extra));
  const tail = brush([[-30, -46], [-68, -66], [-84, -112], [-66, -150], [-52, -156]], 24, { fill: INK, start: 0.02, end: 0.18 }) + brush([[-30, -46], [-68, -66], [-84, -112], [-66, -150], [-52, -156]], 17, { fill: C.fur, start: 0.02, end: 0.2 }) +
    brush([[-74, -96], [-86, -100]], 4, { fill: C.stripe }) + brush([[-78, -126], [-88, -122]], 4, { fill: C.stripe });
  const stripes = brush([[-30, -70], [-18, -66]], 4, { fill: C.stripe }) + brush([[-32, -54], [-20, -50]], 4, { fill: C.stripe });
  if (pose === 'bat') {
    s += tail;
    s += fur([[-24, -104], [-12, -98], [-30, -60], [-44, -60], [-40, -74]], { d: smoothPath([[-24, -104], [-12, -98], [-28, -64], [-44, -60], [-38, -80]], true) }) + fur(circlePts(-42, -58, 12, 9, 12));
    s += fur([[-26, -50], [-8, -50], [-14, -8], [-34, -8]]) + fur(circlePts(-28, -7, 19, 9, 14), { shade: 0.6 });
    s += fur([[-38, -42], [-32, -92], [-12, -120], [16, -120], [36, -94], [40, -44], [22, -20], [-24, -20]]);
    s += part([[-6, -112], [14, -112], [22, -82], [10, -50], [-8, -56], [-14, -88]], C.white, C.whiteD, { shade: 0.7, lw: 2.6 }) + stripes;
    s += fur([[6, -50], [28, -50], [26, -8], [8, -8]]) + fur(circlePts(24, -7, 21, 9, 14), { shade: 0.6 });
    s += `<g class="${o.armCls || ''}">` + fur([[14, -108], [26, -116], [62, -156], [54, -166], [8, -122]], { d: smoothPath([[12, -104], [28, -114], [64, -152], [54, -166], [6, -122]], true) }) + fur(circlePts(62, -162, 13, 11, 12, -0.7)) + `</g>`;
    s += scarf(-122, 30, [[-24, -124], [-62, -138], [-80, -122], [-52, -114]]); tilt = 10;
  } else if (pose === 'sit') {
    s += brush([[-30, -10], [-72, -6], [-92, -24], [-84, -46], [-72, -50]], 22, { fill: INK, start: 0.02, end: 0.15 }) + brush([[-30, -10], [-72, -6], [-92, -24], [-84, -46], [-72, -50]], 15, { fill: C.fur, start: 0.02, end: 0.17 });
    s += fur([[-46, -10], [-48, -62], [-28, -104], [0, -114], [22, -102], [30, -62], [34, -10], [0, 0]]);
    s += part([[4, -104], [22, -96], [26, -56], [12, -30], [0, -60]], C.white, C.whiteD, { shade: 0.7, lw: 2.6 });
    s += fur(circlePts(-22, -32, 30, 26, 16), { weight: 3.4 });
    s += fur([[6, -72], [20, -72], [22, -8], [8, -8]]) + fur([[20, -70], [34, -70], [36, -8], [22, -8]]);
    s += fur(circlePts(16, -6, 12, 7, 12), { shade: 0.5 }) + fur(circlePts(32, -6, 12, 7, 12), { shade: 0.5 });
    if (o.holding) s += o.holding;
    s += scarf(-108, 28, [[-22, -110], [-58, -96], [-66, -80], [-40, -92]]); neck = [8, -150]; tilt = o.tilt === undefined ? -14 : o.tilt;
  } else if (pose === 'bust') {
    s += fur([[-86, 60], [-60, 36], [-30, 30], [30, 30], [60, 36], [86, 60], [96, 170], [-96, 170]], { weight: 4 });
    s += part([[-26, 34], [26, 34], [30, 80], [0, 110], [-30, 80]], C.white, C.whiteD, { shade: 0.8, lw: 2.6 });
    s += scarf(40, 46, [[-38, 40], [-88, 62], [-96, 92], [-62, 74]]); neck = [0, 0];
  } else {
    const arms = { stand: 'down', wave: 'wave', float: 'out', jump: 'up' }[pose] || 'down';
    s += body(C.fur, C.furD, C.white, C.whiteD, { arms, tail, stripes, armCls: o.armCls });
    s += scarf(-122, 30, [[-24, -124], [-62, -138], [-80, -122], [-52, -114]]);
  }
  s += `<g class="${o.headCls || ''}" transform="translate(${neck[0]} ${neck[1]}) rotate(${tilt})">${catHead(expr, look, o)}</g>`;
  return s;
}

// ---- the mouse ----
function mouseHead(expr = 'happy', look = [0, 0], o = {}) {
  let s = '';
  [1, -1].forEach(k => { s += part(circlePts(44 * k, -36, 30, 30, 18), C.mouse, C.mouseD, { weight: 2.6 }) + `<circle cx="${44 * k}" cy="-35" r="19" fill="${C.ear}" stroke="${INK}" stroke-width="2"/>`; });
  // a pencil behind the right ear
  s += `<g transform="rotate(-30 50 -30)"><rect x="30" y="-36" width="54" height="9" fill="${C.sun}" stroke="${INK}" stroke-width="2"/><polygon points="84,-36 96,-31.5 84,-27" fill="#f4d2a8" stroke="${INK}" stroke-width="2"/><rect x="24" y="-36" width="7" height="9" fill="${C.nose}" stroke="${INK}" stroke-width="2"/></g>`;
  s += part(circlePts(0, 0, 46, 42, 22), C.mouse, C.mouseD, { weight: 3.2 });
  s += part(circlePts(0, 20, 26, 18, 16), '#e9e6e0', '#c9c4bb', { lw: 2.4, shade: 0.5 });
  s += eye(-18, -8, expr, look, 0.85, C.mouse, null) + eye(18, -8, expr, look, 0.85, C.mouse, null);
  // round glasses
  s += `<circle cx="-18" cy="-8" r="17" fill="none" stroke="${INK}" stroke-width="3"/><circle cx="18" cy="-8" r="17" fill="none" stroke="${INK}" stroke-width="3"/>` + brush([[-2, -10], [2, -10]], 3, { flat: true });
  s += brows(expr, 18, -6, 0.82);
  s += `<circle cx="0" cy="12" r="6" fill="${C.nose}" stroke="${INK}" stroke-width="2"/>`;
  s += expr === 'happy' ? `<rect x="-5" y="24" width="4.6" height="7" fill="#fff" stroke="${INK}" stroke-width="1.6"/><rect x="0.4" y="24" width="4.6" height="7" fill="#fff" stroke="${INK}" stroke-width="1.6"/>` + brush([[-12, 22], [0, 25], [12, 22]], 2.6) : mouth(expr, 20, 0.7);
  [1, -1].forEach(k => { s += brush([[20 * k, 16], [50 * k, 10]], 1.6) + brush([[20 * k, 20], [52 * k, 22]], 1.6); });
  if (o.helmet) s += helmet(70);
  return s;
}
function mouse(pose, expr, look, o = {}) {
  const tail = brush([[-24, -28], [-60, -20], [-76, -46], [-60, -66], [-70, -86]], 6, { fill: INK, end: 0.3 }) + brush([[-24, -28], [-60, -20], [-76, -46], [-60, -66], [-70, -86]], 3.4, { fill: '#e3a8a0', end: 0.3 });
  const arms = { stand: 'down', wave: 'wave', float: 'out', jump: 'up' }[pose] || 'down';
  let s = pose === 'bust' ? part([[-70, 50], [-40, 32], [40, 32], [70, 50], [80, 160], [-80, 160]], C.mouse, C.mouseD, { weight: 4 }) :
    body(C.mouse, C.mouseD, '#e9e6e0', '#c9c4bb', { arms, tail, w: 0.86, armCls: o.armCls });
  const neck = pose === 'bust' ? [0, 0] : [2, -152];
  return s + `<g class="${o.headCls || ''}" transform="translate(${neck[0]} ${neck[1]}) rotate(${o.tilt || 0})">${mouseHead(expr, look, o)}</g>`;
}

// ---- the dog ----
function dogHead(expr = 'happy', look = [0, 0], o = {}) {
  let s = '';
  [1, -1].forEach(k => { s += part([[34 * k, -30], [62 * k, -20], [72 * k, 30], [56 * k, 46], [40 * k, 10]], C.dogEar, '#4a2c14', { weight: 2.6 }); });
  s += part([[0, -46], [30, -42], [52, -20], [56, 8], [44, 36], [20, 48], [0, 50], [-20, 48], [-44, 36], [-56, 8], [-52, -20], [-30, -42]], C.dog, C.dogD, { weight: 3.4, inner: part(circlePts(14, -26, 14, 10, 12), '#d39b62', null, { line: false }) });
  s += part(circlePts(0, 22, 30, 22, 18), '#e7c193', '#c79f6e', { lw: 2.4, shade: 0.6 });
  s += eye(-20, -12, expr, look, 0.95, C.dog, '#7a4a1e') + eye(20, -12, expr, look, 0.95, C.dog, '#7a4a1e') + brows(expr, 20, -10, 0.95);
  s += `<path d="M-12 6 Q0 2 12 6 Q10 16 0 18 Q-10 16 -12 6Z" fill="${INK}"/><ellipse cx="-4" cy="7" rx="3.4" ry="2" fill="#fff" opacity="0.8"/>`;
  s += brush([[0, 18], [0, 26]], 2.6);
  if (expr === 'happy') s += brush([[-14, 26], [0, 30], [14, 26]], 3) + `<path d="M-7 29 Q0 31 7 29 Q8 44 0 46 Q-8 44 -7 29Z" fill="${C.tongue}" stroke="${INK}" stroke-width="2.2"/>` + brush([[0, 32], [0, 40]], 1.6, { fill: '#b54a42' });
  else s += mouth(expr, 26, 0.75);
  if (o.helmet) s += helmet(80);
  return s;
}
function dog(pose, expr, look, o = {}) {
  const tail = brush([[-34, -40], [-62, -56], [-70, -84], [-58, -100]], 16, { fill: INK, end: 0.2 }) + brush([[-34, -40], [-62, -56], [-70, -84], [-58, -100]], 10, { fill: C.dog, end: 0.25 });
  const collar = part([[-30, -124], [0, -128], [30, -124], [32, -112], [0, -108], [-32, -112]], C.collar, C.scarfD, { weight: 2.4 }) + `<circle cx="0" cy="-104" r="7" fill="${C.sun}" stroke="${INK}" stroke-width="2"/>`;
  const arms = { stand: 'down', wave: 'wave', float: 'out', jump: 'up' }[pose] || 'down';
  let s = pose === 'bust' ? part([[-92, 60], [-60, 34], [60, 34], [92, 60], [100, 170], [-100, 170]], C.dog, C.dogD, { weight: 4 }) + part([[-30, 36], [0, 30], [30, 36], [32, 50], [0, 54], [-32, 50]], C.collar, C.scarfD, { weight: 2 }) :
    body(C.dog, C.dogD, '#e7c193', '#c79f6e', { arms, tail, w: 1.12, collar, armCls: o.armCls });
  const neck = pose === 'bust' ? [0, 0] : [2, -166];
  return s + `<g class="${o.headCls || ''}" transform="translate(${neck[0]} ${neck[1]}) rotate(${o.tilt || 0})">${dogHead(expr, look, o)}</g>`;
}

// ---- the bird (small: about half the cat's height) ----
function birdHead(expr = 'happy', look = [0, 0], o = {}) {
  let s = brush([[-4, -40], [-8, -60]], 8, { fill: C.bird }) + brush([[4, -40], [6, -62]], 8, { fill: C.bird });
  s += part(circlePts(0, 0, 42, 40, 22), C.bird, C.birdD, { weight: 3.2, inner: part(circlePts(0, 20, 26, 22, 16), '#f4f6f8', null, { line: false }) });
  s += eye(-16, -8, expr, look, 0.8, C.bird, null) + eye(16, -8, expr, look, 0.8, C.bird, null) + brows(expr, 16, -8, 0.75);
  s += expr === 'surprised' ? `<polygon points="-10,10 10,10 0,28" fill="${C.beak}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/><polygon points="-8,6 8,6 0,0" fill="${C.beak}" stroke="${INK}" stroke-width="2.2"/>` :
    `<polygon points="-12,6 12,6 0,24" fill="${C.beak}" stroke="${INK}" stroke-width="2.2" stroke-linejoin="round"/>` + brush([[-11, 7], [0, 11], [11, 7]], 1.6);
  if (o.helmet) s += helmet(60);
  return s;
}
function bird(pose, expr, look, o = {}) {
  let s = '';
  if (pose !== 'bust') {
    s += line2([[-6, -2], [-8, -30]]) + line2([[6, -2], [8, -30]]);
    s += part([[-34, -50], [-44, -30], [-30, -26]], C.birdD, null, { lw: 2.4 });
    const wingUp = pose === 'wave' || pose === 'float' || pose === 'jump';
    s += part(circlePts(0, -58, 34, 32, 18), C.bird, C.birdD, { weight: 3, inner: part(circlePts(4, -50, 20, 20, 14), '#f4f6f8', null, { line: false }) });
    s += `<g class="${o.armCls || ''}">` + part(wingUp ? [[22, -64], [64, -100], [54, -70], [30, -50]] : [[22, -66], [42, -46], [30, -36], [18, -50]], C.bird, C.birdD, { weight: 2.4 }) + `</g>`;
    s += part([[-22, -66], [-42, -46], [-30, -36], [-18, -50]], C.bird, C.birdD, { weight: 2.4 });
    if (o.holding) s += o.holding;
  }
  const neck = pose === 'bust' ? [0, 0] : [0, -104];
  return s + `<g class="${o.headCls || ''}" transform="translate(${neck[0]} ${neck[1]}) rotate(${o.tilt || 0}) scale(0.82)">${birdHead(expr, look, o)}</g>`;
}
const line2 = pts => `<polyline points="${P(pts)}" fill="none" stroke="${C.beak}" stroke-width="5" stroke-linecap="round"/>` + `<polyline points="${P(pts)}" fill="none" stroke="${INK}" stroke-width="1.6" stroke-linecap="round" opacity="0.6"/>`;

function face(who, expr = 'happy', look = [0, 0]) {
  return { cat: catHead, mouse: mouseHead, dog: dogHead, bird: birdHead }[who](expr, look);
}
Object.assign(K, { cat, mouse, dog, bird, face, catHead, mouseHead, dogHead, birdHead, helmet });
})(typeof window !== 'undefined' ? window : globalThis);
