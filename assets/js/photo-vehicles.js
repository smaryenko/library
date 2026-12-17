// Photo vehicle pages (cars, aircraft, ships books): one real photo per page,
// the vehicle cut out with ONE polygon (tr-body) and lifted off the page,
// plus a small tap animation picked by `kind`. Built on buildTrain() from
// assets/js/photocut.js (same look as books/trains).
//
//   VEH.page({ img, cut, kind, dir, lights })
//     img    img/<img>.webp (1000×667, drawn into the 1500×1000 viewBox)
//     cut    polygon in viewBox units (1500×1000)
//     kind   drive | siren | dig | fly | hover | launch | sail | speed | still
//     dir    1 = faces right, -1 = faces left, 0 = towards us / no heading
//     lights siren colour(s) for kind 'siren' (default blue)
//
// Every motion is sampled from TM helpers (photocut.js), so it eases, settles
// and returns home; the photo behind stays still.
(function () {
  'use strict';
  const SECS = 2.6;
  function box(cut) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    cut.forEach(([x, y]) => { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); });
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0, cx: (x0 + x1) / 2, cy: (y0 + y1) / 2 };
  }
  const { sm, tf, env, out, jitter, track, op } = window.TM;
  const PI2 = Math.PI * 2;

  function page(cfg) {
    const b = box(cfg.cut), d = cfg.dir || 0, kind = cfg.kind || 'drive';
    const rear = d < 0 ? b.x1 - b.w * 0.08 : b.x0 + b.w * 0.08;
    const front = d < 0 ? b.x0 + b.w * 0.08 : b.x1 - b.w * 0.08;
    const foot = `${b.cx.toFixed(0)}px ${b.y1.toFixed(0)}px`, mid = `${b.cx.toFixed(0)}px ${b.cy.toFixed(0)}px`;
    const s = Math.min(1.4, Math.max(0.6, b.w / 900));     // effect size follows the vehicle
    const fx = {}, tracks = [];
    const body = (fn, origin) => tracks.push(track('tr-body', SECS, fn, { origin }));
    const exhaust = (col, shade) => {
      fx['fx-tr'] = plume({ x: rear, y: b.y1 - b.h * 0.15, dx: -(d || 1) * 170 * s, dy: -150 * s, n: 9, r: 16 * s, grow: 3,
        life: 1.4, every: 0.16, color: col || '#e4e4e2', shade: shade || '#8f9196', opacity: 0.6, seed: 3 });
      tracks.push(plumeTrack('fx-tr', SECS));
    };
    if (kind === 'drive' || kind === 'siren') {
      // engine shake, roll forward a little, settle back
      body(t => { const [jx, jy] = jitter(t, 1.6, 26, 3); const e = env(t, 0.05, 0.9);
        return tf((d || 0) * 38 * out(t, 0.35, 0.72) + jx * e, jy * e, 0, 1); }, foot);
      exhaust();
      if (kind === 'siren') {
        const cols = [].concat(cfg.lights || '#4aa8ff');
        const y = b.y0 + b.h * 0.08, gx = b.cx;
        fx['fx-tr-2'] = gl => cols.map((c, i) =>
          `<circle cx="${(gx + (i - (cols.length - 1) / 2) * 90 * s).toFixed(0)}" cy="${y.toFixed(0)}" r="${(60 * s).toFixed(0)}" fill="${c}" filter="${gl}"/>`).join('');
        tracks.push(track('fx-tr-2', SECS, t => op(env(t, 0.04, 0.92) * (Math.sin(t * PI2 * 7) > 0 ? 0.95 : 0.15))));
      }
    } else if (kind === 'dig') {
      // a heavy machine: rocks on its tracks and kicks up dust at the front
      body(t => { const [jx, jy] = jitter(t, 1.4, 22, 5); const e = env(t, 0.05, 0.9);
        return tf(jx * e, jy * e, -(d || 1) * 1.8 * Math.sin(t * PI2 * 2) * e, 1); }, foot);
      fx['fx-tr'] = plume({ x: front, y: b.y1 - 20, dx: (d || 1) * 120 * s, dy: -90 * s, n: 10, r: 22 * s, grow: 3.2,
        life: 1.5, every: 0.15, color: '#d8c6a4', shade: '#9b8564', opacity: 0.7, seed: 6 });
      tracks.push(plumeTrack('fx-tr', SECS));
    } else if (kind === 'fly') {
      // glides forward, rises and dips, banks a touch
      body(t => { const e = env(t, 0.1, 0.85);
        return tf((d || 0) * 50 * out(t, 0.45, 0.75), -26 * Math.sin(t * PI2) * e, -(d || 0) * 2.2 * Math.sin(t * PI2) * e, 1); }, mid);
    } else if (kind === 'hover') {
      // floats up, sways gently, comes back down
      body(t => { const e = env(t, 0.12, 0.85);
        return tf(8 * Math.sin(t * PI2 * 1.5) * e, -30 * Math.sin(t * Math.PI), 1.6 * Math.sin(t * PI2 * 1.5) * e, 1); }, mid);
    } else if (kind === 'launch') {
      // shakes, lifts off on a flame, then settles back for the next tap
      body(t => { const [jx] = jitter(t, 2.2, 30, 7); const e = 1 - sm(0.8, 1, t);
        return tf(jx * e * (1 - sm(0.25, 0.5, t) * 0.6), -110 * sm(0.25, 0.75, t) * (1 - sm(0.82, 1, t)), 0, 1); }, foot);
      fx['fx-tr'] = plume({ x: b.cx, y: b.y1 - 30, dx: 0, dy: 160, n: 12, r: 26 * s, grow: 2.6, life: 1.1, every: 0.1,
        color: '#fff2c2', shade: '#ff8a3c', opacity: 0.95, seed: 4 });
      fx['fx-tr-2'] = plume({ x: b.cx, y: b.y1 + 10, dx: 0, dy: -60, n: 10, r: 40 * s, grow: 3.4, life: 2, every: 0.14,
        color: '#f1f0ec', shade: '#a9a7a2', opacity: 0.8, seed: 8 });
      tracks.push(plumeTrack('fx-tr', SECS), plumeTrack('fx-tr-2', SECS));
    } else if (kind === 'sail') {
      // rocks on the swell, bobs, a ring of ripples spreads at the waterline
      body(t => { const e = env(t, 0.1, 0.9);
        return tf((d || 0) * 14 * out(t, 0.4, 0.75), 7 * Math.sin(t * PI2 * 1.5) * e, 2.2 * Math.sin(t * PI2 * 1.25) * e, 1); }, foot);
      const wy = b.y1 - b.h * 0.04;
      fx['fx-tr'] = `<g fill="none" stroke="#ffffff" stroke-linecap="round">
        <ellipse cx="${b.cx.toFixed(0)}" cy="${wy.toFixed(0)}" rx="${(b.w * 0.55).toFixed(0)}" ry="${(b.h * 0.06 + 14).toFixed(0)}" stroke-width="5" opacity=".7"/>
        <ellipse cx="${b.cx.toFixed(0)}" cy="${wy.toFixed(0)}" rx="${(b.w * 0.66).toFixed(0)}" ry="${(b.h * 0.08 + 20).toFixed(0)}" stroke-width="3" opacity=".45"/></g>`;
      tracks.push(track('fx-tr', SECS, t => `${op(env(t, 0.1, 0.6) * (1 - t))};${tf(0, 0, 0, 0.85 + 0.3 * t)}`,
        { origin: `${b.cx.toFixed(0)}px ${wy.toFixed(0)}px` }));
    } else if (kind === 'speed') {
      // a fast boat: bounces over the waves, surges ahead, spray flies off the back
      body(t => { const e = env(t, 0.05, 0.88);
        return tf((d || 0) * 50 * out(t, 0.35, 0.72), -10 * Math.abs(Math.sin(t * PI2 * 3)) * e, -(d || 0) * 1.5 * Math.abs(Math.sin(t * PI2 * 3)) * e, 1); }, foot);
      const sx = d ? rear : b.cx, back = -(d || 0);
      fx['fx-tr'] = spray({ x: sx, y: b.y1 - b.h * 0.12, n: 26, vx: d ? [back * 420, back * 120] : [-260, 260], vy: [-520, -220],
        g: 1000, life: 0.9, every: 0.06, size: [5 * s, 11 * s], color: ['#ffffff', '#e6f4ff', '#cfe8f7'], seed: 9 });
      tracks.push(plumeTrack('fx-tr', SECS));
    } else {
      // still: a slow breath of light (oil platform, space station)
      body(t => tf(0, -8 * Math.sin(t * Math.PI), 0, 1 + 0.01 * Math.sin(t * Math.PI)), mid);
    }
    return buildTrain({ img: cfg.img, cuts: { 'tr-body': cfg.cut }, fx, tracks });
  }

  // Layered scene pages (beach book): up to four cut layers, each a list of
  // polygons, each with its own small move, plus one optional effect.
  //   VEH.scene({ img, cuts: { body, near, front, top }, moves: { body: 'bob' | [ 'hop', { delay } ], … },
  //               dir, fx: 'bubbles' | 'splash' | 'ripple' | 'sun' | 'sparkle', at: [x, y] })
  // moves: bob (floats on water), sway (umbrella, kite, palm), hop (jumps up
  // and lands with a squash), glide (moves forward and back), ride (bounces
  // over waves), toss (a ball flies up and comes down), wiggle (a quick
  // shake), still (a slow breath).
  const PART = { body: 'tr-body', near: 'tr-near', front: 'tr-front', top: 'tr-top' };
  const flat = c => (Array.isArray(c[0][0]) ? [].concat(...c) : c);
  function scene(cfg) {
    const d = cfg.dir || 0, fx = {}, tracks = [], cuts = {};
    Object.keys(PART).forEach(n => {
      if (!cfg.cuts[n]) return;
      cuts[PART[n]] = cfg.cuts[n];
      let mv = (cfg.moves || {})[n] || 'still', o = {};
      if (Array.isArray(mv)) { o = mv[1] || {}; mv = mv[0]; }
      const b = box(flat(cfg.cuts[n])), k = o.delay || 0, a = o.amp || 1;
      const foot = o.origin || `${b.cx.toFixed(0)}px ${b.y1.toFixed(0)}px`, mid = `${b.cx.toFixed(0)}px ${b.cy.toFixed(0)}px`;
      const T = fn => tracks.push(track(PART[n], SECS, fn, { origin: mv === 'toss' || mv === 'wiggle' ? (o.origin || mid) : foot }));
      if (mv === 'bob') T(t => { const e = env(t, 0.1, 0.9);
        return tf((d || 0) * 10 * a * out(t, 0.4, 0.75), -14 * a * Math.sin((t - k) * PI2 * 1.5) * e, 2 * a * Math.sin((t - k) * PI2 * 1.25) * e, 1); });
      else if (mv === 'sway') T(t => tf(0, 0, 3.2 * a * Math.sin((t - k) * PI2 * 1.5) * env(t, 0.1, 0.85), 1));
      else if (mv === 'hop') T(t => { const u = TM.cl((t - k) / 0.42, 0, 1), up = Math.sin(u * Math.PI);
        const land = TM.spring(t, k + 0.42, 3, 6);
        return tf(0, -70 * a * up, (d || 1) * 4 * a * up, 1) + ` scale(${(1 + 0.05 * up - 0.06 * land).toFixed(3)},${(1 - 0.03 * up + 0.06 * land).toFixed(3)})`; });
      else if (mv === 'glide') T(t => { const e = env(t, 0.1, 0.88);
        return tf((d || 1) * 60 * a * out(t, 0.4, 0.75), 8 * a * Math.sin(t * PI2 * 2) * e, -(d || 0) * 1.5 * Math.sin(t * PI2 * 2) * e, 1); });
      else if (mv === 'ride') T(t => { const e = env(t, 0.05, 0.88);
        return tf((d || 0) * 45 * a * out(t, 0.35, 0.72), -12 * a * Math.abs(Math.sin(t * PI2 * 3)) * e, -(d || 0) * 2 * Math.abs(Math.sin(t * PI2 * 3)) * e, 1); });
      else if (mv === 'toss') T(t => { const u = TM.cl((t - k) / 0.7, 0, 1);
        return tf((d || 1) * -60 * a * u, -220 * a * Math.sin(u * Math.PI), (d || 1) * -360 * u, 1); });
      else if (mv === 'wiggle') T(t => tf(0, 0, 5 * a * TM.spring(t, k, 3, 3.5), 1));
      else T(t => tf(0, -8 * a * Math.sin(t * Math.PI), 0, 1 + 0.01 * Math.sin(t * Math.PI)));
    });
    const all = box([].concat(...Object.values(cuts).map(flat)));
    const [ax, ay] = cfg.at || [all.cx, all.y1 - all.h * 0.08];
    const s = Math.min(1.4, Math.max(0.6, all.w / 900));
    if (cfg.fx === 'bubbles') {
      fx['fx-tr'] = spray({ x: ax, y: ay, n: 22, vx: [-50, 50], vy: [-260, -120], g: -60, life: 1.6, every: 0.08,
        size: [5 * s, 12 * s], color: ['rgba(255,255,255,.85)', 'rgba(220,245,255,.8)'], seed: 11 });
      tracks.push(plumeTrack('fx-tr', SECS));
    } else if (cfg.fx === 'splash') {
      const back = -(d || 0);
      fx['fx-tr'] = spray({ x: ax, y: ay, n: 26, vx: d ? [back * 420, back * 120] : [-260, 260], vy: [-520, -220],
        g: 1000, life: 0.9, every: 0.06, size: [5 * s, 11 * s], color: ['#ffffff', '#e6f4ff', '#cfe8f7'], seed: 9 });
      tracks.push(plumeTrack('fx-tr', SECS));
    } else if (cfg.fx === 'ripple') {
      fx['fx-tr'] = `<g fill="none" stroke="#ffffff" stroke-linecap="round">
        <ellipse cx="${ax.toFixed(0)}" cy="${ay.toFixed(0)}" rx="${(all.w * 0.5).toFixed(0)}" ry="${(all.h * 0.05 + 14).toFixed(0)}" stroke-width="5" opacity=".7"/>
        <ellipse cx="${ax.toFixed(0)}" cy="${ay.toFixed(0)}" rx="${(all.w * 0.62).toFixed(0)}" ry="${(all.h * 0.07 + 20).toFixed(0)}" stroke-width="3" opacity=".45"/></g>`;
      tracks.push(track('fx-tr', SECS, t => `${op(env(t, 0.1, 0.6) * (1 - t))};${tf(0, 0, 0, 0.85 + 0.3 * t)}`,
        { origin: `${ax.toFixed(0)}px ${ay.toFixed(0)}px` }));
    } else if (cfg.fx === 'sun') {
      fx['fx-tr-2'] = gl => `<circle cx="${ax}" cy="${ay}" r="${cfg.r || 90}" fill="#fff4c8" filter="${gl}"/>`;
      tracks.push(track('fx-tr-2', SECS, t => `${op(0.85 * env(t, 0.2, 0.7))};${tf(0, 0, 0, 1 + 0.35 * Math.sin(t * Math.PI))}`,
        { origin: `${ax}px ${ay}px` }));
    } else if (cfg.fx === 'sparkle') {
      fx['fx-tr'] = spray({ x: ax, y: ay, n: 16, vx: [-200, 200], vy: [-340, -120], g: 300, life: 1.1, every: 0.07,
        size: [4 * s, 8 * s], color: ['#fff6c2', '#ffffff', '#ffd76a'], seed: 13 });
      tracks.push(plumeTrack('fx-tr', SECS));
    }
    return buildTrain({ img: cfg.img, cuts, fx, tracks });
  }
  window.VEH = { page, scene };
})();
