// HOW A CAR WORKS: pictures for pages 1, 2, 4, 5, 6 (the car, fuel and
// battery, the electric motor, gears, wheels and axle). One builder per page
// returns an <svg> with its own data attribute; K.run plays it from one u.
(function () {
'use strict';
const K = window.CARKIT, A = window.CARWORKS_ART;
const { clamp, ease, sub, lerp, f1 } = K;
const { C, INK, LINE } = K;
const deg = r => r * 180 / Math.PI;

// ================================================================== 1 the car
// tap: the body fades to show the engine, the wheels and the tank, then back
const CAR_T = 6.5;              // s, whole motion
const CAR_SEE = 0.2;            // body opacity when seen through
A.car = function () {
  const pg = K.page('cwc'); pg.paper();
  const { fx, wy, ground } = K.CAR;
  pg.out('en-back', pg.shadow(200, ground + 2, 165) + pg.line(`M20 ${ground + 1}H380`, 1, C.steelD));
  // inside: engine (front), seat and steering wheel, tank (back), shaft
  pg.out('en-block',
    pg.line(`M296 200L${fx} ${wy}`, 6, INK) + pg.line(`M296 200L${fx} ${wy}`, 4, C.crank) +
    pg.rect(262, 152, 332, 204, pg.hatch) + pg.rect(282, 160, 312, 198, pg.bore) +
    pg.rect(276, 144, 318, 154, C.head) + pg.rect(293, 136, 301, 144, '#f1ece0') +
    pg.path('M166 204V160Q166 150 176 150H182Q190 150 190 160V190H214V204Z', C.steelD) +
    pg.line('M236 176L248 146', 3) + `<ellipse cx="250" cy="142" rx="4" ry="12" fill="none" stroke="${INK}" stroke-width="2.4"/>` +
    pg.rect(62, 180, 130, 208, pg.metalV) +
    `<rect x="66" y="192" width="60" height="12" fill="${C.fuel}" opacity="0.9"/>` +
    pg.line('M130 196H262', 1.6, C.fuel, 'data-cw="pipe" stroke-dasharray="5 4"'));
  pg.out('en-move', K.carBody(pg) + K.carWheels());
  pg.label(300, 90, 'Engine', 300, 150, 'middle');
  pg.label(110, 290, 'Wheels', 110, 248, 'middle');
  pg.label(70, 130, 'Tank', 92, 186, 'middle');
  return pg.svg('data-cwcar');
};
K.run({
  attr: 'data-cwcar', key: 'cwcar', T: CAR_T,
  says: ['A car has an <b>engine</b> inside.', 'The engine turns the <b>wheels</b>.', 'The <b>tank</b> holds the fuel.'],
  sayAt: [0, 0.33, 0.62],
  labels: ['Engine', 'Wheels', 'Tank'],
  draw(u, set) {
    const { rx, fx, wy } = K.CAR;
    const see = 1 - (1 - CAR_SEE) * (sub(u, 0, 0.15) - sub(u, 0.86, 1));
    set('body', 'opacity', f1(see * 100) / 100);
    const a = 720 * ease(sub(u, 0.33, 0.6));
    set('wr', 'transform', `rotate(${f1(a)} ${rx} ${wy})`);
    set('wf', 'transform', `rotate(${f1(a)} ${fx} ${wy})`);
    set('pipe', 'stroke-dashoffset', f1(-u * 90));
  }
});

// ========================================================= 2 fuel and battery
const FUEL_T = 6.5;
const TANK_LOW = 12, TANK_FULL = 54;   // fuel height in the tank (px)
const CELLS = 5;
const CABLE = [[351, 80], [342, 108], [310, 116], [282, 126], [274, 146]];
A.fuel = function () {
  const pg = K.page('cwf'); pg.paper();
  pg.out('en-back', pg.shadow(110, 252, 100) + pg.shadow(311, 244, 70));
  // the pump, the hose and the nozzle in the filler neck
  pg.out('en-block',
    pg.rect(20, 96, 70, 250, pg.metalV) + pg.rect(28, 108, 62, 136, pg.glass) +
    pg.rect(14, 244, 76, 252, C.steelD) +
    pg.line('M70 160C96 200 96 112 120 136', 6, INK) + pg.line('M70 160C96 200 96 112 120 136', 3.6, C.tyre) +
    // tank, cut open: hatched walls
    pg.rect(100, 170, 196, 240, pg.hatch) + pg.rect(106, 176, 190, 234, '#eef0f2') +
    pg.rect(120, 154, 134, 176, pg.metal));
  pg.out('en-move',
    `<rect data-cw="fuel" x="106.6" y="${234 - TANK_LOW}" width="82.8" height="${TANK_LOW}" fill="${C.fuel}" opacity="0.9"/>` +
    [0, 1, 2].map(i => `<circle data-cw="drop${i}" cx="127" cy="160" r="2.4" fill="${C.fuel}" opacity="0"/>`).join('') +
    pg.rect(116, 128, 140, 140, C.steelD) + pg.rect(124, 140, 130, 158, C.steelD));
  // battery with cells, the wall socket and the cable with its plug
  pg.out('en-block',
    pg.rect(250, 170, 372, 240, C.battery) + pg.rect(266, 162, 282, 170, C.steelD) + pg.rect(340, 162, 356, 170, C.steelD) +
    pg.rect(330, 36, 372, 80, pg.metal) + pg.circ(345, 54, 3, INK) + pg.circ(357, 54, 3, INK) +
    pg.line(K.poly(CABLE), 6, INK) + pg.line(K.poly(CABLE), 3.6, C.tyre) +
    pg.rect(266, 144, 282, 162, C.steelD));
  let cells = '';
  for (let i = 0; i < CELLS; i++) cells += pg.rect(258 + i * 22, 180, 276 + i * 22, 230, i === 0 ? C.charge : C.steel, `data-cw="cell${i}"`);
  pg.out('en-move', cells + [0, 1, 2].map(i => `<circle data-cw="spark${i}" cx="351" cy="80" r="3" fill="${C.light}" stroke="${INK}" stroke-width="0.8" opacity="0"/>`).join(''));
  pg.label(66, 286, 'Fuel', 140, 222, 'end');
  pg.label(250, 70, 'Plug', 274, 150, 'end');
  pg.label(311, 286, 'Battery', 311, 242, 'middle');
  return pg.svg('data-cwfuel');
};
K.run({
  attr: 'data-cwfuel', key: 'cwfuel', T: FUEL_T,
  says: ['Petrol cars fill up with <b>fuel</b>.', 'Electric cars use a <b>plug</b>.', 'It fills the <b>battery</b>.'],
  sayAt: [0, 0.45, 0.66],
  labels: ['Fuel', 'Plug', 'Battery'],
  draw(u, set) {
    const back = sub(u, 0.92, 1);                     // all used up again at the end
    const h = lerp(TANK_LOW, TANK_FULL, ease(sub(u, 0.03, 0.4)) * (1 - back));
    set('fuel', 'y', f1(234 - h)); set('fuel', 'height', f1(h));
    const pouring = u > 0.03 && u < 0.4;
    for (let i = 0; i < 3; i++) {
      const t = (u * 24 + i / 3) % 1;
      set(`drop${i}`, 'cy', f1(158 + t * 22)); set(`drop${i}`, 'opacity', pouring ? 1 : 0);
    }
    const charge = ease(sub(u, 0.55, 0.88)) * (1 - back);
    const lit = 1 + charge * (CELLS - 1);
    for (let i = 0; i < CELLS; i++) set(`cell${i}`, 'fill', i < lit - 0.02 ? C.charge : C.steel);
    const flowing = u > 0.45 && u < 0.88;
    for (let i = 0; i < 3; i++) {
      const p = K.along(CABLE, (u * 5 + i / 3) % 1);
      set(`spark${i}`, 'cx', f1(p[0])); set(`spark${i}`, 'cy', f1(p[1])); set(`spark${i}`, 'opacity', flowing ? 1 : 0);
    }
  }
});

// ========================================================= 4 the electric motor
const MOTOR_T = 6.5;
const MX = 140, MY = 150, HOUSE_R = 92, MAG_R0 = 64, MAG_R1 = 78;
const MWX = 320, MWY = 200, MWR = 44, MSPR = 11;
const MOTOR_TURNS = 3;
// a ring piece between radii r0, r1 and angles a0, a1 (radians from +x)
const arcSeg = (cx, cy, r0, r1, a0, a1) => {
  const p = (r, a) => `${f1(cx + r * Math.cos(a))} ${f1(cy + r * Math.sin(a))}`;
  return `M${p(r1, a0)}A${r1} ${r1} 0 0 1 ${p(r1, a1)}L${p(r0, a1)}A${r0} ${r0} 0 0 0 ${p(r0, a0)}Z`;
};
// a chain loop round two equal sprockets (outer tangents)
const chainD = (x0, y0, x1, y1, s) => {
  const len = Math.hypot(x1 - x0, y1 - y0), dx = (x1 - x0) / len, dy = (y1 - y0) / len;
  const nx = dy * s, ny = -dx * s;
  return `M${f1(x0 + nx)} ${f1(y0 + ny)}L${f1(x1 + nx)} ${f1(y1 + ny)}A${s} ${s} 0 0 1 ${f1(x1 - nx)} ${f1(y1 - ny)}L${f1(x0 - nx)} ${f1(y0 - ny)}A${s} ${s} 0 0 1 ${f1(x0 + nx)} ${f1(y0 + ny)}`;
};
A.motor = function () {
  const pg = K.page('cwm'); pg.paper();
  // housing cut open (hatched ring), two magnets on its inside
  pg.out('en-block',
    pg.circ(MX, MY, HOUSE_R, pg.hatch) + pg.circ(MX, MY, MAG_R1, '#eef0f2') +
    pg.path(arcSeg(MX, MY, MAG_R0, MAG_R1, Math.PI * 0.78, Math.PI * 1.22), '#d98f88') +
    pg.path(arcSeg(MX, MY, MAG_R0, MAG_R1, -Math.PI * 0.22, Math.PI * 0.22), C.squeeze) +
    `<text x="${MX - 71}" y="${MY + 5}" text-anchor="middle" class="${pg.uid}-t">N</text>` +
    `<text x="${MX + 71}" y="${MY + 5}" text-anchor="middle" class="${pg.uid}-t" style="fill:#fff">S</text>`);
  // the battery and its two wires
  pg.out('en-block',
    pg.rect(12, 250, 64, 288, C.battery) + pg.rect(20, 244, 30, 250, C.steelD) + pg.rect(46, 244, 56, 250, C.steelD) +
    pg.line('M25 244Q30 226 72 214', 2.4, C.copper) + pg.line('M51 244Q60 236 82 226', 2.4, C.copper));
  // field lines between the magnets (shown while they push and pull)
  pg.out('en-move', `<g data-cw="field" opacity="0">` +
    [-1, 1].map(s => pg.line(`M${MX - 62} ${MY + s * 14}Q${MX} ${MY + s * 70} ${MX + 62} ${MY + s * 14}`, 1, C.steelD, 'stroke-dasharray="3 3"')).join('') + '</g>' +
    [0, 1, 2].map(i => `<circle data-cw="mspark${i}" cx="25" cy="244" r="2.6" fill="${C.light}" stroke="${INK}" stroke-width="0.8" opacity="0"/>`).join(''));
  // rotor: three arms with copper coils, turned about the shaft
  let rotor = '';
  for (let i = 0; i < 3; i++) {
    let arm = pg.rect(MX - 7, MY - 52, MX + 7, MY, pg.metal) +
      pg.path(arcSeg(MX, MY, 50, 60, -Math.PI / 2 - 0.5, -Math.PI / 2 + 0.5), C.crank) +
      pg.rect(MX - 13, MY - 44, MX + 13, MY - 18, C.copper);
    for (let y = MY - 40; y < MY - 18; y += 5) arm += pg.line(`M${MX - 13} ${y}H${MX + 13}`, 0.6, '#8a5a2b');
    rotor += `<g transform="rotate(${i * 120} ${MX} ${MY})">${arm}</g>`;
  }
  pg.out('en-move', `<g data-cw="rotor">${rotor}${pg.circ(MX, MY, MSPR, C.crank)}${pg.circ(MX, MY, 4, C.steel)}</g>`);
  // chain to the wheel (like a bike)
  pg.out('en-move', pg.line(chainD(MX, MY, MWX, MWY, MSPR), 3, INK, 'data-cw="chain" stroke-dasharray="3 2"') +
    K.wheel(MWX, MWY, MWR, 'mwheel'));
  pg.label(252, 40, 'Magnets', 206, 118, 'start');
  pg.label(140, 290, 'Shaft', 140, 162, 'middle');
  pg.label(MWX, 138, 'Wheel', MWX, MWY - MWR + 2, 'middle');
  return pg.svg('data-cwmotor');
};
K.run({
  attr: 'data-cwmotor', key: 'cwmotor', T: MOTOR_T,
  says: ['No fuel, no puff! <b>Magnets</b> push and pull.', 'The <b>shaft</b> spins.', 'It turns the <b>wheel</b>.'],
  sayAt: [0, 0.38, 0.66],
  labels: ['Magnets', 'Shaft', 'Wheel'],
  draw(u, set) {
    const a = 2 * Math.PI * MOTOR_TURNS * ease(sub(u, 0.05, 0.97));
    set('rotor', 'transform', `rotate(${f1(deg(a))} ${MX} ${MY})`);
    set('mwheel', 'transform', `rotate(${f1(deg(a))} ${MWX} ${MWY})`);
    set('chain', 'stroke-dashoffset', f1(-a * MSPR));
    const on = u > 0 && u < 0.97;
    set('field', 'opacity', on ? f1((0.5 + 0.5 * Math.sin(u * 40)) * 100) / 100 : 0);
    for (let i = 0; i < 3; i++) {
      const t = (u * 6 + i / 3) % 1;
      set(`mspark${i}`, 'cx', f1(lerp(25, 72, t))); set(`mspark${i}`, 'cy', f1(lerp(244, 214, t)));
      set(`mspark${i}`, 'opacity', on ? 1 : 0);
    }
  }
});

// ================================================================== 5 gears
const GEAR_T = 7;
const SGX = 100, SGY = 170, SGR = 32, SGN = 10;   // small gear: pitch radius, teeth
const BGX = SGX + SGR + 80, BGY = 170, BGR = 80, BGN = 25;
const TOOTH = 6;
const SMALL_TURNS = 2.5;   // the big gear then turns once (10 : 25)
const HILL = [[290, 262], [396, 150]];
const HILL_T0 = 0.12, HILL_T1 = 0.8;   // where on the hill the little car starts / stops
const hillCar = t => {
  const x = lerp(HILL[0][0], HILL[1][0], t), y = lerp(HILL[0][1], HILL[1][1], t);
  const slope = deg(Math.atan2(HILL[1][1] - HILL[0][1], HILL[1][0] - HILL[0][0]));
  return `translate(${f1(x)} ${f1(y)}) rotate(${f1(slope)})`;
};
const gearD = (cx, cy, r, n) => {
  const P = 2 * Math.PI / n, pts = [];
  for (let i = 0; i < n; i++) {
    const t = i * P;
    pts.push([r - TOOTH, t - P * 0.3], [r + TOOTH, t - P * 0.15], [r + TOOTH, t + P * 0.15], [r - TOOTH, t + P * 0.3]);
  }
  return K.poly(pts.map(([rr, a]) => [cx + rr * Math.cos(a), cy + rr * Math.sin(a)])) + 'Z';
};
A.gears = function () {
  const pg = K.page('cwg'); pg.paper();
  pg.out('en-back', pg.path(`M${HILL[0][0]} ${HILL[0][1]}L${HILL[1][0]} ${HILL[1][1]}V262Z`, '#e0d9c6') + pg.line('M0 262H400', 1, C.steelD));
  let holes = '';
  for (let i = 0; i < 5; i++) { const t = i / 5 * 6.283; holes += pg.circ(BGX + Math.cos(t) * 44, BGY + Math.sin(t) * 44, 13, '#eef0f2'); }
  pg.out('en-move',
    `<g data-cw="big">${pg.path(gearD(BGX, BGY, BGR, BGN), pg.metal)}${holes}${pg.circ(BGX, BGY, 16, C.crank)}${pg.circ(BGX, BGY, 5, C.steel)}</g>` +
    `<g data-cw="small">${pg.path(gearD(SGX, SGY, SGR, SGN), C.steel)}${pg.circ(SGX, SGY, 10, C.crank)}${pg.circ(SGX, SGY, 4, C.steel)}</g>`);
  // a little car on the hill (local y = 0 is the road)
  pg.out('en-move', `<g data-cw="hcar" transform="${hillCar(HILL_T0)}"><g>` +
    pg.path('M-20 -8V-16Q-20 -20 -15 -21L-8 -22L-3 -30H9L15 -22L20 -20V-8Z', pg.paint) +
    K.wheel(-11, -7, 7, 'hw0') + K.wheel(11, -7, 7, 'hw1') + '</g></g>');
  pg.label(SGX, 70, 'Small gear', SGX, SGY - SGR - TOOTH, 'middle');
  pg.label(BGX, 292, 'Big gear', BGX, BGY + BGR + TOOTH - 2, 'middle');
  pg.label(356, 92, 'Hill', 376, 180, 'middle');
  return pg.svg('data-cwgears');
};
K.run({
  attr: 'data-cwgears', key: 'cwgears', T: GEAR_T,
  says: ['The <b>small gear</b> turns fast.', 'The <b>big gear</b> turns slowly, but strongly.', 'Strong is good for a <b>hill</b>!'],
  sayAt: [0, 0.3, 0.6],
  labels: ['Small gear', 'Big gear', 'Hill'],
  draw(u, set) {
    const k = ease(sub(u, 0.02, 0.98));
    const s = 360 * SMALL_TURNS * k, b = -s * SGN / BGN;
    set('small', 'transform', `rotate(${f1(s)} ${SGX} ${SGY})`);
    set('big', 'transform', `rotate(${f1(b)} ${BGX} ${BGY})`);
    // the car climbs, fades at the top and is back at the bottom by the end
    const t = u < 0.96 ? lerp(HILL_T0, HILL_T1, ease(sub(u, 0.6, 0.92))) : HILL_T0;
    const op = u < 0.92 ? 1 : u < 0.96 ? 1 - sub(u, 0.92, 0.96) : sub(u, 0.96, 1);
    set('hcar', 'transform', hillCar(t));
    set('hcar', 'opacity', f1(op * 100) / 100);
    set('hw0', 'transform', `rotate(${f1(-b * 3)} -11 -7)`);
    set('hw1', 'transform', `rotate(${f1(-b * 3)} 11 -7)`);
  }
});

// ============================================================ 6 wheels and axle
const AXLE_T = 6;
const AWL = 80, AWR = 320, AWY = 150;     // wheel centres (seen at a slant)
const TYRE_RX = 26, TYRE_RY = 72, RIM_RX = 17, RIM_RY = 50;
const AXLE_TURNS = 2;
const SPOKES = 5;
const spokeD = (cx, a, i) => {
  const t = a + i / SPOKES * 2 * Math.PI;
  return `M${cx} ${AWY}L${f1(cx + Math.sin(t) * (RIM_RX - 2))} ${f1(AWY - Math.cos(t) * (RIM_RY - 3))}`;
};
// stripes on the turning axle roll from top to bottom
const stripeD = a => {
  let d = '';
  for (let i = 0; i < 2; i++) {
    const y = f1(AWY - 7 + (((a / (2 * Math.PI)) * 2 + i / 2) % 1) * 14);
    d += `M${AWL + TYRE_RX} ${y}H174M226 ${y}H${AWR - TYRE_RX}`;
  }
  return d;
};
A.axle = function () {
  const pg = K.page('cwa'); pg.paper();
  pg.out('en-back', pg.shadow(200, 232, 170, 8));
  // shaft from the engine (top) into the gear box, the axle through it
  pg.out('en-block',
    pg.rect(192, 20, 208, 120, pg.metal) +
    `<text x="214" y="38" class="${pg.uid}-t" style="font-size:12px;fill:${C.steelD}">from the engine</text>` +
    pg.rect(AWL, AWY - 8, AWR, AWY + 8, pg.metalV));
  pg.out('en-move', pg.line(stripeD(0), 1, C.steelD, 'data-cw="axstripe"'));
  pg.out('en-move', pg.rect(174, 116, 226, 184, pg.hatch) + pg.circ(200, 150, 20, '#eef0f2') +
    `<g data-cw="agear">${pg.path(gearD(200, 150, 13, 8), pg.metal)}${pg.circ(200, 150, 4, C.steel)}</g>`);
  // the two wheels: tyre, rim and spokes (spoke ends set from the angle)
  for (const [cx, side] of [[AWL, 'l'], [AWR, 'r']]) {
    let sp = '';
    for (let i = 0; i < SPOKES; i++) sp += pg.line(spokeD(cx, 0, i), 4, C.steelD, `data-cw="sp${side}${i}"`);
    pg.out('en-move',
      `<ellipse cx="${cx}" cy="${AWY}" rx="${TYRE_RX}" ry="${TYRE_RY}" fill="${C.tyre}" stroke="${INK}" stroke-width="${LINE}"/>` +
      `<ellipse cx="${cx}" cy="${AWY}" rx="${RIM_RX}" ry="${RIM_RY}" fill="${C.steel}" stroke="${INK}" stroke-width="${LINE}"/>` + sp +
      `<ellipse cx="${cx}" cy="${AWY}" rx="5" ry="12" fill="${C.crank}" stroke="${INK}" stroke-width="${LINE}"/>` +
      `<ellipse data-cw="tog-${side}" cx="${cx}" cy="${AWY}" rx="${TYRE_RX + 6}" ry="${TYRE_RY + 6}" fill="none" stroke="${K.RED}" stroke-width="2.5" opacity="0"/>`);
  }
  pg.label(130, 104, 'Axle', 140, AWY - 6, 'middle');
  pg.label(250, 286, 'Wheels', AWR - 6, AWY + TYRE_RY - 4, 'middle');
  return pg.svg('data-cwaxle');
};
K.run({
  attr: 'data-cwaxle', key: 'cwaxle', T: AXLE_T,
  says: ['The <b>axle</b> is a strong bar.', 'It joins two <b>wheels</b>.', 'They always turn <b>together</b>!'],
  sayAt: [0, 0.33, 0.62],
  labels: ['Axle', 'Wheels', null],
  draw(u, set) {
    const a = 2 * Math.PI * AXLE_TURNS * ease(sub(u, 0.03, 0.97));
    for (const [cx, side] of [[AWL, 'l'], [AWR, 'r']]) {
      for (let i = 0; i < SPOKES; i++) set(`sp${side}${i}`, 'd', spokeD(cx, a, i));
      set(`tog-${side}`, 'opacity', u >= 0.62 && u < 1 ? 1 : 0);
    }
    set('agear', 'transform', `rotate(${f1(deg(a) * 1.6)} 200 150)`);
    set('axstripe', 'd', stripeD(a));
  }
});
})();
