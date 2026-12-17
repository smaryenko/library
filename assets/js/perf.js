// On-screen timing panel (no DevTools needed, e.g. on a phone that won't
// connect for remote debugging). Turned on by opening any page with #perf
// (remembered in localStorage until #noperf). Shows, for the page you are on:
//   page   how long the page took to arrive and start (service worker, HTML,
//          scripts, load event) and when the first picture was in its slot;
//   slow   the five slowest files (time and where they came from);
//   jank   main-thread blocks over 50 ms (long tasks): count and total;
//   turns  for each page turn: total time until the new page settled,
//          how much of it was blocked, and dropped frames.
// Loaded by shelf.js / boot.js only when switched on; costs nothing otherwise.
(function () {
  'use strict';
  if (window.__perfPanel) return;
  window.__perfPanel = true;
  const t0 = performance.timeOrigin || Date.now();
  const ms = v => Math.round(v) + ' ms';
  const lines = { page: [], slow: [], jank: '', turns: [] };
  let longCount = 0, longTotal = 0;
  const longs = [];   // [start, duration]

  const box = document.createElement('div');
  box.setAttribute('aria-hidden', 'true');
  box.style.cssText = 'position:fixed;left:6px;bottom:6px;z-index:2147483647;max-width:min(96vw,430px);' +
    'max-height:46vh;overflow:auto;padding:6px 8px;border-radius:8px;background:rgba(0,0,0,.78);color:#e8ffe8;' +
    'font:11px/1.35 ui-monospace,Menlo,monospace;white-space:pre-wrap;pointer-events:auto';
  const close = document.createElement('button');
  close.textContent = '×';
  close.style.cssText = 'float:right;border:0;background:none;color:#fff;font:16px/1 sans-serif;padding:0 2px;cursor:pointer';
  close.addEventListener('click', e => { e.stopPropagation(); box.style.display = 'none'; });
  ['pointerdown', 'pointerup', 'click'].forEach(t => box.addEventListener(t, e => e.stopPropagation()));
  const body = document.createElement('div');
  box.append(close, body);

  function draw() {
    body.textContent = [
      location.pathname.replace(/.*\/library\//, '/') ,
      ...lines.page, lines.jank,
      lines.slow.length ? 'slowest files:' : '', ...lines.slow,
      lines.turns.length ? 'turns (total / blocked / dropped frames):' : '', ...lines.turns.slice(-6)
    ].filter(Boolean).join('\n');
  }
  function mountBox() { if (!box.isConnected && document.body) document.body.appendChild(box); draw(); }

  // main-thread blocks
  try {
    new PerformanceObserver(list => {
      list.getEntries().forEach(e => { longCount++; longTotal += e.duration; longs.push([e.startTime, e.duration]); });
      lines.jank = `long tasks: ${longCount}, total ${ms(longTotal)}`;
      draw();
    }).observe({ type: 'longtask', buffered: true });
  } catch (e) { lines.jank = 'long tasks: not supported'; }

  // the first picture in its slot (book pages)
  let firstPic = 0;
  const mo = new MutationObserver(() => {
    if (firstPic) return;
    if (document.querySelector('.obj-slot .obj-host, .bd-live, .cm-live, .popup3d-wrap, .carousel-ring .card, .carousel-ring a')) {
      firstPic = performance.now();
      mo.disconnect();
      summary();
    }
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  function summary() {
    const n = performance.getEntriesByType('navigation')[0];
    const out = [];
    if (n) {
      const sw = n.workerStart > 0 ? n.fetchStart - n.workerStart : 0;
      out.push(`html: ${ms(n.responseEnd)}  (sw start ${ms(Math.max(0, sw))}, ${n.transferSize ? 'network' : 'cache'})`);
      out.push(`scripts done (DOMContentLoaded): ${ms(n.domContentLoadedEventEnd)}`);
      if (n.loadEventEnd) out.push(`load event: ${ms(n.loadEventEnd)}`);
      if (n.activationStart > 0) out.push(`prerendered: shown at ${ms(n.activationStart)}`);
    }
    if (firstPic) out.push(`first picture in place: ${ms(firstPic)}`);
    const res = performance.getEntriesByType('resource')
      .filter(r => !/perf\.js/.test(r.name))
      .sort((a, b) => b.duration - a.duration).slice(0, 5);
    lines.slow = res.map(r => `  ${ms(r.duration).padStart(7)}  ${r.name.split('/').slice(-2).join('/').split('?')[0]}` +
      `${r.transferSize === 0 ? ' (cache)' : ''}`);
    lines.page = out;
    draw();
  }
  window.addEventListener('load', () => setTimeout(summary, 0));

  // page turns: from the turn input until two quiet frames after the new page
  let turn = null;
  function startTurn(why) {
    if (turn) return;
    turn = { at: performance.now(), why, frames: 0, dropped: 0, last: performance.now(), quiet: 0 };
    requestAnimationFrame(step);
  }
  function step(now) {
    if (!turn) return;
    const dt = now - turn.last; turn.last = now; turn.frames++;
    if (dt > 34) turn.dropped += Math.round(dt / 16.7) - 1;
    turn.quiet = dt < 20 ? turn.quiet + 1 : 0;
    // settled: 0.9 s in and 6 smooth frames in a row, or 4 s at most
    if ((now - turn.at > 900 && turn.quiet >= 6) || now - turn.at > 4000) {
      const blocked = longs.filter(([s, d]) => s + d > turn.at && s < now)
        .reduce((a, [s, d]) => a + Math.min(s + d, now) - Math.max(s, turn.at), 0);
      lines.turns.push(`  ${turn.why.padEnd(5)} ${ms(now - turn.at).padStart(7)} / ${ms(blocked).padStart(6)} / ${turn.dropped}`);
      turn = null;
      draw();
      return;
    }
    requestAnimationFrame(step);
  }
  const NEXT = new Set(['ArrowRight', 'ArrowDown', 'PageDown', ' ']), PREV = new Set(['ArrowLeft', 'ArrowUp', 'PageUp']);
  window.addEventListener('keydown', e => { if (NEXT.has(e.key)) startTurn('next'); else if (PREV.has(e.key)) startTurn('prev'); }, true);
  let down = null;
  window.addEventListener('pointerdown', e => { down = { x: e.clientX, y: e.clientY }; }, true);
  window.addEventListener('pointerup', e => {
    if (!down || box.contains(e.target)) return;
    const dx = e.clientX - down.x; down = null;
    if (!document.querySelector('.book, #stage')) return;
    if (Math.abs(dx) >= 60) startTurn(dx < 0 ? 'swipe' : 'back');
    else if (e.target.closest && e.target.closest('.page-btn')) startTurn('btn');
    else if (!e.target.closest || !e.target.closest('.obj-host, .library-btn, .music-btn')) startTurn('tap');
  }, true);

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mountBox); else mountBox();
})();
