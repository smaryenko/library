// #debug layout panel. Shared by every book; boot.js loads it only when the
// URL hash contains "debug" (books/<id>/#debug), so normal readers never get it.
//
// Sliders override the shared book.css layout through one injected <style>:
// book width / height / vertical offset, tilt, perspective, title / body text
// size and line height, plus caption and alphabet-pair text where the book
// has them (a control whose element is not on the page is greyed out).
// Only touched sliders are written, so untouched ones keep the book's own CSS.
// Values are remembered per book in localStorage; "Copy CSS" puts the rules on
// the clipboard so they can be pasted into book.css or the book's own CSS.
(function () {
  'use strict';
  if (window.__bookDebug) return;
  window.__bookDebug = true;
  var m = location.pathname.match(/books\/([^/]+)\//);
  var KEY = 'book-debug:' + (m ? m[1] : 'root');

  // [id, label, selector, property, unit, min, max, step, read-from-computed]
  var IMG = '.obj-slot.is-image, .obj-slot.is-spread:not(.is-scene)';
  var TXT = '.obj-slot.is-text, .obj-slot.is-caption, .dn-texts';
  var C = [
    ['w', 'Book width', '.book-stage', 'width', 'vw', 40, 100, 1, function (el) { return el.offsetWidth / innerWidth * 100; }],
    ['h', 'Book height', '.book-stage', 'height', 'vh', 30, 100, 1, function (el) { return el.offsetHeight / innerHeight * 100; }],
    ['y', 'Vertical offset', '.book-stage', 'margin-top', 'vh', -40, 20, 1, function (el) { return parseFloat(getComputedStyle(el).marginTop) / innerHeight * 100; }],
    ['tilt', 'Tilt', '.book', 'transform', 'deg', 0, 80, 1, function (el) {
      var t = getComputedStyle(el).transform, mm = t && t.match(/matrix3d\(([^)]+)\)/);
      if (!mm) return 0;
      var v = mm[1].split(',').map(parseFloat);
      return Math.round(Math.atan2(v[6], v[5]) * 180 / Math.PI);
    }],
    ['persp', 'Perspective', '.book-stage', 'perspective', 'px', 600, 6000, 50, function (el) { return parseFloat(getComputedStyle(el).perspective) || 3000; }],
    ['ts', 'Title size', '.title-line', 'font-size', 'px', 10, 120, 1, px],
    ['bs', 'Text size', '.body-line', 'font-size', 'px', 8, 60, 1, px],
    ['lh', 'Text line height', '.body-line', 'line-height', '', 0.8, 2.2, 0.05, function (el) {
      var s = getComputedStyle(el); return (parseFloat(s.lineHeight) / parseFloat(s.fontSize)) || 1.2;
    }],
    ['cts', 'Caption title size', '.obj-slot.is-caption .title-line', 'font-size', 'px', 8, 80, 1, px],
    ['cbs', 'Caption text size', '.obj-slot.is-caption .body-line', 'font-size', 'px', 8, 40, 1, px],
    ['pl', 'Letter size', '.pair-letter', 'font-size', 'px', 10, 200, 1, px],
    ['pn', 'Word size', '.pair-name', 'font-size', 'px', 8, 80, 1, px],
    // the page picture: extra scale / shift on top of storybook.js's fit
    // (uses the separate `scale` / `translate` properties, so the slot's own
    // inline transform and the pop animations are left alone)
    ['is', 'Image size', IMG, 'scale', '%', 30, 200, 1, function (el) { var v = parseFloat(getComputedStyle(el).scale); return isNaN(v) ? 100 : v * 100; }],
    ['ix', 'Image X', IMG, 'translate', '%', -60, 60, 1, function (el) { return tr(el, 0) / (el.offsetWidth || 1) * 100; }],
    ['iy', 'Image Y', IMG, 'translate', '%', -60, 60, 1, function (el) { return tr(el, 1) / (el.offsetHeight || 1) * 100; }],
    // text wrapper: page text, scene/pop-up captions, and books with their own
    // text box (daynight .dn-texts)
    ['tx', 'Text box X', TXT, 'translate', 'px', -400, 400, 2, function (el) { return tr(el, 0); }],
    ['ty', 'Text box Y', TXT, 'translate', 'px', -400, 400, 2, function (el) { return tr(el, 1); }],
    ['tw', 'Text box width', TXT, 'width', 'px', 120, 1400, 5, function (el) { return el.offsetWidth; }]
  ];
  // the element's current `translate` (px), axis 0 = x, 1 = y; so the
  // sliders start from what the book's own CSS sets (e.g. city.css)
  function tr(el, axis) {
    var t = getComputedStyle(el).translate;
    if (!t || t === 'none') return 0;
    var p = t.split(/\s+/);
    return parseFloat(p[axis]) || 0;
  }
  function px(el) { return parseFloat(getComputedStyle(el).fontSize); }

  var vals = {};
  try { vals = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { vals = {}; }
  var style = document.createElement('style');
  style.id = 'book-debug-style';
  document.head.appendChild(style);

  function rule(c, v) {
    var val = c[4] ? v + c[4] : String(v);
    // tilt replaces the book's transform (incl. the bump-r/l nudge) while set
    if (c[0] === 'tilt') return '.book, .book.bump-r, .book.bump-l { transform: rotateX(' + val + ') !important; }';
    var extra = c[0] === 'tw' ? ' max-width: none !important;' : '';
    return boost(c[2]) + ' { ' + c[3] + ': ' + val + ' !important;' + extra + ' }';
  }
  // :root:root raises specificity past the book's own !important rules
  // (e.g. .obj-slot.is-caption.is-scene { width: … !important })
  function boost(sel) {
    return sel.split(',').map(function (s) { return ':root:root ' + s.trim(); }).join(', ');
  }
  // X / Y pairs share one `translate` declaration
  var PAIRS = { ix: 'iy', iy: 'ix', tx: 'ty', ty: 'tx' };
  function css() {
    var done = {};
    return C.filter(function (c) { return vals[c[0]] != null; })
      .map(function (c) {
        var id = c[0], other = PAIRS[id];
        if (!other) return rule(c, vals[id]);
        if (done[id]) return '';
        done[id] = done[other] = true;
        var x = id.charAt(1) === 'x' ? id : other, y = id.charAt(1) === 'x' ? other : id;
        return boost(c[2]) + ' { translate: ' + (vals[x] || 0) + c[4] + ' ' + (vals[y] || 0) + c[4] + ' !important; }';
      }).filter(Boolean).join('\n');
  }
  function apply() {
    style.textContent = css();
    try { localStorage.setItem(KEY, JSON.stringify(vals)); } catch (e) { /* private mode */ }
  }
  apply();

  var panel = document.createElement('div');
  panel.setAttribute('role', 'region');
  panel.setAttribute('aria-label', 'Debug layout controls');
  panel.style.cssText = 'position:fixed;top:8px;right:8px;z-index:99999;width:260px;max-height:calc(100vh - 16px);' +
    'overflow:auto;background:rgba(20,24,32,.92);color:#eee;font:12px/1.3 system-ui,sans-serif;' +
    'padding:8px 10px;border-radius:8px;box-shadow:0 4px 16px rgba(0,0,0,.4);';
  // keep the book's tap/swipe/keyboard handlers out of the panel
  ['pointerdown', 'pointerup', 'click', 'touchstart', 'touchend', 'mousedown', 'mouseup', 'keydown', 'wheel', 'mousemove']
    .forEach(function (t) { panel.addEventListener(t, function (e) { e.stopPropagation(); }); });

  var head = document.createElement('div');
  head.style.cssText = 'display:flex;gap:6px;align-items:center;margin-bottom:6px;';
  head.innerHTML = '<strong style="flex:1">Debug</strong>';
  function btn(label, fn) {
    var b = document.createElement('button');
    b.type = 'button'; b.textContent = label;
    b.style.cssText = 'font:inherit;padding:2px 6px;border-radius:4px;border:1px solid #666;background:#333;color:#eee;cursor:pointer;';
    b.addEventListener('click', fn);
    head.appendChild(b);
    return b;
  }
  var body = document.createElement('div');
  btn('Copy CSS', function (e) {
    var t = css() || '/* nothing changed */';
    var b = e.currentTarget;
    (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(
      function () { b.textContent = 'Copied'; }, function () { console.log(t); b.textContent = 'See console'; });
    setTimeout(function () { b.textContent = 'Copy CSS'; }, 1200);
  });
  btn('Reset', function () { vals = {}; apply(); build(); });
  btn('Hide', function () { body.hidden = !body.hidden; this.textContent = body.hidden ? 'Show' : 'Hide'; });
  panel.appendChild(head);
  panel.appendChild(body);

  function build() {
    body.innerHTML = '';
    C.forEach(function (c) {
      var el = document.querySelector(c[2]);
      var row = document.createElement('label');
      row.style.cssText = 'display:block;margin:4px 0;' + (el ? '' : 'opacity:.35;');
      var v = vals[c[0]] != null ? vals[c[0]] : (el ? c[8](el) : c[5]);
      v = Math.min(c[6], Math.max(c[5], +(+v).toFixed(2)));
      var out = document.createElement('span');
      out.style.cssText = 'float:right;font-variant-numeric:tabular-nums;';
      out.textContent = v + c[4] + (vals[c[0]] != null ? ' *' : '');
      var inp = document.createElement('input');
      inp.type = 'range'; inp.min = c[5]; inp.max = c[6]; inp.step = c[7]; inp.value = v;
      inp.disabled = !el;
      inp.style.cssText = 'width:100%;display:block;';
      inp.addEventListener('input', function () {
        vals[c[0]] = +inp.value; out.textContent = inp.value + c[4] + ' *'; apply();
      });
      row.appendChild(document.createTextNode(c[1]));
      row.appendChild(out);
      row.appendChild(inp);
      body.appendChild(row);
    });
  }
  function mount() {
    document.body.appendChild(panel);
    build();
    // text and captions are rebuilt per page: refresh which controls apply
    var t;
    new MutationObserver(function (ms) {
      if (ms.every(function (r) { return panel.contains(r.target); })) return;
      clearTimeout(t); t = setTimeout(function () { if (!panel.contains(document.activeElement)) build(); }, 400);
    }).observe(document.getElementById('stage') || document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount); else mount();
})();
