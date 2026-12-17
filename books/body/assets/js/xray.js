// MY AMAZING BODY: the outside | inside divider (after books/daynight/assets/js/slider.js,
// flat: no perspective, no ground, no leaf painting; see skills/slider-books.md).
//   - a vertical line over the kid(s) with a T-shirt | bone grip;
//   - LEFT of the line the clothed picture shows, RIGHT of it the x-ray;
//     s = 1: all outside, s = 0: all inside;
//   - the reveal is by translate (each clothed picture sits in an overflow:hidden
//     box that slides, its picture slides back), so a drag frame is compositing only;
//   - release snaps to 0 / 0.5 / 1; a tap on the shirt / bone half of the grip
//     jumps there; arrow keys, Home / End; role="slider" with aria-valuetext;
//   - every page opens with the line at the far right (all outside);
//   - every pointer and key event stops at the handle, so a drag never turns the page.
(function () {
  'use strict';
  const START = 0.5, MID = 0.5, SNAP_END = 0.72, TAP_PX = 8;   // every page opens with the slider in the middle
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const SHIRT = '<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M11 5l-7 4 3 6 3-1.5V27h12V13.5L25 15l3-6-7-4c-1 2-3 3-5 3s-4-1-5-3z" fill="#5aa7e6" stroke="#1d3f66" stroke-width="1.6" stroke-linejoin="round"/></svg>';
  const BONE = '<svg viewBox="0 0 32 32" aria-hidden="true"><g transform="rotate(-45 16 16)" fill="#fffaf0" stroke="#7a6a50" stroke-width="1.6"><path d="M9 13.5h14a3.2 3.2 0 1 1 3 2.5 3.2 3.2 0 1 1-3 2.5H9a3.2 3.2 0 1 1-3-2.5 3.2 3.2 0 1 1 3-2.5z"/></g></svg>';

  // Show the outside picture left of fraction f of box el. A plain clip-path on
  // the wrapper: the earlier translate-in-overflow trick left the outside layer
  // invisible in the browser (both halves showed the x-ray).
  function reveal(el, f) {
    f = clamp01(f);
    const v = `inset(-4% ${((1 - f) * 100).toFixed(2)}% -4% -4%)`;
    el.style.clipPath = v;
    el.style.webkitClipPath = v;
    el.style.visibility = f <= 0.001 ? 'hidden' : '';
  }

  // the inside shows only RIGHT of the seam (its animations too), none at f = 1
  function revealIn(el, f) {
    const v = `inset(-4% -4% -4% ${(f * 100).toFixed(2)}%)`;
    el.style.clipPath = v; el.style.webkitClipPath = v;
    el.style.visibility = f >= 0.999 ? 'hidden' : '';
  }
  // live: the layer; figs: [{ el, outWrap }]; onChange(s, fractions per fig)
  function attach(live, row, figs, onChange) {
    const handle = document.createElement('div');
    handle.className = 'bd-handle';
    handle.tabIndex = 0;
    handle.setAttribute('role', 'slider');
    handle.setAttribute('aria-label', 'Outside and inside. Move left to see inside the body, right for the outside.');
    handle.setAttribute('aria-valuemin', '0');
    handle.setAttribute('aria-valuemax', '100');
    handle.innerHTML = `<span class="bd-vline" aria-hidden="true"><span class="bd-grab"></span></span><span class="bd-grip">${SHIRT}${BONE}</span>`;
    live.appendChild(handle);
    const grip = handle.querySelector('.bd-grip'), vline = handle.querySelector('.bd-vline');
    let s = START, raf = 0, tween = 0, geo = null, drag = null;

    function measure() {
      const lr = live.getBoundingClientRect(), rr = row.getBoundingClientRect();
      geo = { lr, rr, figs: figs.map(f => { const r = f.el.getBoundingClientRect(); return { x: r.left, w: r.width, top: r.top, h: r.height }; }) };
    }
    function render() {
      raf = 0;
      if (!geo) measure();
      const { lr, rr } = geo;
      const X = rr.left + s * rr.width;
      const fr = geo.figs.map((g, i) => {
        const f = s >= 0.999 ? 1 : s <= 0.001 ? 0 : clamp01((X - g.x) / (g.w || 1));
        reveal(figs[i].outWrap, f, g.w);
        if (figs[i].inEl) revealIn(figs[i].inEl, f);
        return f;
      });
      const top = Math.min(...geo.figs.map(g => g.top)), bot = Math.max(...geo.figs.map(g => g.top + g.h));
      const x = X - lr.left;
      vline.style.transform = `translate3d(${x.toFixed(1)}px,${(top - lr.top).toFixed(1)}px,0)`;
      vline.style.height = `${(bot - top + 12).toFixed(0)}px`;   // the line runs down to the grip under the kid
      grip.style.transform = `translate3d(${x.toFixed(1)}px,${(bot - lr.top + 12).toFixed(1)}px,0)${drag ? ' scale(1.06)' : ''}`;
      handle.setAttribute('aria-valuenow', String(Math.round(s * 100)));
      handle.setAttribute('aria-valuetext', s >= 0.8 ? 'Outside' : s <= 0.2 ? 'Inside' : 'Half outside, half inside');
      onChange(s, fr);
    }
    function set(v) { s = clamp01(v); if (!raf) raf = requestAnimationFrame(render); }
    function animateTo(target) {
      cancelAnimationFrame(tween);
      const from = s, t0 = performance.now(), dur = 280;
      const step = now => { const k = Math.min(1, (now - t0) / dur); set(from + (target - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) tween = requestAnimationFrame(step); };
      tween = requestAnimationFrame(step);
    }
    const snap = () => animateTo(s >= SNAP_END ? 1 : s <= 1 - SNAP_END ? 0 : MID);
    const fromX = x => { if (!geo) measure(); return (x - geo.rr.left) / (geo.rr.width || 1); };

    const stop = e => e.stopPropagation();
    handle.addEventListener('pointerdown', e => {
      stop(e);
      if (drag) return;
      e.preventDefault();
      cancelAnimationFrame(tween);
      drag = { id: e.pointerId, x: e.clientX, moved: false, onGrip: !!e.target.closest('.bd-grip') };
      try { handle.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      handle.classList.add('is-dragging');
      if (!raf) raf = requestAnimationFrame(render);
    });
    handle.addEventListener('pointermove', e => {
      stop(e);
      if (!drag || e.pointerId !== drag.id) return;
      if (!drag.moved && Math.abs(e.clientX - drag.x) < TAP_PX) return;
      drag.moved = true;
      set(fromX(e.clientX));
    });
    const endDrag = e => {
      stop(e);
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      handle.classList.remove('is-dragging');
      if (!raf) raf = requestAnimationFrame(render);
      if (d.moved || e.type === 'pointercancel') { snap(); return; }
      if (!d.onGrip) return;
      const r = grip.getBoundingClientRect();
      const goal = e.clientX < r.left + r.width / 2 ? 1 : 0;     // shirt half: outside, bone half: inside
      animateTo(Math.abs(s - goal) < 0.01 ? MID : goal);
    };
    handle.addEventListener('pointerup', endDrag);
    handle.addEventListener('pointercancel', endDrag);
    ['click', 'mousedown', 'mouseup', 'touchstart', 'touchend'].forEach(t => handle.addEventListener(t, stop));
    handle.addEventListener('keydown', e => {
      const k = e.key; let v = null;
      if (k === 'ArrowRight' || k === 'ArrowUp') v = s + (e.shiftKey ? 0.25 : 0.1);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') v = s - (e.shiftKey ? 0.25 : 0.1);
      else if (k === 'End') v = 1; else if (k === 'Home') v = 0;
      else if (k === ' ' || k === 'Enter' || k === 'PageUp' || k === 'PageDown') { stop(e); return; }
      if (v == null) return;
      stop(e); e.preventDefault(); cancelAnimationFrame(tween); set(v);
    });
    const remeasureNow = () => { geo = null; if (!raf) raf = requestAnimationFrame(render); };
    let rz = [];
    const remeasure = () => { rz.forEach(clearTimeout); rz = [260, 700].map(ms => setTimeout(remeasureNow, ms)); };
    window.addEventListener('resize', remeasure);
    window.addEventListener('orientationchange', remeasure);
    render();
    return {
      remeasure: remeasureNow,
      get: () => s,
      destroy() {
        cancelAnimationFrame(raf); cancelAnimationFrame(tween); rz.forEach(clearTimeout);
        window.removeEventListener('resize', remeasure); window.removeEventListener('orientationchange', remeasure);
        handle.remove();
      }
    };
  }
  // pages without a divider still show the whole outside
  window.BODY_XRAY = { attach, reveal };
})();
