// UP, UP, DELIVERY!: the tower scene (window.DeliveryTower, used by pages.js as
// window.BOOK_SCENE). One full-stage layer over the engine (body.dl-up hides the
// engine's book, caption and page nav, like rocketcat's body.cm-up): the floors
// stacked into one tall building (the stone slab at the bottom of each floor covers
// the beams of the floor below), a camera that rises from floor to floor, the
// delivery man (sprite frames) walking and climbing the stairs, the jigsaw of the
// current floor, the caption and the buttons.
//
// The tower keeps its own floor index: going up is locked until the floor's
// puzzle is solved, so the engine's next/prev are never used (arrow keys are
// caught in the capture phase, the layer stops pointer events). Back goes down.
// localStorage: 'delivery.mode' (easy | medium | hard), 'delivery.solved' (floor ids).
(function () {
  'use strict';
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const MODES = { easy: [3, 2], medium: [4, 3], hard: [6, 4] };
  const MODE_NAMES = { easy: 'small parcel, 6 pieces', medium: 'middle parcel, 12 pieces', hard: 'big parcel, 24 pieces' };
  const OVER = 0.10;                 // how much of a floor the slab of the floor above covers
  const MAN_H = 0.30;                // the delivery man's height, of a floor's height
  const store = {
    get(k, d) { try { const v = localStorage.getItem('delivery.' + k); return v == null ? d : JSON.parse(v); } catch (_) { return d; } },
    set(k, v) { try { localStorage.setItem('delivery.' + k, JSON.stringify(v)); } catch (_) { /* private mode */ } }
  };
  let F, ART, N, layer, tower, floors = [], man, manImg, cap, capText, capNote, live, btn = {}, mounted = false;
  let touched = false, cur = 0, busy = false, puzzle = null, mode = store.get('mode', 'medium'), solved = new Set(store.get('solved', []));
  let geo = { x: 0, y: 0, w: 800, h: 600 }, finaleDone = false, kiteEl = null;
  const manState = { floor: 0, x: 0.5, y: 0.88, pose: 'stand', flip: 1, k: 1, o: 1 };
  if (!MODES[mode]) mode = 'medium';
  const img = n => 'img/' + n + '.webp';
  // a second up/down press while a move plays: the move finishes at once, then the next one runs
  let hurry = false, queued = null, wakers = [];
  const wait = ms => new Promise(res => {
    if (REDUCED || hurry) return res();
    const done = () => { clearTimeout(t); wakers = wakers.filter(x => x !== done); res(); };
    const t = setTimeout(done, ms); wakers.push(done);
  });
  function rush(dir) { queued = dir; hurry = true; tower.classList.add('is-instant'); wakers.slice().forEach(f => f()); }
  // end of a move: run a queued press; true = it took over
  function flush() {
    hurry = false;
    const q = queued; queued = null;
    if (q === 'down' && cur > 0) { down(); return true; }
    if (q === 'up' && cur < N - 1 && isOpen(cur)) { up(); return true; }
    return false;
  }
  const say = t => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };
  const hasPuzzle = i => F[i].puzzle !== false;
  const isOpen = i => !hasPuzzle(i) || solved.has(F[i].id);
  // the delivery man is only seen on the street and on the roof (not over the puzzles)
  const showMan = i => i === 0 || i === N - 1;
  const hideMan = () => { if (man && man.parentNode) man.remove(); };
  // --- geometry -------------------------------------------------------------------
  // short landscape (a phone on its side): caption + buttons in a column on the left
  const sideMode = () => innerWidth > innerHeight * 1.3 && innerHeight < 560;
  let safe = { left: 0, top: 58, bot: 128 };   // screen room the UI leaves free (pieces use it too)
  function frameGeo() {
    const W = innerWidth, H = innerHeight, side = sideMode();
    document.body.classList.toggle('dl-side', side);
    const uiEl = layer.querySelector('.dl-ui');
    if (side) {
      // one column of buttons on the left (like the other books), a one-line caption at the bottom
      safe = { left: 64, top: 10, bot: Math.max(36, (uiEl ? uiEl.offsetHeight : 34) + 8) };
    } else {
      // the real height of caption + buttons, so the text never covers the picture
      safe = { left: 0, top: 60, bot: Math.max(96, (uiEl ? uiEl.offsetHeight : 116) + 10) };
    }
    const top = safe.top, bot = safe.bot, AW = W - safe.left;
    const portrait = H > W * 1.1;
    let w = portrait ? W * 0.96 : side ? AW * 0.8 : Math.min(W * 0.64, (H - top - bot) * 4 / 3);
    w = Math.min(w, (H - top - bot) * 4 / 3);
    const h = w * 3 / 4;
    return { x: safe.left + (AW - w) / 2, y: top + (H - top - bot - h) / 2, w, h };
  }
  const floorTop = i => (N - 1 - i) * geo.h * (1 - OVER);
  function cameraTo(i, instant) {
    tower.classList.toggle('is-instant', !!instant || REDUCED);
    tower.style.transform = `translate(${geo.x.toFixed(1)}px, ${(geo.y - floorTop(i)).toFixed(1)}px)`;
    if (instant || REDUCED) { void tower.offsetWidth; }
  }
  function layout() {
    geo = frameGeo();
    tower.style.width = geo.w + 'px';
    tower.style.height = (floorTop(0) + geo.h) + 'px';
    floors.forEach((f, i) => { f.style.top = floorTop(i) + 'px'; f.style.width = geo.w + 'px'; f.style.height = geo.h + 'px'; });
    cameraTo(cur, true);
    drawMan();
    if (puzzle) puzzle.layout();
  }
  // --- floors ---------------------------------------------------------------------
  function buildFloor(f, i) {
    const d = document.createElement('div');
    d.className = 'dl-floor dl-' + f.id;
    d.style.zIndex = i + 1;
    d.setAttribute('aria-hidden', 'true');
    const sp = (ART.floors[f.id] || {});
    let h = `<img class="dl-bg" src="${img(f.id)}" alt="" draggable="false">`;
    for (const name in sp) {
      const b = sp[name], W = ART.size[0], H = ART.size[1];
      h += `<div class="dl-spr" style="left:${(b.x / W * 100).toFixed(2)}%;top:${(b.y / H * 100).toFixed(2)}%;width:${(b.w / W * 100).toFixed(2)}%;height:${(b.h / H * 100).toFixed(2)}%"><img src="${img(f.id + '-' + name)}" alt="" draggable="false"></div>`;
    }
    // no per-floor animations: only a glow that rides across the picture once it is fixed
    d.innerHTML = h + '<div class="dl-shine" aria-hidden="true"></div>';
    return d;
  }
  function floorStates() {
    floors.forEach((d, i) => {
      d.classList.toggle('is-ahead', i > cur && !isOpen(i));
      d.classList.toggle('is-ghost', i === cur && !isOpen(i));
      d.classList.toggle('is-live', Math.abs(i - cur) <= 1);
      d.classList.toggle('is-cur', i === cur);
    });
  }
  // --- the parcels on the street (mode choice) --------------------------------------
  // a cardboard box: three shaded faces, brown packing tape, a shipping label with
  // a barcode (no letters); gradient ids are unique per box
  let parcelN = 0;
  const parcelSvg = () => { const u = 'pc' + (++parcelN); return `<svg viewBox="0 0 60 54" aria-hidden="true">` +
    `<defs><linearGradient id="${u}t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e9c48f"/><stop offset="1" stop-color="#d2a86d"/></linearGradient>` +
    `<linearGradient id="${u}f" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#c99a5e"/><stop offset="1" stop-color="#b3824a"/></linearGradient>` +
    `<linearGradient id="${u}s" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a87843"/><stop offset="1" stop-color="#8e6134"/></linearGradient></defs>` +
    `<ellipse cx="30" cy="50" rx="25" ry="3.2" fill="#000" opacity=".22"/>` +
    // faces: top, front (left), side (right)
    `<path d="M5 15 L33 7 L55 13 L27 22 Z" fill="url(#${u}t)"/>` +
    `<path d="M5 15 L27 22 L27 49 L5 41 Z" fill="url(#${u}f)"/>` +
    `<path d="M27 22 L55 13 L55 40 L27 49 Z" fill="url(#${u}s)"/>` +
    // the flap seam on top and the packing tape over it and down the front
    `<path d="M19 11 L41 17.5" stroke="#9c7040" stroke-width=".7" opacity=".7"/>` +
    `<path d="M17.5 11.5 L20.5 10.6 L43 17 L40 18 Z" fill="#c38b45" opacity=".95"/>` +
    `<path d="M40 18 L43 17 L43 44.5 L40 45.5 Z" fill="#a8763a" opacity=".9"/>` +
    // the shipping label with a barcode
    `<path d="M9 24 L22 28 L22 37 L9 33 Z" fill="#fbf8f0"/>` +
    `<g stroke="#2b2b2b" stroke-width=".8">${[0, 1.6, 2.6, 4, 5, 6.8, 8, 9.2, 10.6].map(k => `<path d="M${10.5 + k} ${29.6 + k * 0.31} l0 3.6"/>`).join('')}</g>` +
    // edges
    `<path d="M5 15 L33 7 L55 13 L55 40 L27 49 L5 41 Z M27 22 L27 49 M5 15 L27 22 L55 13" fill="none" stroke="#6b4a26" stroke-width=".9" stroke-linejoin="round" opacity=".8"/>` +
    `</svg>`; };
  function buildParcels(street) {
    const box = document.createElement('div');
    box.className = 'dl-parcels';
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', 'Pick a parcel: how many pieces each puzzle has');
    [['easy', 6, 0.20], ['medium', 12, 0.25], ['hard', 24, 0.31]].forEach(([m, n, w], k) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'dl-parcel'; b.dataset.mode = m;
      b.style.width = (w * 100) + '%';
      b.setAttribute('aria-label', `${MODE_NAMES[m]}: start the delivery`);
      b.innerHTML = parcelSvg() + `<span>${n}</span>`;
      b.addEventListener('click', e => { e.stopPropagation(); setMode(m); if (cur === 0) up(); });
      box.appendChild(b);
    });
    street.appendChild(box);
    street.removeAttribute('aria-hidden');
  }
  function setMode(m) {
    mode = m; store.set('mode', m);
    document.querySelectorAll('.dl-parcel').forEach(b => b.classList.toggle('is-on', b.dataset.mode === m));
    btn.mode.dataset.mode = m;
    btn.mode.setAttribute('aria-label', `Puzzle size: ${MODE_NAMES[m]}. Tap to change; the puzzle on this floor starts again with the new size.`);
  }
  // --- the delivery man -----------------------------------------------------------
  function drawMan() {
    const st = manState, P = ART.man[st.pose] || ART.man.stand, S = ART.man.stand;
    const h = geo.h * (F[st.floor].manH || MAN_H) * st.k * (P.h / S.h), w = h * P.w / P.h;
    // the man lives inside his floor's box (so the slab of the floor above covers him
    // at the top of the stairs); x, y are his feet in fractions of that floor
    const x = st.x * geo.w - w / 2, y = st.y * geo.h - h;
    if (manImg.dataset.pose !== st.pose) { manImg.src = img('man-' + st.pose); manImg.dataset.pose = st.pose; }
    man.style.width = w.toFixed(1) + 'px'; man.style.height = h.toFixed(1) + 'px';
    man.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) scaleX(${st.flip})`;
    man.style.opacity = st.o;
  }
  // move the man (fractions of a floor) with a frame cycle; resolves at the end
  function walk(to, ms, poses, k1, o1) {
    const st = manState, x0 = st.x, y0 = st.y, k0 = st.k, o0 = st.o;
    if (Math.abs(to[0] - x0) > 0.005) st.flip = to[0] < x0 ? -1 : 1;
    if (REDUCED || !ms || hurry) { st.x = to[0]; st.y = to[1]; st.k = k1 == null ? k0 : k1; st.o = o1 == null ? o0 : o1; st.pose = poses[0]; drawMan(); return Promise.resolve(); }
    return new Promise(res => {
      const t0 = performance.now();
      const tick = now => {
        const t = hurry ? 1 : Math.min(1, (now - t0) / ms), e = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        st.x = x0 + (to[0] - x0) * t; st.y = y0 + (to[1] - y0) * e;
        if (k1 != null) st.k = k0 + (k1 - k0) * t;
        if (o1 != null) st.o = o0 + (o1 - o0) * t;
        st.pose = t < 1 ? poses[Math.floor((now - t0) / 190) % poses.length] : poses[0];
        drawMan();
        if (t < 1) requestAnimationFrame(tick); else res();
      };
      requestAnimationFrame(tick);
    });
  }
  const putMan = (floor, at, pose, flip, k, o) => { Object.assign(manState, { floor, x: at[0], y: at[1], pose, flip: flip || 1, k: k || 1, o: o == null ? 1 : o }); floors[floor].appendChild(man); drawMan(); };
  // --- puzzle ---------------------------------------------------------------------
  function loadImage(src) { return new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; }); }
  async function composite(i) {
    const f = F[i], sp = ART.floors[f.id] || {}, [W, H] = ART.size;
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d');
    const bg = await loadImage(img(f.id)); if (bg) g.drawImage(bg, 0, 0, W, H);
    for (const n in sp) { const s = await loadImage(img(f.id + '-' + n)); if (s) g.drawImage(s, sp[n].x, sp[n].y, sp[n].w, sp[n].h); }
    return cv;
  }
  function seedOf(i) { let h = 2166136261; for (const ch of F[i].id + mode) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return h >>> 0; }
  let puzzleSeq = 0;
  async function startPuzzle(i) {
    // each call gets a token: after a quick i -> j -> i, the first call's
    // picture can arrive after the second started; only the newest builds,
    // so the floor never gets two jigsaw boards stacked
    const tok = ++puzzleSeq;
    endPuzzle(); touched = false;
    if (isOpen(i)) return;
    const image = await composite(i);
    if (tok !== puzzleSeq || cur !== i || isOpen(i)) return;
    endPuzzle();
    const [cols, rows] = MODES[mode];
    layer.classList.add('is-puzzle');
    puzzle = window.DeliveryJigsaw.create({
      host: layer, image, cols, rows, seed: seedOf(i), frame: () => geo, safe: () => safe, say,
      onMove: () => { if (!touched) { touched = true; updateUi(); } },
      onSwipe: d => (d > 0 ? up() : down()),
      onSolved: () => solve(i)
    });
    updateUi();
  }
  function endPuzzle() {
    if (!puzzle) return;
    const p = puzzle; puzzle = null;
    layer.classList.remove('is-puzzle');
    p.el.classList.add('is-gone');
    setTimeout(() => p.destroy(), REDUCED ? 0 : 500);
  }
  function shine(i) {
    const d = floors[i]; if (!d) return;
    d.classList.remove('is-shine'); void d.offsetWidth; d.classList.add('is-shine');
  }
  function solve(i) {
    solved.add(F[i].id); store.set('solved', [...solved]);
    floorStates(); endPuzzle(); updateUi();
    setTimeout(() => shine(i), REDUCED ? 0 : 300);
    capNote.textContent = i < N - 2 ? 'Well done! Up the stairs we go.' : 'Well done! Now up to the roof!';
    say('Well done! The picture is fixed. Press the up arrow to climb the stairs.');
    btn.up.classList.add('is-ready');
  }
  // --- caption and buttons ----------------------------------------------------------
  function updateUi() {
    const f = F[cur];
    store.set('floor', cur);
    capText.textContent = f.text;
    const locked = cur < N - 1 && !isOpen(cur);
    btn.up.setAttribute('aria-disabled', locked || cur === N - 1 ? 'true' : 'false');
    btn.up.classList.toggle('is-locked', locked);
    // every button is always there; the ones that can't do anything now are greyed out
    const off = (b, no) => { b.hidden = false; b.disabled = !!no; b.setAttribute('aria-disabled', no ? 'true' : 'false'); };
    btn.up.hidden = false;
    btn.down.setAttribute('aria-disabled', cur === 0 ? 'true' : 'false');
    off(btn.hint, !puzzle); off(btn.finish, !puzzle);
    const fresh = puzzle && !touched && !solved.has(f.id);
    off(btn.reset, !hasPuzzle(cur) || busy || fresh || cur === 0 || cur === N - 1);
    btn.up.classList.toggle('is-ready', !locked && cur > 0 && cur < N - 1);
    if (puzzle) capNote.textContent = 'Drag the pieces into the frame.';
    else if (!isOpen(cur) || cur === 0 || cur === N - 1) capNote.textContent = '';
    layer.setAttribute('aria-label', `${f.title}. Floor ${cur} of ${N - 1}.`);
  }
  // start the puzzle on this floor again (a solved floor too: it is mixed up again)
  function resetFloor() {
    if (busy || !hasPuzzle(cur) || btn.reset.disabled) return;
    if (solved.has(F[cur].id)) { solved.delete(F[cur].id); store.set('solved', [...solved]); floorStates(); }
    btn.up.classList.remove('is-ready');
    startPuzzle(cur);
    say('The pieces are mixed up again.');
  }
  function nudge(el) { el.classList.remove('is-nudge'); void el.offsetWidth; el.classList.add('is-nudge'); }
  // --- moving up and down -----------------------------------------------------------
  async function up() {
    if (busy) { rush('up'); return; }
    if (cur >= N - 1) { nudge(btn.up); return; }
    if (!isOpen(cur)) { nudge(btn.up); say('Fix the picture first, then we can go up.'); capNote.textContent = 'Fix the picture first!'; return; }
    busy = true;
    const from = cur, f = F[from], to = from + 1, t = F[to];
    btn.up.classList.remove('is-ready');
    // to the foot of the stairs, then up them (smaller and fading at the top)
    if (showMan(from)) {
      manState.floor !== from && putMan(from, f.stand, 'stand');
      await walk(f.foot, 700, ['walk', 'stand']);
      await walk(f.top, from === 0 ? 500 : 1300, from === 0 ? ['walk', 'stand'] : ['climb1', 'climb2'], from === 0 ? 0.85 : 0.62, 0);
    }
    hideMan();
    cur = to; capNote.textContent = ""; floorStates(); updateUi();
    cameraTo(to, hurry);
    await wait(1300);
    // the next floor: he comes up at the foot of its stairs
    if (showMan(to)) {
      putMan(to, t.foot, 'walk', 1, 0.85, 0);
      await walk(t.stand, 900, ['walk', 'stand'], 1, 1);
      manState.pose = 'stand'; drawMan();
    }
    busy = false;
    if (flush()) return;
    updateUi();
    if (to === N - 1) finale(); else startPuzzle(to);
  }
  async function down() {
    if (busy) { rush('down'); return; }
    if (cur === 0) { nudge(btn.down); return; }
    busy = true;
    endPuzzle();
    cur -= 1; capNote.textContent = ""; floorStates(); updateUi();
    cameraTo(cur, hurry);
    if (showMan(cur)) putMan(cur, F[cur].stand, 'stand', -1); else hideMan();
    if (kiteEl) { kiteEl.remove(); kiteEl = null; }
    await wait(900);
    busy = false;
    if (flush()) return;
    updateUi();
    startPuzzle(cur);
  }
  // --- the rooftop ------------------------------------------------------------------
  async function finale() {
    const f = F[N - 1], roof = floors[N - 1];
    busy = true;
    await walk(f.give, 600, ['walk', 'stand']);
    manState.pose = 'wave'; manState.flip = 1; drawMan();
    await wait(900);
    // the box opens and the kite flies up out of it
    kiteEl = document.createElement('div');
    kiteEl.className = 'dl-kite';
    kiteEl.style.left = (f.box[0] * 100) + '%'; kiteEl.style.top = (f.box[1] * 100) + '%';
    kiteEl.innerHTML = `<div class="dl-kite-fly"><img src="${img('kite')}" alt=""></div>`;
    roof.appendChild(kiteEl);
    void kiteEl.offsetWidth;
    kiteEl.classList.add('is-up');
    say('The girl opens her present. It is a kite! Happy birthday!');
    // the delivery man stays on the roof, waving
    finaleDone = true;
    busy = false;
    flush();
  }
  function again() {
    solved.clear(); store.set('solved', []);
    if (kiteEl) { kiteEl.remove(); kiteEl = null; }
    endPuzzle();
    cur = 0; floorStates(); updateUi();
    cameraTo(0, false);
    putMan(0, F[0].stand, 'stand');
    say('Back on the street. Pick a parcel to start again.');
  }
  // tap / Space on a solved floor: its sprites give a little hop
  function play() {
    if (puzzle) return;
    if (isOpen(cur)) shine(cur);
  }
  // --- mount ------------------------------------------------------------------------
  function icon(p) { return `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${p}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`; }
  function mount(host) {
    if (mounted) return; mounted = true;
    F = window.DELIVERY_FLOORS; ART = window.DELIVERY_ART; N = F.length;
    document.body.classList.add('dl-up');
    layer = document.createElement('div');
    layer.className = 'dl-layer';
    layer.setAttribute('role', 'region');
    layer.innerHTML = `
      <div class="dl-sky" aria-hidden="true"></div>
      <div class="dl-tower"></div>
      <div class="dl-ui">
        <div class="dl-cap"><p class="dl-text"></p><p class="dl-note"></p></div>
        <div class="dl-row">
          <button type="button" class="dl-btn dl-down" aria-label="Go down one floor">${icon('M12 5 L12 19 M6 13 L12 19 L18 13')}</button>
          <button type="button" class="dl-btn dl-hint" aria-label="Hint: show where a piece goes">${icon('M9 18 h6 M10 21 h4 M12 3 a6 6 0 0 1 3.5 10.9 c-.8 .6 -1.5 1.6 -1.5 2.6 h-4 c0-1 -.7-2 -1.5-2.6 A6 6 0 0 1 12 3z')}<span>Hint</span></button>
          <button type="button" class="dl-btn dl-reset" aria-label="Start this puzzle again">${icon('M4 12 a8 8 0 1 0 2.5 -5.8 M4 4 v5 h5')}<span>Start again</span></button>
          <button type="button" class="dl-btn dl-finish" aria-label="Finish the puzzle for me">${icon('M4 20 L14 10 M15 4 v3 M15 13 v3 M10 7 h-3 M23 7 h-3 M18 4 l2 -2 M12 4 l-2 -2')}<span>Finish it</span></button>
          <button type="button" class="dl-btn dl-up" aria-label="Climb up one floor">${icon('M12 19 L12 5 M6 11 L12 5 L18 11')}</button>
        </div>
      </div>
      <button type="button" class="dl-mode">${parcelSvg()}<i></i></button>
      <button type="button" class="dl-wipe" aria-label="Reset the whole book" aria-haspopup="dialog">${icon('M4 12 a8 8 0 1 0 2.5 -5.8 M4 4 v5 h5')}</button>
      <dialog class="dl-ask" aria-labelledby="dl-ask-t">
        <p id="dl-ask-t">Start the whole book again? All floors will be packed up.</p>
        <div class="dl-ask-row">
          <button type="button" class="dl-btn dl-ask-no">No, keep going</button>
          <button type="button" class="dl-btn dl-ask-yes">Yes, start again</button>
        </div>
      </dialog>
      <div class="dl-live" aria-live="polite"></div>`;
    document.body.appendChild(layer);
    tower = layer.querySelector('.dl-tower');
    cap = layer.querySelector('.dl-cap'); capText = cap.querySelector('.dl-text'); capNote = cap.querySelector('.dl-note');
    live = layer.querySelector('.dl-live');
    ['down', 'hint', 'reset', 'finish', 'up', 'mode'].forEach(k => { btn[k] = layer.querySelector('.dl-' + k); });
    floors = F.map(buildFloor);
    floors.forEach(d => tower.appendChild(d));
    buildParcels(floors[0]);
    man = document.createElement('div'); man.className = 'dl-man'; man.setAttribute('aria-hidden', 'true');
    manImg = document.createElement('img'); manImg.alt = ''; manImg.draggable = false; man.appendChild(manImg);
    Object.keys(ART.man).forEach(p => { const i = new Image(); i.src = img('man-' + p); });
    btn.up.addEventListener('click', up);
    btn.down.addEventListener('click', down);
    btn.hint.addEventListener('click', () => puzzle && puzzle.hint());
    btn.finish.addEventListener('click', () => puzzle && puzzle.finish());
    btn.reset.addEventListener('click', resetFloor);
    const ask = layer.querySelector('.dl-ask'), wipe = layer.querySelector('.dl-wipe');
    wipe.addEventListener('click', () => { if (typeof ask.showModal === 'function') ask.showModal(); else ask.setAttribute('open', ''); ask.querySelector('.dl-ask-no').focus(); });
    const closeAsk = () => { if (ask.close) ask.close(); else ask.removeAttribute('open'); wipe.focus(); };
    ask.querySelector('.dl-ask-no').addEventListener('click', closeAsk);
    ask.querySelector('.dl-ask-yes').addEventListener('click', () => { closeAsk(); busy = false; finaleDone = false; again(); say('The whole book starts again. Pick a parcel on the street.'); });
    ask.addEventListener('click', e => { if (e.target === ask) closeAsk(); });
    btn.mode.addEventListener('click', () => {
      const order = ['easy', 'medium', 'hard'];
      setMode(order[(order.indexOf(mode) + 1) % 3]);
      nudge(btn.mode);
      if (!busy && cur > 0 && cur < N - 1 && !isOpen(cur)) { startPuzzle(cur); say(`New puzzle: ${MODE_NAMES[mode]}.`); }
      else say(`Puzzle size: ${MODE_NAMES[mode]}.`);
    });
    setMode(mode);
    // the engine must not see presses on the layer (it would turn pages)
    let down0 = null;
    const stop = e => e.stopPropagation();
    layer.addEventListener('pointerdown', e => { stop(e); if (e.target.closest('.dl-board, .dl-ask')) window.dispatchEvent(new Event('pointercancel')); down0 = { x: e.clientX, y: e.clientY }; });
    layer.addEventListener('pointerup', e => {
      stop(e); if (!down0) return;
      const dx = e.clientX - down0.x, dy = e.clientY - down0.y; down0 = null;
      if (e.target.closest('button')) return;
      if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy)) { if (dx < 0) up(); else down(); }
      else if (Math.hypot(dx, dy) < 10) play();
    });
    layer.addEventListener('pointercancel', () => { down0 = null; });
    // no browser gestures over the book: a piece dragged down must not pull-to-refresh
    // (touchmove only, so taps on buttons still click)
    document.addEventListener('touchmove', e => { if (e.cancelable && layer.contains(e.target)) e.preventDefault(); }, { passive: false, capture: true });
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => layer.addEventListener(t, stop));
    // keys: up / down here (capture, before the engine); the puzzle handles its own
    window.addEventListener('keydown', e => {
      const t = e.target;
      if (t && t.closest && t.closest('.dl-board')) return;
      if (layer.querySelector('.dl-ask[open]')) return;
      const k = e.key;
      if (['ArrowRight', 'ArrowUp', 'PageDown'].includes(k)) { e.preventDefault(); e.stopImmediatePropagation(); up(); }
      else if (['ArrowLeft', 'ArrowDown', 'PageUp', 'Backspace'].includes(k)) { e.preventDefault(); e.stopImmediatePropagation(); down(); }
      else if (k === ' ' || k === 'Spacebar' || k === 'Enter') {
        if (t && t.closest && t.closest('button, a, input, textarea, select')) return;
        e.preventDefault(); e.stopImmediatePropagation();
        if (puzzle) puzzle.el.focus(); else play();
      }
    }, true);
    window.addEventListener('resize', layout);
    layout();
    // a reload (or a tab the phone dropped from memory) comes back to the same floor
    let back = Math.max(0, Math.min(N - 1, +store.get('floor', 0) || 0));
    for (let i = 0; i < back; i++) if (!isOpen(i)) { back = i; break; }
    cur = back;
    if (cur === N - 1) cur = N - 2 >= 0 && isOpen(N - 2) ? N - 2 : cur;   // the roof replays from the floor below
    cameraTo(cur, true);
    if (showMan(cur)) putMan(cur, F[cur].stand, 'stand'); else hideMan();
    floorStates(); updateUi();
    if (cur > 0) startPuzzle(cur);
  }
  function show(i, o) {
    // the engine only calls this at the start (the tower moves by itself after that)
    if (!mounted) return;
    if (o && o.instant) cameraTo(cur, true);
  }
  window.DeliveryTower = { mount, show, play };
})();
