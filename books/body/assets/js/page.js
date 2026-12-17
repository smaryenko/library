// MY AMAZING BODY: the page layer (the rocketcat pattern, books/rocketcat/assets/js/comic.js).
// Every page's build() returns a placeholder <svg data-body="i">. When the engine
// shows it, this file hides the CSS book (body.bd-up) and mounts one full-stage
// layer: the kid(s) as outlined cut-outs, the caption box under them, the tags with
// leader lines, the divider (xray.js) and the animations (anim.js).
//   picture stack per kid: .bd-in (x-ray + organ sprite + inside animation)
//                          .bd-outwrap > .bd-out (clothed + outside animation)
//                          tags
// Engine nav, swipes and picture-activate keep working: the layer passes swipes and
// side taps on as arrow keys, a tap on a kid plays its one-shot burst.
(function () {
  'use strict';
  if (typeof document === 'undefined') return;
  const IMG_V = 6;                                  // bump when books/body/img changes
  const img = name => `img/${name}.webp?v=${IMG_V}`;
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const upright = () => innerWidth < 820 && innerHeight > innerWidth;
  const TAG_GAP = 34;                               // px between tags on one side
  let seq = 0, cur = null;

  function freeBox() {
    let top = 12, left = 12, right = 12, bottom = 12;
    const lib = document.querySelector('.library-btn'), nav = document.querySelector('.page-nav'), mus = document.querySelector('.music-btn');
    const musR = mus && mus.offsetParent ? mus.getBoundingClientRect() : null, r = nav ? nav.getBoundingClientRect() : null;
    if (r && r.right < innerWidth * 0.4 && r.top < innerHeight * 0.6) {
      left = Math.max(left, r.right + 10, lib ? lib.getBoundingClientRect().right + 10 : 0);
      if (musR) right = Math.max(right, innerWidth - musR.left + 10);
    } else {
      if (lib) top = Math.max(top, lib.getBoundingClientRect().bottom + 10);
      if (musR) top = Math.max(top, musR.bottom + 10);
      if (r) bottom = Math.max(bottom, innerHeight - r.top + 10);
    }
    return { top, left, right, bottom };
  }

  function figure(F, u, fi, nf, split) {
    const A = window.BODY_ART[F.kid], [cx0, cy0] = A.crop, vb = `${cx0} ${cy0} ${A.w} ${A.h}`;
    const el = document.createElement('div');
    el.className = 'bd-fig';
    el.style.aspectRatio = `${A.w} / ${A.h}`;
    const anim = window.BODY_ANIM(F.anim, `${u}f${fi}`);
    const organ = F.xray && A.organs[F.xray];
    let inner = '';
    if (F.xray) {
      let sprite = '';
      if (organ) {
        const [x0, y0, x1, y1] = organ.box;
        sprite = `<image class="bd-organ bd-organ-${organ.name}" href="${img(F.xray + '-' + organ.name)}" x="${x0}" y="${y0}" width="${x1 - x0}" height="${y1 - y0}"/>`;
      }
      inner += `<div class="bd-in" aria-hidden="true"><img src="${img(F.xray)}" alt="" draggable="false">` +
        `<svg class="bd-fx" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${sprite}${anim.inside}</svg></div>`;
    }
    inner += `<div class="bd-outwrap" aria-hidden="true"><div class="bd-out"><img src="${img(F.kid + '-out')}" alt="" draggable="false">` +
      (anim.outside ? `<svg class="bd-fx bd-fx-out" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg">${anim.outside}</svg>` : '') + `</div></div>`;
    inner += `<svg class="bd-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg>`;
    el.innerHTML = inner;
    // tags: anchors in reference px -> % of the figure
    const tags = (F.tags || []).map((t, ti) => {
      let ax = (t.x - cx0) / A.w; const ay = (t.y - cy0) / A.h;
      // split pages: an outside tag points at the left half (outside shows there), an
      // inside tag at the right half (the x-ray); the kids are near-symmetric, so a
      // point on the wrong half is mirrored to the same spot on the other arm/leg
      const wantSide = split && F.xray && t.side !== 'any' ? (t.side === 'out' ? 'l' : 'r') : null;
      if (wantSide === 'l' && ax > 0.47) ax = Math.min(ax, 1 - ax, 0.47);
      if (wantSide === 'r' && ax < 0.53) ax = Math.max(ax, 1 - ax, 0.53);
      // two kids side by side: every tag goes into the gap between them (the outer
      // sides run off narrow screens); one kid: the tag goes on its anchor's side
      // split (x-ray pages but the last): outside tags on the left, inside tags on the right
      const at = split && F.xray && t.side !== 'any' ? (t.side === 'out' ? 'l' : 'r') : t.at;
      const side = at || (nf === 2 ? (fi === 0 ? 'r' : 'l') : (ax < 0.5 ? 'l' : 'r'));
      const b = document.createElement('button');
      b.type = 'button';
      b.className = `bd-tag bd-tag-${side} bd-tag-${t.side}`;
      b.id = `${u}-t${fi}-${ti}`;
      b.setAttribute('aria-expanded', 'false');
      b.innerHTML = `<span class="bd-tag-label"></span>`;
      b.firstChild.textContent = t.label;
      const fact = document.createElement('div');
      fact.className = `bd-fact bd-fact-${side}`;
      fact.id = b.id + '-fact';
      fact.setAttribute('role', 'note');
      fact.textContent = t.fact;
      fact.hidden = true;
      b.setAttribute('aria-controls', fact.id);
      el.append(b, fact);
      return { t, b, fact, ax, ay, side, at, y: 0, shown: false };
    });
    // the dots at the anchors and the leader lines
    const lines = el.querySelector('.bd-lines');
    lines.innerHTML = tags.map((g, i) => `<line class="bd-line" data-i="${i}" vector-effect="non-scaling-stroke"/><circle class="bd-pin" data-i="${i}" r="0.9"/>`).join('');
    return { F, el, outWrap: el.querySelector('.bd-outwrap'), inEl: el.querySelector('.bd-in'), fx: [...el.querySelectorAll('svg.bd-fx')], tags, lines, aspect: A.w / A.h, frac: 1 };
  }

  // warm: the engine's prerender of the NEXT page parked its placeholder; the
  // whole layer is built, laid out and its pictures decoded now, but kept
  // invisible (visibility:hidden, no body.bd-up) until show() at the turn
  function mount(ph, warm) {
    const host = ph.closest('.obj-host'), pi = +ph.getAttribute('data-body');
    const pg = window.BODY_PAGES[pi], u = 'bd' + (++seq);
    const live = document.createElement('div');
    live.className = 'bd-live';
    live.setAttribute('role', 'group');
    live.setAttribute('aria-label', pg.title);
    const row = document.createElement('div');
    row.className = 'bd-row';
    row.setAttribute('role', 'img');
    row.setAttribute('aria-label', pg.alt || pg.title);
    const cap = document.createElement('div');
    cap.className = 'bd-cap';
    cap.setAttribute('aria-live', 'polite');
    const capText = () => { cap.innerHTML = '<h2 class="bd-cap-title"></h2><p class="bd-cap-body"></p>'; cap.firstChild.textContent = pg.title; cap.lastChild.textContent = pg.body; };
    capText();
    live.append(row, cap);
    if (warm) { live.style.visibility = 'hidden'; live.setAttribute('aria-hidden', 'true'); }
    document.body.appendChild(live);
    if (!warm) document.body.classList.add('bd-up');
    const figs = pg.figs.map((F, i) => figure(F, u, i, pg.figs.length, pi < window.BODY_PAGES.length - 1));
    figs.forEach(f => row.appendChild(f.el));
    const hasX = figs.some(f => f.F.xray);
    live.classList.toggle('bd-still', !hasX);
    if (REDUCED) live.classList.add('bd-reduced');

    // ---- layout: kids as tall as fits, room for the tag columns beside them ----
    function layout() {
      const fb = freeBox();
      Object.assign(live.style, { top: fb.top + 'px', left: fb.left + 'px', right: fb.right + 'px', bottom: fb.bottom + 'px' });
      const W = live.clientWidth, H = live.clientHeight;
      cap.style.maxWidth = Math.min(W - 16, 720) + 'px';
      // the caption keeps one fixed size (the tallest of its text and every fact),
      // so opening a fact never moves the kids
      const keep = cap.innerHTML;
      cap.style.width = Math.min(W - 16, 720) + 'px'; cap.style.minHeight = '';
      let tall = 0;
      [[pg.title, pg.body]].concat(...figs.map(f => f.tags.map(g => [g.t.label, g.t.fact]))).forEach(([a, b]) => {
        cap.innerHTML = '<h2 class="bd-cap-title"></h2><p class="bd-cap-body"></p>';
        cap.firstChild.textContent = a; cap.lastChild.textContent = b;
        tall = Math.max(tall, cap.offsetHeight);
      });
      cap.innerHTML = keep; cap.style.minHeight = tall + 'px';
      const capH = cap.offsetHeight + 10 + (hasX ? 30 : 0);   // + room for the slider grip under the kid
      const sumA = figs.reduce((a, f) => a + f.aspect, 0);
      const hasTags = figs.some(f => f.tags.length);
      const roomK = hasTags ? (upright() ? 1.5 : 1.9) : 1.15;   // tag columns need space beside each kid
      const h = Math.max(120, Math.min(H - capH - 8, W / (sumA * roomK)));
      figs.forEach(f => { f.el.style.height = h + 'px'; f.el.style.width = (h * f.aspect) + 'px'; });
      row.style.height = h + 'px';
      row.style.gap = (hasTags ? h * 0.42 : h * 0.06) + 'px';
      figs.forEach(placeTags);
      figs.forEach(keepOnScreen);
      untangle();
      if (xr) xr.remeasure(); else update(1, figs.map(() => 1));
    }
    // a tag that runs off the screen moves to the other side of its kid
    function setSide(g, side) {
      g.side = side;
      g.b.classList.toggle('bd-tag-l', side === 'l'); g.b.classList.toggle('bd-tag-r', side === 'r');
      g.fact.classList.toggle('bd-fact-l', side === 'l'); g.fact.classList.toggle('bd-fact-r', side === 'r');
    }
    function keepOnScreen(f) {
      let moved = false;
      // over = how far the tag sticks out of the screen on its current side
      const over = g => { const r = g.b.getBoundingClientRect(); return Math.max(0, 4 - r.left, r.right - (innerWidth - 4)); };
      f.tags.forEach(g => {
        if (g.home) setSide(g, g.home); else g.home = g.side;
        g.b.classList.remove('bd-tag-tight'); g.b.style.marginLeft = g.b.style.marginRight = '';
        let o = over(g);
        if (!o) return;
        moved = true;
        // 1) the other side, unless the tag is pinned to a side (Thinking, Feelings)
        if (!g.at) { setSide(g, g.side === 'l' ? 'r' : 'l'); const o2 = over(g); if (!o2) return; if (o2 > o) setSide(g, g.home); }
        // 2) a smaller tag
        g.b.classList.add('bd-tag-tight'); o = over(g);
        // 3) slide it back in over the kid's edge
        if (o) g.b.style[g.side === 'l' ? 'marginRight' : 'marginLeft'] = (-o) + 'px';
      });
      if (moved) placeTags(f);
    }
    // tags of the two kids share the gap between them: push apart any that overlap
    // (only tags that can show at the same time: both outside, both inside, or 'any')
    function untangle() {
      const all = [];
      figs.forEach(f => f.tags.forEach(g => all.push({ f, g })));
      const together = (a, b) => a.t.side === 'any' || b.t.side === 'any' || a.t.side === b.t.side;
      for (let pass = 0; pass < 8; pass++) {
        let moved = false;
        for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) {
          const A = all[i], B = all[j];
          if (!together(A.g, B.g)) continue;
          const ra = A.g.b.getBoundingClientRect(), rb = B.g.b.getBoundingClientRect();
          if (ra.right + 4 <= rb.left || rb.right + 4 <= ra.left || ra.bottom + 3 <= rb.top || rb.bottom + 3 <= ra.top) continue;
          const lo = ra.top <= rb.top ? B : A, up = lo === A ? rb : ra, me = lo === A ? ra : rb;
          lo.g.y += up.bottom - me.top + 4;
          drawTags(lo.f); moved = true;
        }
        if (!moved) break;
      }
    }
    function placeTags(f) {
      const hpx = f.el.clientHeight;
      ['l', 'r'].forEach(side => {
        const list = f.tags.filter(g => g.side === side).sort((a, b) => a.ay - b.ay);
        let last = -1e9;
        list.forEach(g => { g.y = Math.max(g.ay * hpx, last + TAG_GAP); last = g.y; });
        // keep the column inside the figure's height
        const over = last - hpx + 12;
        if (over > 0) list.forEach(g => { g.y -= over; });
      });
      drawTags(f);
    }
    function drawTags(f) {
      const hpx = f.el.clientHeight;
      f.tags.forEach((g, i) => {
        g.b.style.top = g.y + 'px';
        g.fact.style.top = (g.y + 22) + 'px';
        const ln = f.lines.querySelector(`line[data-i="${i}"]`), pin = f.lines.querySelector(`circle[data-i="${i}"]`);
        const ty = g.y / hpx * 100, tx = g.side === 'l' ? -4 : 104;
        ln.setAttribute('x1', tx); ln.setAttribute('y1', ty);
        ln.setAttribute('x2', g.ax * 100); ln.setAttribute('y2', g.ay * 100);
        pin.setAttribute('cx', g.ax * 100); pin.setAttribute('cy', g.ay * 100);
      });
    }

    // ---- what shows: tags by side, animations only while the inside shows ----
    function update(s, fr) {
      figs.forEach((f, i) => {
        const fv = fr[i];
        f.frac = fv;
        const run = !!f.F.xray && fv < 0.97;
        f.el.classList.toggle('bd-run', run);
        f.el.classList.toggle('bd-outside-run', fv > 0.03);
        f.fx.forEach(svg => {
          const want = svg.classList.contains('bd-fx-out') ? fv > 0.03 : run;
          if (!svg.pauseAnimations) return;
          if (REDUCED || !want) svg.pauseAnimations(); else svg.unpauseAnimations();
        });
        f.tags.forEach(g => {
          // inside tags show once any of the x-ray shows, outside tags while any of the
          // outside shows: with the slider in the middle every tag is on
          const show = g.t.side === 'any' || !f.F.xray ||
            (g.t.side === 'in' ? fv < 0.97 : fv > 0.03);
          if (show !== g.shown) {
            g.shown = show;
            g.b.classList.toggle('is-on', show);
            f.lines.querySelector(`line[data-i="${f.tags.indexOf(g)}"]`).classList.toggle('is-on', show);
            f.lines.querySelector(`circle[data-i="${f.tags.indexOf(g)}"]`).classList.toggle('is-on', show);
            g.b.tabIndex = show ? 0 : -1;
            g.b.setAttribute('aria-hidden', show ? 'false' : 'true');
            if (!show && open === g) closeFact();
          }
        });
      });
    }

    // ---- facts: one open at a time; upright phones show it in the caption box ----
    let open = null;
    // keepPin: only a hover swap; any other close (a click outside, a page turn) unpins
    let pinned = null;
    function closeFact(keepPin) {
      if (!keepPin && pinned) { pinned.b.classList.remove('is-pinned'); pinned = null; }
      if (!open) return;
      open.b.setAttribute('aria-expanded', 'false');
      open.b.classList.remove('is-open');
      open.fact.hidden = true;
      open = null;
      capText();
      live.classList.remove('bd-fact-in-cap');
    }
    function openFact(g) {
      const was = open;
      closeFact(true);
      if (was === g) return;
      open = g;
      g.b.setAttribute('aria-expanded', 'true');
      g.b.classList.add('is-open');
      if (true) {   // in the caption box, so the fact never covers other tags
        cap.innerHTML = '<h2 class="bd-cap-title"></h2><p class="bd-cap-body"></p>';
        cap.firstChild.textContent = g.t.label; cap.lastChild.textContent = g.t.fact;
        live.classList.add('bd-fact-in-cap');
      } else g.fact.hidden = false;
    }
    const HOVER = matchMedia('(hover: hover) and (pointer: fine)').matches;
    figs.forEach(f => f.tags.forEach(g => {
      if (HOVER) {
        // hover previews a fact; a click pins it (it stays after the pointer leaves);
        // a click on the pinned tag again unpins it
        const back = () => { if (open !== g) return; if (pinned && pinned !== g) openFact(pinned); else if (!pinned) closeFact(true); };
        g.b.addEventListener('pointerenter', () => { if (open !== g) openFact(g); });
        g.b.addEventListener('pointerleave', back);
        g.b.addEventListener('focus', () => { if (open !== g) openFact(g); });
        g.b.addEventListener('blur', back);
        g.b.addEventListener('click', e => {
          e.stopPropagation();
          if (pinned === g) { pinned = null; g.b.classList.remove('is-pinned'); closeFact(); return; }
          if (pinned) pinned.b.classList.remove('is-pinned');
          pinned = g; g.b.classList.add('is-pinned');
          if (open !== g) openFact(g);
        });
      } else g.b.addEventListener('click', e => { e.stopPropagation(); openFact(g); });
    }));

    // ---- taps: a kid plays its burst; swipes and side taps turn the page ----
    const key = k => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true }));
    function burst(f) {
      const list = f ? [f] : figs;
      list.forEach(x => {
        x.el.classList.remove('bd-burst'); void x.el.offsetWidth; x.el.classList.add('bd-burst');
        clearTimeout(x.bt); x.bt = setTimeout(() => x.el.classList.remove('bd-burst'), 1300);
      });
    }
    const stop = e => e.stopPropagation();
    let down = null;
    live.addEventListener('pointerdown', e => { stop(e); down = { x: e.clientX, y: e.clientY }; });
    live.addEventListener('pointerup', e => {
      stop(e); if (!down) return;
      const dx = e.clientX - down.x, dy = e.clientY - down.y; down = null;
      if (Math.abs(dx) >= 60 && Math.abs(dx) > Math.abs(dy)) { key(dx < 0 ? 'ArrowRight' : 'ArrowLeft'); return; }
      if (Math.hypot(dx, dy) >= 10 || e.target.closest('.bd-tag, .bd-fact, .bd-handle')) return;
      const hit = figs.find(f => { const r = f.el.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; });
      if (hit) { burst(hit); return; }
      if (open) { closeFact(); return; }
      if (e.target.closest('.bd-cap')) return;
      if (e.clientX > innerWidth * 0.8) key('ArrowRight');
      else if (e.clientX < innerWidth * 0.2) key('ArrowLeft');
    });
    live.addEventListener('pointercancel', () => { down = null; });
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => live.addEventListener(t, stop));
    const onKey = e => { if (e.key === 'Escape' && open) closeFact(); };
    window.addEventListener('keydown', onKey);
    const onActivate = e => { if (e.target && host && host.contains(e.target)) burst(); };
    window.addEventListener('picture-activate', onActivate);

    let xr = null;
    if (hasX) xr = window.BODY_XRAY.attach(live, row, figs, update);
    let rz = [];
    const onResize = () => { layout(); rz.forEach(clearTimeout); rz = [260, 700].map(ms => setTimeout(layout, ms)); };
    window.addEventListener('resize', onResize);
    layout();
    // the pictures decode now, not at the first paint after the turn
    if (warm) live.querySelectorAll('img').forEach(im => { if (im.decode) im.decode().catch(() => {}); });
    let vw = innerWidth, vh = innerHeight;
    function show() {
      document.body.classList.add('bd-up');
      live.style.visibility = '';
      live.removeAttribute('aria-hidden');
      // the window changed while parked (rotation): lay out again
      if (vw !== innerWidth || vh !== innerHeight) layout();
      requestAnimationFrame(() => live.classList.add('is-in'));
    }
    if (!warm) show();
    return { ph, show, destroy() {
      rz.forEach(clearTimeout);
      if (xr) xr.destroy();
      window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey);
      window.removeEventListener('picture-activate', onActivate);
      live.remove();
      if (!cur) document.body.classList.remove('bd-up');
    } };
  }

  // page to page without a blink (as in rocketcat): mount the new layer first,
  // remove the old one two frames later
  const LOST_MS = 700;
  let lostTimer = 0;
  const later = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
  let warm = null;   // the hidden layer for the engine's parked next page
  new MutationObserver(() => {
    const all = [...document.querySelectorAll('.obj-host .layer > svg[data-body]')];
    const ph = all.find(s => !s.closest('.obj-prerender'));
    const parked = all.find(s => s.closest('.obj-prerender') && !s.closest('[data-parked-prev]'));   // the engine's next page, not the one just left
    // the parked copy was dropped (another page was chosen) or replaced
    if (warm && warm.ph !== ph && warm.ph !== parked) { warm.destroy(); warm = null; }
    if (parked && !warm) warm = mount(parked, true);
    if (cur && ph === cur.ph) { clearTimeout(lostTimer); lostTimer = 0; return; }
    if (ph) {
      clearTimeout(lostTimer); lostTimer = 0;
      const old = cur;
      if (warm && warm.ph === ph) { cur = warm; warm = null; cur.show(); }
      else cur = mount(ph);
      if (old) later(() => old.destroy());
      return;
    }
    if (cur && !lostTimer) lostTimer = setTimeout(() => { lostTimer = 0; const old = cur; cur = null; if (old) old.destroy(); }, LOST_MS);
  }).observe(document.documentElement, { childList: true, subtree: true });

  window.buildBody = i => `<svg data-body="${i}" viewBox="0 0 1400 860" data-fit="0 0 1400 860" xmlns="http://www.w3.org/2000/svg"><rect width="1400" height="860" fill="none"/></svg>`;
})();
