// UP, UP, DELIVERY!: the jigsaw. A real jigsaw cut in code from a floor's picture:
// a grid of edges with tabs (directions seeded per floor and mode, so a floor is
// always cut the same way), one canvas per piece, scattered round the frame.
// Pieces snap to each other anywhere (they then move as a group) and to the
// frame; the snap is generous (a third of a piece). No fail state: hint() wiggles
// a piece and shows where it goes, finish() puts every piece in place.
//
// Pointer handlers stop propagation (the engine turns a 60 px window swipe into a
// page turn, see daynight/slider.js), and a cancelable 'picture-activate' is
// cancelled during a drag. Keyboard: Space picks the next piece, the arrow keys
// move it (Shift: small steps), Enter puts it down, Esc lets it go.
//
//   DeliveryJigsaw.create({ host, image, cols, rows, seed, frame: () => {x, y, w, h},
//                           onSolved, onSwipe(dir), say(text) })
//     -> { layout(), hint(), finish(), destroy(), el }
(function () {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(s) { s >>>= 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  // one tab, in edge units: u along the edge (0..1), v out of the piece (x edge length)
  const TAB = [[0.36, 0], [0.43, 0, 0.46, 0.04, 0.44, 0.07], [0.40, 0.11, 0.33, 0.13, 0.35, 0.19],
    [0.37, 0.25, 0.63, 0.25, 0.65, 0.19], [0.67, 0.13, 0.60, 0.11, 0.56, 0.07], [0.54, 0.04, 0.57, 0, 0.64, 0]];
  function edge(p, ax, ay, bx, by, dir) {
    if (!dir) { p.lineTo(bx, by); return; }
    const dx = bx - ax, dy = by - ay;            // outward normal of a clockwise outline = (dy, -dx)
    const P = (u, v) => [ax + dx * u + dy * v * dir, ay + dy * u - dx * v * dir];
    p.lineTo(...P(TAB[0][0], TAB[0][1]));
    for (let i = 1; i < TAB.length; i++) { const t = TAB[i]; p.bezierCurveTo(...P(t[0], t[1]), ...P(t[2], t[3]), ...P(t[4], t[5])); }
    p.lineTo(bx, by);
  }
  function create(o) {
    const IW = o.image.width, IH = o.image.height, C = o.cols, R = o.rows, N = C * R;
    const pw = IW / C, ph = IH / R, M = Math.ceil(0.27 * Math.max(pw, ph)) + 2;
    const SNAPX = pw / 3, SNAPY = ph / 3;
    const rand = rng(o.seed || 1);
    const hE = [], vE = [];                       // hE[r][c]: edge above row r (+1 = tab down); vE[r][c]: edge left of col c (+1 = tab right)
    for (let r = 0; r < R; r++) { hE[r] = []; vE[r] = []; for (let c = 0; c < C; c++) { hE[r][c] = rand() < 0.5 ? 1 : -1; vE[r][c] = rand() < 0.5 ? 1 : -1; } }
    const board = document.createElement('div');
    board.className = 'dl-board';
    board.tabIndex = 0;
    board.setAttribute('role', 'application');
    board.setAttribute('aria-roledescription', 'jigsaw puzzle');
    board.setAttribute('aria-label', `Jigsaw puzzle with ${N} pieces. Press Space to pick up a piece, the arrow keys to move it and Enter to put it down. The Hint and Finish it buttons help.`);
    // the guide: the same picture, faint, drawn exactly where the pieces go (1:1
    // with them), so nothing from the floors around can show through the frame
    const guide = document.createElement('canvas');
    guide.className = 'dl-guide'; guide.setAttribute('aria-hidden', 'true');
    guide.width = IW; guide.height = IH;
    { const gg = guide.getContext('2d'); gg.fillStyle = '#1c1611'; gg.fillRect(0, 0, IW, IH); gg.globalAlpha = 0.3; gg.drawImage(o.image, 0, 0, IW, IH); }
    board.appendChild(guide);
    const ghost = document.createElement('div');
    ghost.className = 'dl-target'; ghost.setAttribute('aria-hidden', 'true');
    board.appendChild(ghost);
    function placeGuide() {
      Object.assign(guide.style, { left: fr.x + 'px', top: fr.y + 'px', width: fr.w + 'px', height: fr.h + 'px' });
    }
    // the gold edge of a loose piece is drawn into its canvas (a CSS filter stack on
    // every piece used too much memory on phones and could crash/reload the tab)
    function paint(p, gold) {
      if (p.gold === gold) return;
      p.gold = gold;
      const cv = p.el, g = cv.getContext('2d');
      g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, cv.width, cv.height);
      g.translate(M, M);
      g.save(); g.clip(p.path); g.drawImage(o.image, -p.c * pw, -p.r * ph);
      g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,0.35)'; g.translate(1, 1); g.stroke(p.path); g.translate(-1, -1);
      g.restore();
      if (gold) { g.lineWidth = 3; g.strokeStyle = '#f2c443'; g.stroke(p.path); }
      else { g.lineWidth = 1.6; g.strokeStyle = 'rgba(40,25,10,0.55)'; g.stroke(p.path); }
    }
    const pieces = [], groups = [];
    let zc = 10, s = 1, fr = { x: 0, y: 0, w: 1, h: 1 }, solved = false, sel = null;
    for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
      const path = new Path2D();
      path.moveTo(0, 0);
      edge(path, 0, 0, pw, 0, r === 0 ? 0 : -hE[r][c]);
      edge(path, pw, 0, pw, ph, c === C - 1 ? 0 : vE[r][c + 1]);
      edge(path, pw, ph, 0, ph, r === R - 1 ? 0 : hE[r + 1][c]);
      edge(path, 0, ph, 0, 0, c === 0 ? 0 : -vE[r][c]);
      path.closePath();
      const cv = document.createElement('canvas');
      cv.width = Math.ceil(pw + 2 * M); cv.height = Math.ceil(ph + 2 * M);
      cv.className = 'dl-piece';
      board.appendChild(cv);
      const p = { r, c, el: cv, path, g: null, gold: null };
      paint(p, true);
      pieces.push(p);
      const grp = { x: 0, y: 0, set: [p], placed: false };
      p.g = grp; groups.push(grp);
    }
    const hitCtx = document.createElement('canvas').getContext('2d');
    const at = (r, c) => (r >= 0 && c >= 0 && r < R && c < C) ? pieces[r * C + c] : null;
    function place(p) {
      const x = fr.x + (p.g.x + p.c * pw - M) * s, y = fr.y + (p.g.y + p.r * ph - M) * s;
      p.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
    }
    const placeGroup = g => g.set.forEach(place);
    function size() {
      pieces.forEach(p => { p.el.style.width = (p.el.width * s) + 'px'; p.el.style.height = (p.el.height * s) + 'px'; });
    }
    // scatter round the frame: the best of a few random spots (least over the frame)
    function scatter() {
      const sf = o.safe ? o.safe() : { left: 0, top: 58, bot: 128 };
      const W = innerWidth, H = innerHeight, top = sf.top, bot = sf.bot, L = sf.left, used = [];
      const pwS = pw * s, phS = ph * s;
      const ov = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
      const order = pieces.slice().sort(() => rand() - 0.5);
      order.forEach(p => {
        let best = null, bs = Infinity;
        for (let k = 0; k < 30; k++) {
          const b = { x: L + 8 + rand() * Math.max(1, W - L - pwS - 16), y: top + rand() * Math.max(1, H - top - bot - phS), w: pwS, h: phS };
          const sc = ov(b, fr) * 1.0 + used.reduce((a, u) => a + ov(b, u) * 0.6, 0);
          if (sc < bs) { bs = sc; best = b; }
        }
        used.push(best);
        let gx = (best.x - fr.x) / s - p.c * pw, gy = (best.y - fr.y) / s - p.r * ph;
        if (Math.abs(gx) < SNAPX * 1.5 && Math.abs(gy) < SNAPY * 1.5) gy += ph * 1.6;   // never start in place
        p.g.x = gx; p.g.y = gy;
        p.el.style.zIndex = ++zc;
      });
    }
    // keep every loose group reachable after a resize
    function clampGroup(g) {
      if (g.placed) return;
      const minX = Math.min(...g.set.map(p => p.c)), maxX = Math.max(...g.set.map(p => p.c)) + 1;
      const minY = Math.min(...g.set.map(p => p.r)), maxY = Math.max(...g.set.map(p => p.r)) + 1;
      const L = o.safe ? o.safe().left : 0;
      const lx = (L + 8 - fr.x) / s - minX * pw, hx = (innerWidth - 8 - fr.x) / s - maxX * pw;
      const ly = (50 - fr.y) / s - minY * ph, hy = (innerHeight - 8 - fr.y) / s - maxY * ph;
      g.x = Math.min(Math.max(g.x, lx), Math.max(lx, hx));
      g.y = Math.min(Math.max(g.y, ly), Math.max(ly, hy));
    }
    function layout() {
      const old = s;
      fr = o.frame(); s = fr.w / IW;
      size();
      if (old !== s || true) groups.forEach(clampGroup);
      pieces.forEach(place);
      placeGuide();
      ghost.style.width = (pw * s) + 'px'; ghost.style.height = (ph * s) + 'px';
    }
    function merge(a, b) {          // a joins b (b's position wins)
      if (a === b) return b;
      a.set.forEach(p => { p.g = b; b.set.push(p); });
      groups.splice(groups.indexOf(a), 1);
      if (sel === a) sel = b;
      return b;
    }
    function settle(g, animate) {
      if (animate !== 'quiet') o.onMove && o.onMove();
      let changed = true, snapped = false;
      while (changed) {
        changed = false;
        if (!g.placed && Math.abs(g.x) < SNAPX && Math.abs(g.y) < SNAPY) {
          g.x = 0; g.y = 0; g.placed = true; changed = snapped = true;
          const home = groups.find(h => h !== g && h.placed);
          if (home) g = merge(g, home);
        }
        for (const p of g.set) {
          for (const [dr, dc] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
            const q = at(p.r + dr, p.c + dc);
            if (!q || q.g === g) continue;
            const h = q.g;
            if (Math.abs(g.x - h.x) < SNAPX && Math.abs(g.y - h.y) < SNAPY) {
              const keep = h.placed || !g.placed ? h : g;
              g = keep === h ? merge(g, h) : merge(h, g);
              changed = snapped = true; break;
            }
          }
          if (changed) break;
        }
      }
      if (g.placed) g.set.forEach(p => { paint(p, false); p.el.classList.add('is-placed'); p.el.style.zIndex = 2; });
      if (animate && snapped && !REDUCED) g.set.forEach(p => { p.el.classList.add('is-snap'); setTimeout(() => p.el.classList.remove('is-snap'), 180); });
      placeGroup(g);
      if (snapped) o.say && o.say(g.placed ? 'It fits!' : 'Click! Two pieces fit together.');
      check();
      return g;
    }
    function check() {
      if (solved) return;
      if (groups.length === 1 && !groups[0].placed) { const g = groups[0]; g.x = 0; g.y = 0; g.placed = true; placeGroup(g); }
      if (groups.length === 1 && groups[0].placed) {
        solved = true; sel = null;
        board.classList.add('is-solved');
        o.say && o.say('The picture is fixed!');
        setTimeout(() => o.onSolved && o.onSolved(), REDUCED ? 0 : 450);
      }
    }
    function raise(g) { g.set.forEach(p => { p.el.style.zIndex = ++zc; }); }
    // --- pointer: drag a group (the top piece whose outline holds the point) ---
    function pick(x, y) {
      const hits = pieces.filter(p => !p.g.placed).sort((a, b) => (+b.el.style.zIndex) - (+a.el.style.zIndex));
      for (const p of hits) {
        const lx = (x - fr.x) / s - (p.g.x + p.c * pw), ly = (y - fr.y) / s - (p.g.y + p.r * ph);
        if (lx < -M || ly < -M || lx > pw + M || ly > ph + M) continue;
        if (hitCtx.isPointInPath(p.path, lx, ly)) return p;
      }
      return null;
    }
    // a finger that just misses a piece: the loose piece whose box is nearest (within 28px)
    function near(x, y) {
      let best = null, bd = 28;
      pieces.forEach(p => {
        if (p.g.placed) return;
        const l = fr.x + (p.g.x + p.c * pw) * s, t = fr.y + (p.g.y + p.r * ph) * s;
        const dx = Math.max(l - x, 0, x - (l + pw * s)), dy = Math.max(t - y, 0, y - (t + ph * s)), d = Math.hypot(dx, dy);
        if (d < bd || (d === bd && best && +p.el.style.zIndex > +best.el.style.zIndex)) { bd = d; best = p; }
      });
      return best;
    }
    let drag = null;
    const stop = e => e.stopPropagation();
    board.addEventListener('pointerdown', e => {
      stop(e);
      window.dispatchEvent(new Event('pointercancel'));   // the engine's pull-to-refresh must not track a piece drag
      if (solved || drag) return;   // a second finger does nothing
      const p = pick(e.clientX, e.clientY) || (e.pointerType !== 'mouse' && near(e.clientX, e.clientY));
      drag = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, g: p ? p.g : null };
      if (p) { raise(p.g); p.g.set.forEach(q => q.el.classList.add('is-drag')); setSel(null); }
      try { board.setPointerCapture(e.pointerId); } catch (_) { /* ok */ }
      e.preventDefault();
    });
    board.addEventListener('pointermove', e => {
      stop(e);
      if (!drag || e.pointerId !== drag.id || !drag.g) return;
      drag.g.x += (e.clientX - drag.x) / s; drag.g.y += (e.clientY - drag.y) / s;
      drag.x = e.clientX; drag.y = e.clientY;
      placeGroup(drag.g);
    });
    const end = e => {
      stop(e);
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (d.g) { d.g.set.forEach(q => q.el.classList.remove('is-drag')); clampGroup(d.g); settle(d.g, true); return; }
      // a drag that missed a piece does nothing: it used to count as a swipe and
      // send the reader down a floor (and on to the street) mid-puzzle
    };
    board.addEventListener('pointerup', end);
    board.addEventListener('pointercancel', end);
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchmove', 'touchend'].forEach(t => board.addEventListener(t, stop));
    const onActivate = e => { if (drag || sel) e.preventDefault(); };
    window.addEventListener('picture-activate', onActivate, true);
    // --- keyboard ---
    function setSel(g) {
      pieces.forEach(p => p.el.classList.toggle('is-sel', !!g && p.g === g));
      sel = g;
    }
    function where(g) {
      const h = g.x > SNAPX ? 'left' : g.x < -SNAPX ? 'right' : '', v = g.y > SNAPY ? 'up' : g.y < -SNAPY ? 'down' : '';
      return [h, v].filter(Boolean).join(' and ');
    }
    board.addEventListener('keydown', e => {
      if (solved) return;
      const k = e.key;
      const loose = groups.filter(g => !g.placed);
      if (k === ' ' || k === 'Spacebar' || ((k === 'Enter') && !sel)) {
        e.preventDefault(); stop(e);
        if (!loose.length) return;
        const i = sel ? (loose.indexOf(sel) + 1) % loose.length : 0;
        setSel(loose[i]); raise(loose[i]);
        o.say && o.say(`Piece picked up. Move it ${where(loose[i]) || 'a little'}, then press Enter.`);
        return;
      }
      if (!sel) return;
      const step = e.shiftKey ? Math.min(pw, ph) / 10 : Math.min(pw, ph) / 3;
      const mv = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }[k];
      if (mv) { e.preventDefault(); stop(e); sel.x += mv[0]; sel.y += mv[1]; clampGroup(sel); placeGroup(sel); return; }
      if (k === 'Enter') {
        e.preventDefault(); stop(e);
        const g = settle(sel, true);
        if (!g.placed && !solved) o.say && o.say(`Not yet. Move it ${where(g) || 'a little'}.`);
        if (g.placed || solved) setSel(null); else setSel(g);
        return;
      }
      if (k === 'Escape' || k === 'Esc') { e.preventDefault(); stop(e); setSel(null); }
    });
    // --- help ---
    function hint() {
      if (solved) return;
      const loose = pieces.filter(p => !p.g.placed);
      if (!loose.length) return;
      const next = loose.find(p => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => { const q = at(p.r + a, p.c + b); return q && q.g.placed; }))
        || loose.find(p => (p.r === 0 || p.r === R - 1) && (p.c === 0 || p.c === C - 1)) || loose[0];
      raise(next.g);
      next.g.set.forEach(q => { q.el.classList.remove('is-hint'); void q.el.offsetWidth; q.el.classList.add('is-hint'); });
      ghost.style.transform = `translate(${(fr.x + next.c * pw * s).toFixed(1)}px, ${(fr.y + next.r * ph * s).toFixed(1)}px)`;
      ghost.classList.remove('is-on'); void ghost.offsetWidth; ghost.classList.add('is-on');
      o.say && o.say('This piece goes in the glowing spot.');
    }
    function finish() {
      if (solved) return;
      board.classList.add('is-finishing');
      groups.slice().forEach(g => { g.x = 0; g.y = 0; });
      while (groups.length > 1) merge(groups[1], groups[0]);
      groups[0].placed = true;
      pieces.forEach(p => { paint(p, false); p.el.classList.add('is-placed'); place(p); });
      check();
    }
    o.host.appendChild(board);
    fr = o.frame(); s = fr.w / IW;
    size(); scatter(); pieces.forEach(place); placeGuide();
    ghost.style.width = (pw * s) + 'px'; ghost.style.height = (ph * s) + 'px';
    return {
      el: board, layout, hint, finish,
      isSolved: () => solved,
      destroy() { window.removeEventListener('picture-activate', onActivate, true); board.remove(); }
    };
  }
  window.DeliveryJigsaw = { create };
})();
