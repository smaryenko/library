// HOW A CAR WORKS: pictures for pages 7-12 (steering, brakes, cooling,
// exhaust, lights and wipers, off we go). One builder per page returns an
// <svg> with its own data attribute; K.run plays it from one u.
(function () {
'use strict';
const K = window.CARKIT, A = window.CARWORKS_ART;
const { clamp, ease, sub, lerp, f1 } = K;
const { C, INK, LINE, RED } = K;
const deg = r => r * 180 / Math.PI;
const rad = d => d * Math.PI / 180;
const op = v => f1(clamp(v, 0, 1) * 100) / 100;

// ================================================================ 7 steering
// seen from above, the car's front at the top
const STEER_T = 6.5;
const STEER_MAX = 24;            // degrees the front wheels turn
const SW_RATIO = 4;              // steering wheel turns this much more
const RACK_Y = 126, RACK_X0 = 130, RACK_X1 = 270, RACK_SLIDE = 12;
const PIV = [[86, 110, 1], [314, 110, -1]];   // wheel pivots (x, y, side)
const ARM = [20, 16];            // steering arm from the pivot (inwards, back)
const SWX = 200, SWY = 222, SWR = 44;
const armEnd = (px, py, side, s) => {
  const a = rad(s), x = ARM[0] * side, y = ARM[1];
  return [px + x * Math.cos(a) - y * Math.sin(a), py + x * Math.sin(a) + y * Math.cos(a)];
};
const steerAt = u => STEER_MAX * Math.sin(2 * Math.PI * ease(sub(u, 0.06, 0.94)));
A.steer = function () {
  const pg = K.page('cws'); pg.paper();
  pg.out('en-back', pg.line('M58 160V70Q58 34 104 30H296Q342 34 342 70V160', 1.2, C.steelD, 'stroke-dasharray="6 4"'));
  // steering column with the little gear (pinion) at the bar
  pg.out('en-block', pg.rect(SWX - 5, RACK_Y, SWX + 5, SWY, pg.metal));
  // the bar (rack) and its tie rods
  pg.out('en-move',
    `<g data-cw="rack">${pg.rect(RACK_X0, RACK_Y - 5, RACK_X1, RACK_Y + 5, pg.metalV)}</g>` +
    PIV.map(([px, py, side], i) => {
      const e = armEnd(px, py, side, 0), rx = side > 0 ? RACK_X0 : RACK_X1;
      return pg.line(`M${rx} ${RACK_Y}L${f1(e[0])} ${f1(e[1])}`, 4, INK, `data-cw="tie${i}"`);
    }).join('') +
    pg.rect(152, RACK_Y - 9, 248, RACK_Y + 9, pg.hatch) + pg.circ(SWX, RACK_Y, 8, C.crank));
  // the front wheels (tyre with tread) and their arms, turned about the pivots
  PIV.forEach(([px, py, side], i) => {
    let tread = '';
    for (let y = py - 28; y <= py + 28; y += 8) tread += pg.line(`M${px - 12} ${y}H${px + 12}`, 1, '#5a5e64');
    pg.out('en-move', `<g data-cw="fw${i}">` + pg.line(`M${px} ${py}L${px + ARM[0] * side} ${py + ARM[1]}`, 5, C.crank) +
      pg.path(`M${px - 12} ${py - 33}H${px + 12}V${py + 33}H${px - 12}Z`, C.tyre) + tread +
      pg.circ(px, py, 3.5, C.steel) + '</g>');
  });
  // the steering wheel (seen by the driver)
  pg.out('en-move', `<g data-cw="sw">` +
    `<circle cx="${SWX}" cy="${SWY}" r="${SWR}" fill="none" stroke="${INK}" stroke-width="11"/>` +
    `<circle cx="${SWX}" cy="${SWY}" r="${SWR}" fill="none" stroke="${C.tyre}" stroke-width="8.6"/>` +
    [90, 210, 330].map(a => pg.line(`M${SWX} ${SWY}L${f1(SWX + Math.cos(rad(a)) * (SWR - 4))} ${f1(SWY + Math.sin(rad(a)) * (SWR - 4))}`, 6, C.steelD)).join('') +
    pg.circ(SWX, SWY, 12, C.crank) + pg.rect(SWX - 3, SWY - SWR - 5, SWX + 3, SWY - SWR + 5, C.steel) + '</g>');
  pg.label(262, 284, 'Steering wheel', 236, 248, 'start');
  pg.label(266, 84, 'Bar', 264, RACK_Y - 5, 'middle');
  pg.label(86, 196, 'Wheels', 86, 146, 'middle');
  return pg.svg('data-cwsteer');
};
K.run({
  attr: 'data-cwsteer', key: 'cwsteer', T: STEER_T,
  says: ['Turn the <b>steering wheel</b>.', 'A <b>bar</b> slides across.', 'The front <b>wheels</b> turn!'],
  sayAt: [0, 0.3, 0.6],
  labels: ['Steering wheel', 'Bar', 'Wheels'],
  draw(u, set) {
    const s = steerAt(u), dx = -s / STEER_MAX * RACK_SLIDE;
    set('sw', 'transform', `rotate(${f1(s * SW_RATIO)} ${SWX} ${SWY})`);
    set('rack', 'transform', `translate(${f1(dx)} 0)`);
    PIV.forEach(([px, py, side], i) => {
      set(`fw${i}`, 'transform', `rotate(${f1(s)} ${px} ${py})`);
      const e = armEnd(px, py, side, s), rx = (side > 0 ? RACK_X0 : RACK_X1) + dx;
      set(`tie${i}`, 'd', `M${f1(rx)} ${RACK_Y}L${f1(e[0])} ${f1(e[1])}`);
    });
  }
});

// ================================================================== 8 brakes
const BRAKE_T = 7;
const DX = 210, DY = 160, DR = 78;
const DISC_TURNS = 3;            // turns from the tap to the stop
const SLOW_AT = 0.4, STOP_AT = 0.85;
const PEDAL_X = 66, PEDAL_Y = 150, PEDAL_DEG = 18;
const INX = 340, INY = 62, INR = 50, PAD_GAP = 10;   // the close-up circle
const FLUID = '#d9b26a';
// distance turned (0..1) with full speed, then slowing to a stop
const spun = u => {
  const x = clamp(Math.min(u, STOP_AT) - SLOW_AT, 0, STOP_AT - SLOW_AT);
  const F = Math.min(u, SLOW_AT) + x - x * x / (2 * (STOP_AT - SLOW_AT));
  return F / (SLOW_AT + (STOP_AT - SLOW_AT) / 2);
};
A.brake = function () {
  const pg = K.page('cwb'); pg.paper();
  // the wheel round the disc, drawn as a dashed ghost
  pg.out('en-back', `<circle cx="${DX}" cy="${DY}" r="${DR + 26}" fill="none" stroke="${C.steelD}" stroke-width="1.2" stroke-dasharray="6 5"/>`);
  // the disc with its holes, turned about its centre
  let holes = '';
  for (let i = 0; i < 6; i++) { const t = i / 6 * 6.283; holes += pg.circ(DX + Math.cos(t) * 52, DY + Math.sin(t) * 52, 5, C.paper); }
  for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283 + 0.3; holes += pg.circ(DX + Math.cos(t) * 20, DY + Math.sin(t) * 20, 4, C.steelD); }
  pg.out('en-move', `<g data-cw="disc">${pg.circ(DX, DY, DR, pg.metal)}${pg.circ(DX, DY, 34, C.steel)}${holes}${pg.circ(DX, DY, 8, C.crank)}</g>`);
  pg.out('en-move', `<circle data-cw="warm" cx="${DX}" cy="${DY - DR + 8}" r="30" fill="${pg.heat}" opacity="0"/>`);
  // caliper over the top of the disc
  pg.out('en-move', pg.rect(DX - 24, DY - DR - 14, DX + 24, DY - DR + 20, C.crank) +
    pg.circ(DX - 14, DY - DR - 6, 2.5, C.steel) + pg.circ(DX + 14, DY - DR - 6, 2.5, C.steel));
  // pedal on its pivot, the push rod, the cylinder and the pipe to the caliper
  const pipe = `M136 173H160Q172 173 172 160V${DY - DR - 6}Q172 ${DY - DR - 6} ${DX - 24} ${DY - DR - 6}`;
  pg.out('en-block',
    pg.line(pipe, 6, INK) + pg.line(pipe, 3.6, FLUID) +
    pg.line(pipe, 2, '#a07a3a', 'data-cw="fluid" stroke-dasharray="2 6"'));
  pg.out('en-move',
    pg.line(`M${PEDAL_X} ${PEDAL_Y + 24}L104 173`, 4, C.steelD, 'data-cw="prod"') +
    pg.rect(96, 164, 136, 182, pg.metalV) +
    `<g data-cw="pedal">` + pg.line(`M${PEDAL_X} ${PEDAL_Y}L${PEDAL_X - 8} ${PEDAL_Y + 92}`, 6, INK) +
    pg.line(`M${PEDAL_X} ${PEDAL_Y}L${PEDAL_X - 8} ${PEDAL_Y + 92}`, 3.6, C.crank) +
    pg.path(`M${PEDAL_X - 26} ${PEDAL_Y + 88}H${PEDAL_X + 8}V${PEDAL_Y + 100}H${PEDAL_X - 26}Z`, C.tyre) + '</g>' +
    pg.circ(PEDAL_X, PEDAL_Y, 5, C.steel));
  // close-up: the disc edge between the two pads, the caliper round them
  const clip = `${pg.uid}-clip`;
  pg.out('en-label',
    pg.line(`M${DX + 24} ${DY - DR - 2}L${INX - INR} ${INY + 6}`, 0.9) +
    `<clipPath id="${clip}"><circle cx="${INX}" cy="${INY}" r="${INR}"/></clipPath>` +
    pg.circ(INX, INY, INR, C.paper) +
    `<g clip-path="url(#${clip})">` +
    pg.rect(INX - 6, INY - 60, INX + 6, INY + 60, pg.metal) +
    `<g data-cw="padL">${pg.rect(INX - 6 - PAD_GAP - 28, INY - 9, INX - 6 - PAD_GAP - 10, INY + 9, C.steel)}${pg.rect(INX - 6 - PAD_GAP - 10, INY - 20, INX - 6 - PAD_GAP, INY + 20, C.tyre)}</g>` +
    `<g data-cw="padR">${pg.rect(INX + 6 + PAD_GAP + 10, INY - 9, INX + 6 + PAD_GAP + 28, INY + 9, C.steel)}${pg.rect(INX + 6 + PAD_GAP, INY - 20, INX + 6 + PAD_GAP + 10, INY + 20, C.tyre)}</g>` +
    pg.path(`M${INX - 38} ${INY - 30}H${INX + 38}V${INY + 30}H${INX + 30}V${INY - 22}H${INX - 30}V${INY + 30}H${INX - 38}Z`, pg.hatch) +
    '</g>' + `<circle cx="${INX}" cy="${INY}" r="${INR}" fill="none" stroke="${INK}" stroke-width="2"/>`);
  pg.label(110, 284, 'Pedal', PEDAL_X - 6, PEDAL_Y + 98, 'start');
  pg.label(INX, 146, 'Pads', INX - 22, INY + 18, 'middle');
  pg.label(DX, 292, 'Disc', DX, DY + DR - 2, 'middle');
  return pg.svg('data-cwbrake');
};
K.run({
  attr: 'data-cwbrake', key: 'cwbrake', T: BRAKE_T,
  says: ['Press the <b>pedal</b>.', 'The <b>pads</b> squeeze the disc.', 'The wheel <b>disc</b> slows and stops.'],
  sayAt: [0, 0.3, 0.55],
  labels: ['Pedal', 'Pads', 'Disc'],
  draw(u, set) {
    const turned = u >= 1 ? 0 : 360 * DISC_TURNS * spun(u);
    set('disc', 'transform', `rotate(${f1(turned)} ${DX} ${DY})`);
    const press = ease(sub(u, 0.05, 0.3)) * (1 - ease(sub(u, 0.88, 0.98)));
    const r = -PEDAL_DEG * press;
    set('pedal', 'transform', `rotate(${f1(r)} ${PEDAL_X} ${PEDAL_Y})`);
    const a = rad(r), lx = PEDAL_X + 24 * -Math.sin(a), ly = PEDAL_Y + 24 * Math.cos(a);
    set('prod', 'd', `M${f1(lx)} ${f1(ly)}L${f1(104 + press * 10)} 173`);
    set('fluid', 'stroke-dashoffset', f1(-press * 40));
    const squeeze = ease(sub(u, 0.25, 0.4)) * (1 - ease(sub(u, 0.86, 0.94)));
    set('padL', 'transform', `translate(${f1(squeeze * PAD_GAP)} 0)`);
    set('padR', 'transform', `translate(${f1(-squeeze * PAD_GAP)} 0)`);
    // rubbing makes the disc warm while it slows (like rubbing hands)
    set('warm', 'opacity', op(squeeze * (u < STOP_AT ? 1 : 1 - sub(u, STOP_AT, 1))));
  }
});

// ================================================================= 9 cooling
const COOL_T = 7;
const FANX = 152, FANY = 155, FANR = 40, FAN_TURNS = 6;
const HOSE_HOT = [[210, 122], [200, 122], [200, 90], [102, 90]];
const HOSE_COLD = [[102, 222], [200, 222], [200, 200], [210, 200]];
const DOTS = 4;
A.cool = function () {
  const pg = K.page('cwk'); pg.paper();
  // air coming in at the front (left)
  let air = '';
  for (const y of [110, 155, 200]) air += pg.line(`M10 ${y}H50M42 ${y - 6}L50 ${y}L42 ${y + 6}`, 1.4, C.steelD);
  pg.out('en-back', air);
  // engine (hatched, warm), hoses, radiator
  pg.out('en-block',
    pg.rect(210, 100, 320, 222, pg.hatch) + pg.rect(232, 120, 298, 200, pg.bore) +
    `<circle cx="265" cy="160" r="70" fill="${pg.heat}"/>` +
    pg.line(K.poly(HOSE_HOT), 10, INK) + pg.line(K.poly(HOSE_HOT), 7.6, '#4a4e55') +
    pg.line(K.poly(HOSE_COLD), 10, INK) + pg.line(K.poly(HOSE_COLD), 7.6, '#4a4e55'));
  let fins = '';
  for (let y = 100; y < 214; y += 6) fins += pg.line(`M72 ${y}H100`, 0.8, C.steelD);
  pg.out('en-block', pg.rect(68, 80, 104, 232, pg.metal) + fins +
    pg.rect(64, 76, 108, 90, C.crank) + pg.rect(64, 218, 108, 232, C.crank) + pg.rect(80, 68, 92, 76, C.steelD));
  // water dots: hot to the radiator, cool back to the engine
  let dots = '';
  for (let i = 0; i < DOTS; i++) {
    const h = K.along(HOSE_HOT, i / DOTS), c = K.along(HOSE_COLD, i / DOTS);
    dots += `<circle data-cw="hot${i}" cx="${f1(h[0])}" cy="${f1(h[1])}" r="3" fill="${C.hot}"/>` +
      `<circle data-cw="cold${i}" cx="${f1(c[0])}" cy="${f1(c[1])}" r="3" fill="${C.water}"/>`;
  }
  pg.out('en-move', dots);
  // heat waves blown off the radiator
  pg.out('en-move', [0, 1, 2].map(i => `<path data-cw="wave${i}" d="M${56 + i * 4} ${132 + i * 26}q-5 -6 0 -12t0 -12" fill="none" stroke="${C.hot}" stroke-width="2.2" stroke-linecap="round" opacity="0"/>`).join(''));
  // the fan
  let blades = '';
  for (let i = 0; i < 4; i++) blades += `<path transform="rotate(${i * 90} ${FANX} ${FANY})" d="M${FANX} ${FANY}C${FANX + 10} ${FANY - 14} ${FANX + 30} ${FANY - 22} ${FANX + FANR - 4} ${FANY - 8}C${FANX + 30} ${FANY + 4} ${FANX + 12} ${FANY + 6} ${FANX} ${FANY}Z" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/>`;
  pg.out('en-move', `<circle cx="${FANX}" cy="${FANY}" r="${FANR + 5}" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
    `<g data-cw="fan">${blades}${pg.circ(FANX, FANY, 8, C.crank)}</g>`);
  // a bowl of hot soup and its steam
  pg.out('en-move', pg.path('M328 242H392Q390 270 360 272Q330 270 328 242Z', C.steel) +
    `<ellipse cx="360" cy="242" rx="32" ry="5" fill="${C.hot}" stroke="${INK}" stroke-width="${LINE}"/>` +
    `<g data-cw="steam">${[346, 360, 374].map(x => pg.line(`M${x} 234q-5 -7 0 -14t0 -14`, 1.6, C.steelD)).join('')}</g>` +
    `<g data-cw="blow" opacity="0">${pg.line('M396 214H384M396 222H380M396 230H386', 1.4, C.steelD)}</g>`);
  pg.label(86, 50, 'Radiator', 86, 70, 'middle');
  pg.label(FANX, 286, 'Fan', FANX, FANY + FANR + 6, 'middle');
  pg.label(300, 290, 'Soup', 336, 258, 'end');
  return pg.svg('data-cwcool');
};
K.run({
  attr: 'data-cwcool', key: 'cwcool', T: COOL_T,
  says: ['Water takes the heat to the <b>radiator</b>.', 'The <b>fan</b> blows it away,', 'like blowing on hot <b>soup</b>!'],
  sayAt: [0, 0.35, 0.65],
  labels: ['Radiator', 'Fan', 'Soup'],
  draw(u, set) {
    const flow = ease(sub(u, 0.02, 0.97)) * 3;   // water goes round three hose lengths
    for (let i = 0; i < DOTS; i++) {
      const h = K.along(HOSE_HOT, (i / DOTS + flow) % 1), c = K.along(HOSE_COLD, (i / DOTS + flow) % 1);
      set(`hot${i}`, 'cx', f1(h[0])); set(`hot${i}`, 'cy', f1(h[1]));
      set(`cold${i}`, 'cx', f1(c[0])); set(`cold${i}`, 'cy', f1(c[1]));
    }
    const fan = 360 * FAN_TURNS * ease(sub(u, 0.3, 0.97));
    set('fan', 'transform', `rotate(${f1(fan)} ${FANX} ${FANY})`);
    const blowing = u > 0.35 && u < 0.97;
    for (let i = 0; i < 3; i++) {
      const p = (u * 4 + i / 3) % 1;
      set(`wave${i}`, 'transform', `translate(${f1(-p * 30)} ${f1(-p * 34)})`);
      set(`wave${i}`, 'opacity', blowing ? op(1 - p) : 0);
    }
    // the soup's steam is blown sideways during the last sentence
    const b = sub(u, 0.65, 0.72) * (1 - sub(u, 0.92, 1));
    set('steam', 'transform', `translate(${f1(-b * 14)} 0) skewX(${f1(-b * 25)})`);
    set('steam', 'opacity', op(1 - b * 0.6));
    set('blow', 'opacity', op(b));
  }
});

// ================================================================= 10 exhaust
const EXH_T = 6;
const CAR1 = 'translate(30 -44) scale(0.62)', CAR2 = 'translate(160 120) scale(0.62)';
const PIPE = [[300, 205], [300, 226], [42, 226]];   // in car-1 coordinates
const PUFFS = 4;
A.exhaust = function () {
  const pg = K.page('cwx'); pg.paper();
  const pipeD = K.poly(PIPE);
  let puffs = '';
  for (let i = 0; i < PUFFS; i++) puffs += `<circle data-cw="ep${i}" cx="300" cy="205" r="6" fill="${C.smoke}" stroke="${INK}" stroke-width="1" opacity="0"/>`;
  pg.out('en-move', `<g transform="${CAR1}">` + pg.shadow(200, 252, 165) +
    pg.line(pipeD, 12, INK) + pg.line(pipeD, 9, C.steelD) + pg.rect(130, 216, 190, 236, pg.metalV) +
    K.carBody(pg, { body: 'body1' }) + K.carWheels({ rear: 'wr1', front: 'wf1' }) + puffs + '</g>');
  pg.out('en-move', `<g transform="${CAR2}">` + pg.shadow(200, 252, 165) +
    K.carBody(pg, { body: 'body2' }) + K.carWheels({ rear: 'wr2', front: 'wf2' }) +
    pg.path('M200 160L184 186H198L190 206L214 176H200L208 160Z', C.light) + '</g>');
  pg.label(120, 160, 'Pipe', 132, 100, 'middle');
  pg.label(26, 30, 'Puff', 24, 72, 'start');
  pg.label(100, 274, 'Electric car', 197, 254, 'middle');
  return pg.svg('data-cwexhaust');
};
K.run({
  attr: 'data-cwexhaust', key: 'cwexhaust', T: EXH_T,
  says: ['Used gas goes down the <b>pipe</b>.', '<b>Puff</b>! Out it comes at the back.', 'An <b>electric car</b> has no pipe!'],
  sayAt: [0, 0.35, 0.68],
  labels: ['Pipe', 'Puff', 'Electric car'],
  draw(u, set) {
    for (let i = 0; i < PUFFS; i++) {
      const p = u <= 0 || u >= 1 ? -1 : u * 2.4 - i * 0.16;
      let x = 300, y = 205, r = 6, o = 0;
      if (p >= 0 && p < 1) { [x, y] = K.along(PIPE, p); o = 0.9; }
      else if (p >= 1 && p < 1.8) { const k = (p - 1) / 0.8; x = 42 - k * 70; y = 226 - k * 40; r = 6 + k * 14; o = 0.9 * (1 - k); }
      set(`ep${i}`, 'cx', f1(x)); set(`ep${i}`, 'cy', f1(y)); set(`ep${i}`, 'r', f1(r)); set(`ep${i}`, 'opacity', op(o));
    }
  }
});

// ======================================================== 11 lights and wipers
const LIGHT_T = 6.5;
const WIPERS = [[130, 146], [226, 146]];
const WL = 70, MAXW = 95;        // wiper length, how far it sweeps (degrees)
const SCREEN = [[120, 74], [280, 74], [308, 146], [92, 146]];
const DROP_N = 26;
const wiperAngle = u => MAXW * (1 - Math.cos(4 * Math.PI * sub(u, 0.38, 0.9))) / 2;
// raindrops on the glass, each knows when its wiper first passes it
const DROPS = (() => {
  const R = K.rng(11), out = [];
  for (let n = 0; n < 200 && out.length < DROP_N; n++) {
    const j = R() < 0.5 ? 0 : 1, phi = 8 + R() * (MAXW - 14), r = 20 + R() * (WL - 26);
    const x = WIPERS[j][0] + r * Math.cos(rad(phi)), y = WIPERS[j][1] - r * Math.sin(rad(phi));
    if (!K.inside(SCREEN, x, y)) continue;
    const w = Math.acos(1 - 2 * phi / MAXW) / (4 * Math.PI);
    out.push({ x, y, r: 1.6 + R() * 1.8, at: 0.38 + w * (0.9 - 0.38) });
  }
  return out;
})();
A.lights = function () {
  const pg = K.page('cwl'); pg.paper();
  // rain falling behind
  let rain = '';
  const R = K.rng(5);
  for (let i = 0; i < 40; i++) { const x = R() * 400, y = R() * 140; rain += `M${f1(x)} ${f1(y)}l-3 9`; }
  pg.out('en-back', `<path d="${rain}" stroke="${C.water}" stroke-width="1.4" stroke-linecap="round"/>` + pg.shadow(200, 266, 160, 7));
  // the car from the front
  pg.out('en-block',
    pg.rect(80, 236, 124, 264, C.tyre) + pg.rect(276, 236, 320, 264, C.tyre) +
    pg.path('M60 238V172Q60 152 82 148L110 70Q114 58 128 58H272Q286 58 290 70L318 148Q340 152 340 172V238Z', pg.paint) +
    pg.path(K.poly(SCREEN) + 'Z', pg.glass) +
    pg.rect(40, 118, 62, 134, C.steelD) + pg.rect(338, 118, 360, 134, C.steelD) +
    pg.rect(150, 180, 250, 208, C.tyre) + pg.line('M150 187H250M150 194H250M150 201H250', 0.8, '#6a6e74') +
    pg.rect(56, 220, 344, 238, C.steel) + pg.rect(178, 224, 222, 234, '#f1ece0') +
    pg.circ(100, 192, 19, C.steel) + pg.circ(300, 192, 19, C.steel));
  // lamps (switched on by the tap) and their glow
  pg.out('en-move', [100, 300].map(x =>
    `<circle data-cw="glow" cx="${x}" cy="192" r="64" fill="${pg.glow}" opacity="0"/>` +
    `<circle data-cw="lamp" cx="${x}" cy="192" r="13" fill="${C.light}" stroke="${INK}" stroke-width="${LINE}" opacity="0"/>`).join(''));
  pg.out('en-move', DROPS.map((d, i) => `<circle data-cw="drop${i}" cx="${f1(d.x)}" cy="${f1(d.y)}" r="${f1(d.r)}" fill="#ffffff" stroke="${C.water}" stroke-width="1"/>`).join(''));
  // wipers lie flat, pointing right, and sweep up
  WIPERS.forEach(([px, py], i) => {
    pg.out('en-move', `<g data-cw="wiper${i}">` + pg.line(`M${px} ${py}L${px + WL} ${py}`, 3, INK) +
      pg.line(`M${px + 14} ${py - 3}L${px + WL} ${py - 3}`, 2.4, C.tyre) + '</g>' + pg.circ(px, py, 4, C.crank));
  });
  pg.label(40, 290, 'Lights', 94, 208, 'start');
  pg.label(200, 30, 'Wipers', 176, 143, 'middle');
  return pg.svg('data-cwlights');
};
K.run({
  attr: 'data-cwlights', key: 'cwlights', T: LIGHT_T,
  says: ['Click! The <b>lights</b> shine.', 'Swish, swish go the <b>wipers</b>.', 'Now we can <b>see</b>!'],
  sayAt: [0, 0.33, 0.72],
  labels: ['Lights', 'Wipers', null],
  draw(u, set) {
    const on = u > 0.04 && u < 0.96;
    set('lamp', 'opacity', on ? 1 : 0); set('glow', 'opacity', on ? 0.9 : 0);
    const th = wiperAngle(u);
    WIPERS.forEach(([px, py], i) => set(`wiper${i}`, 'transform', `rotate(${f1(-th)} ${px} ${py})`));
    DROPS.forEach((d, i) => {
      const o = u >= 0.93 ? sub(u, 0.93, 1) : u >= d.at ? 0 : 1;
      set(`drop${i}`, 'opacity', op(o));
    });
  }
});

// ============================================================== 12 off we go!
const GO_T = 6;
const GO_TRAVEL = 840;           // px: out at the right, back in from the left
const GO_WHEEL_TURNS = 5;        // whole turns, so the spokes end where they began
const BX = 80, BY = 62, BR = 46; // the seatbelt close-up
const goPos = u => ease(sub(u, 0.32, 0.95)) * GO_TRAVEL;
const goDx = u => { const p = goPos(u); return p < GO_TRAVEL / 2 ? p : p - GO_TRAVEL; };
A.go = function () {
  const pg = K.page('cwo'); pg.paper();
  const { rx, fx, wy, ground } = K.CAR;
  let dash = '';
  for (let x = 0; x < 400; x += 40) dash += `M${x} ${ground + 18}h20`;
  pg.out('en-back', pg.line(`M0 ${ground + 1}H400`, 1, C.steelD) + pg.line(dash, 2, C.steelD));
  pg.out('en-move', `<g data-cw="gocar">` + pg.shadow(200, ground + 2, 165) +
    `<g data-cw="speed" opacity="0">${pg.line('M0 160H36M8 180H40M-4 200H30', 2, C.steelD)}</g>` +
    K.carBody(pg, { body: 'gobody' }) +
    // the seat and its belt, seen through the back window
    pg.path('M178 150V128Q178 120 186 120H192Q198 120 198 128V150Z', C.steelD) +
    pg.line('M195 124L210 148', 3, RED) + K.carWheels({ rear: 'gwr', front: 'gwf' }) + '</g>');
  // close-up of the buckle: the tongue slides in, CLICK
  const clip = `${pg.uid}-clip`;
  pg.out('en-label', `<g data-cw="inset">` +
    pg.line(`M${BX + 30} ${BY + 36}L200 134`, 0.9) +
    `<clipPath id="${clip}"><circle cx="${BX}" cy="${BY}" r="${BR}"/></clipPath>` +
    pg.circ(BX, BY, BR, C.paper) +
    `<g clip-path="url(#${clip})">` +
    `<g data-cw="tongue">${pg.rect(BX - 70, BY - 7, BX - 16, BY + 7, '#4d5866')}${pg.rect(BX - 16, BY - 5, BX + 2, BY + 5, pg.metal)}</g>` +
    pg.rect(BX + 4, BY - 12, BX + 40, BY + 12, C.tyre) + pg.rect(BX + 16, BY - 16, BX + 30, BY - 12, RED) +
    pg.rect(BX + 40, BY - 5, BX + 70, BY + 5, '#4d5866') + '</g>' +
    `<circle cx="${BX}" cy="${BY}" r="${BR}" fill="none" stroke="${INK}" stroke-width="2"/>` +
    `<text data-cw="click" x="${BX}" y="${BY + BR + 20}" text-anchor="middle" class="${pg.uid}-s" style="font-size:18px" opacity="0">CLICK!</text></g>`);
  pg.label(140, 30, 'Seatbelt', 118, 44, 'start');
  pg.label(200, 292, 'Wheels', fx - 4, wy + K.CAR.wr - 2, 'middle');
  return pg.svg('data-cwgo');
};
K.run({
  attr: 'data-cwgo', key: 'cwgo', T: GO_T,
  says: ['Click! <b>Seatbelt</b> on.', 'The <b>wheels</b> turn.', '<b>Off we go!</b>'],
  sayAt: [0, 0.3, 0.5],
  labels: ['Seatbelt', 'Wheels', null],
  draw(u, set) {
    const { rx, fx, wy } = K.CAR;
    const belt = ease(sub(u, 0.04, 0.2)) * (1 - sub(u, 0.95, 1));
    set('tongue', 'transform', `translate(${f1(belt * 20)} 0)`);
    set('click', 'opacity', u > 0.2 && u < 0.36 ? 1 : 0);
    const dx = goDx(u), spin = 360 * GO_WHEEL_TURNS * goPos(u) / GO_TRAVEL;
    set('gocar', 'transform', `translate(${f1(dx)} 0)`);
    set('gwr', 'transform', `rotate(${f1(spin)} ${rx} ${wy})`);
    set('gwf', 'transform', `rotate(${f1(spin)} ${fx} ${wy})`);
    const home = clamp(1 - Math.abs(dx) / 30, 0, 1);
    set('speed', 'opacity', op(1 - home));
    set('inset', 'opacity', op(home));
    set('labg-Seatbelt', 'opacity', op(home));
    set('labg-Wheels', 'opacity', op(home));
  }
});
})();
