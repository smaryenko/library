// Storybook engine — shared across every book, content-agnostic.
//
// An open book lying flat in perspective. Renders the current book's roster
// (window.BOOK_PAGES, from books/<id>/pages.js) one spread at a time, driving:
//   - open-book stage (two-page spread, spine in the middle);
//   - page-turn flip animation over the spine, both directions;
//   - every navigation input (click/tap, keys, remote, pointer swipe);
//   - alternating image/text layout (swaps left<->right each turn);
//   - content-swap sequence: old dissolves -> leaf flips -> new pops out;
//   - pseudo-3D objects raised above the page, pointer tilt + idle sway.
//
// Dependency-free. Reuses buildReindeer(cfg) + mountObject(host, svg).

(function () {
  'use strict';

  // --- page roster (per-book, injected) ----------------------------------
  // The engine is content-agnostic: the current book supplies its pages on
  // window.BOOK_PAGES (see books/<id>/pages.js). Each page is either an OBJECT
  // page { title, body, build } (build() returns a layered data-part SVG), a
  // TEXT-ONLY page { textOnly, left, right }, a pop-up page { layout: 'popup' }
  // or a PAIR page { layout: 'pair', left, right } (picture + words on both
  // pages, see renderPairSpread). No story data lives in the engine.
  // Assigned in init() (not at load time) so it's read AFTER the book's
  // pages.js has run, regardless of script order.
  let PAGES = [];

  // leaf flip duration; touch screens get a quicker flip (the CSS reads --flip)
  const TOUCH = !!(window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches);
  const FLIP_MS = TOUCH ? 480 : 650;
  document.documentElement.style.setProperty('--flip', FLIP_MS + 'ms');
  const DISSOLVE_MS = 180;  // old content fade-out before the flip

  // --- state -------------------------------------------------------------
  let index = 0;          // current page index
  let busy = false;       // input lock during a flip
  const WRAP = false;     // clamp at the ends (POC default; see TODO)

  let bookEl, spreadEl, leftPanelEl, rightPanelEl, leafEl, statusEl;
  let navFirstBtn, navPrevBtn, navNextBtn, navLastBtn;
  let idleRAF = null, idleT = 0;
  let pointer = { x: 0, y: 0, active: false }; // hover tilt target (-1..1)
  let hoverTimer = null;                       // resets idle motion when the
                                               // pointer stops moving (not just
                                               // when it leaves the stage)
  const HOVER_IDLE_MS = 1100;                  // no movement this long -> resume
                                               // the autonomous sway
  const activeObjects = [];  // mounted pseudo-3D objects to drive on tilt

  let overlayEl, objLeftSlot, objRightSlot;
  // --- two-layer page swap (opt-in: window.BOOK_SWAP = 'layers') -------------
  // For heavy pictures. The next page is built into a second overlay (backOverlay,
  // stacked exactly on the shown one, opacity ~0) at its final place and size,
  // and drawn there ahead of the turn. At the turn the two overlays swap roles
  // by opacity only: nothing is moved, laid out or drawn again, so the new page
  // shows at once. The old overlay is emptied afterwards, out of sight.
  // Image and pop-up pages only (text-only / pair pages render as before).
  // A picture built in the back layer gets an 'obj-shown' event (bubbling, on
  // its .obj-host) when it becomes the shown page; code that scans for shown
  // pictures should skip `.obj-overlay.is-back`.
  let backOverlay = null;
  let buffer = null;          // { i, page, key, host, obj } built in backOverlay
  let bufferTimer = 0;

  // --- live 3D scene books (window.BOOK_SCENE, e.g. books/city) ------------
  // A book can supply ONE persistent scene instead of a picture per page:
  //   window.BOOK_SCENE = { mount(host), show(i, { instant }), play(i), tilt(x, y) }
  // It is mounted once and covers the whole spread (pop-up layout, caption at
  // the bottom middle). Turning a page does not flip the leaf: the engine
  // calls show(i) and the scene moves its camera; only the caption swaps.
  let SCENE = null, sceneHost = null;

  // ---------------------------------------------------------------------
  function init(root) {
    PAGES = window.BOOK_PAGES || [];
    SCENE = window.BOOK_SCENE || null;
    bookEl = document.createElement('div');
    bookEl.className = 'book';
    bookEl.innerHTML = `
      <div class="book-stack" aria-hidden="true">
        <span class="cover"></span>
        <span class="half left">
          <span class="sheet s1"></span><span class="sheet s2"></span>
          <span class="sheet s3"></span><span class="sheet s4"></span>
          <span class="sheet s5"></span>
        </span>
        <span class="half right">
          <span class="sheet s1"></span><span class="sheet s2"></span>
          <span class="sheet s3"></span><span class="sheet s4"></span>
          <span class="sheet s5"></span>
        </span>
      </div>
      <div class="spread" aria-live="polite">
        <div class="page-panel left"  data-side="left"></div>
        <div class="page-panel right" data-side="right"></div>
      </div>
      <div class="spine"></div>
      <div class="page-curl left"  data-dir="-1" aria-hidden="true"></div>
      <div class="page-curl right" data-dir="1"  aria-hidden="true"></div>
      <div class="leaf" aria-hidden="true">
        <div class="leaf-face front"></div>
        <div class="leaf-face back"></div>
      </div>
    `;
    root.appendChild(bookEl);
    requestAnimationFrame(centreStage);

    // Page nav lives on <body> (NOT inside the transformed book) so its
    // position:fixed is relative to the viewport and it sits at the screen
    // bottom on every resolution. It holds prev / counter / next.
    const navEl = document.createElement('div');
    navEl.className = 'page-nav';
    navEl.innerHTML = `
      <button class="page-btn first" type="button" aria-label="Jump to first page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M18 5 L11 12 L18 19 M11 5 L4 12 L11 19" fill="none"
            stroke="currentColor" stroke-width="2.4"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button class="page-btn prev" type="button" aria-label="Previous page">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19"
          fill="none" stroke="currentColor" stroke-width="2.4"
          stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <div class="page-status" aria-hidden="true"></div>
      <button class="page-btn next" type="button" aria-label="Next page">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5 L16 12 L9 19"
          fill="none" stroke="currentColor" stroke-width="2.4"
          stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
      <button class="page-btn last" type="button" aria-label="Jump to last page">
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path d="M6 5 L13 12 L6 19 M13 5 L20 12 L13 19" fill="none"
            stroke="currentColor" stroke-width="2.4"
            stroke-linecap="round" stroke-linejoin="round"/></svg>
      </button>
    `;
    document.body.appendChild(navEl);
    statusEl = navEl.querySelector('.page-status');
    navFirstBtn = navEl.querySelector('.page-btn.first');
    navPrevBtn = navEl.querySelector('.page-btn.prev');
    navNextBtn = navEl.querySelector('.page-btn.next');
    navLastBtn = navEl.querySelector('.page-btn.last');
    navFirstBtn.addEventListener('click', () => goTo(0));
    navPrevBtn.addEventListener('click', () => prev());
    navNextBtn.addEventListener('click', () => next());
    navLastBtn.addEventListener('click', () => goTo(PAGES.length - 1));
    // Opt-in (pages.js): `window.BOOK_NAV = 'minimal'` keeps only back /
    // forward (no page count, no jump-to-first / last), and
    // `window.BOOK_LOOP = true` wraps round at both ends. Other books unchanged.
    if (window.BOOK_NAV === 'minimal') {
      [navFirstBtn, navLastBtn, statusEl].forEach(el => { el.style.display = 'none'; });
      navEl.classList.add('is-minimal');
    }

    // Music toggle: loops this book's track. Only shown when the book actually
    // HAS a track (manifest `track` set, applied by boot.js before init runs) —
    // a book with no audio shows no music button at all. Disabled by default
    // (nothing plays until clicked — also satisfies browser autoplay policies).
    const hasMusic = window.MusicPlayer &&
      typeof window.MusicPlayer.hasTrack === 'function' &&
      window.MusicPlayer.hasTrack();
    if (hasMusic) {
      const musicBtn = document.createElement('button');
      musicBtn.className = 'music-btn';
      musicBtn.type = 'button';
      musicBtn.setAttribute('aria-label', 'Play music');
      musicBtn.setAttribute('aria-pressed', 'false');
      const ICON_OFF =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/>' +
        '<path d="M17 9 L22 14 M22 9 L17 14" fill="none" stroke="currentColor" ' +
        'stroke-width="2" stroke-linecap="round"/></svg>';
      const ICON_ON =
        '<svg viewBox="0 0 24 24" aria-hidden="true">' +
        '<path d="M4 9 H8 L13 5 V19 L8 15 H4 Z" fill="currentColor"/>' +
        '<path d="M16 8 Q19 12 16 16 M18.5 6 Q23 12 18.5 18" fill="none" ' +
        'stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
      musicBtn.innerHTML = ICON_OFF;
      document.body.appendChild(musicBtn);
      musicBtn.addEventListener('click', () => {
        if (window.CarolPlayer) window.CarolPlayer.toggle();
      });
      window.CarolPlayer.onChange(on => {
        musicBtn.classList.toggle('is-on', on);
        musicBtn.innerHTML = on ? ICON_ON : ICON_OFF;
        musicBtn.setAttribute('aria-pressed', on ? 'true' : 'false');
        musicBtn.setAttribute('aria-label', on ? 'Pause music' : 'Play music');
      });
    }

    // Flat, screen-facing overlay for the pop-up object. It is a SIBLING of
    // the tilted .book (NOT a child), so it inherits NONE of the book's
    // perspective/tilt — the deer stands standalone, facing the viewer, like
    // the index.html preview. We just position its slot over a page centre.
    overlayEl = document.createElement('div');
    overlayEl.className = 'obj-overlay';
    overlayEl.innerHTML = `
      <div class="obj-slot left"></div>
      <div class="obj-slot right"></div>
    `;
    root.appendChild(overlayEl);
    objLeftSlot = overlayEl.querySelector('.obj-slot.left');
    objRightSlot = overlayEl.querySelector('.obj-slot.right');
    // two-layer swap (heavy books opt in): a second, identical overlay stacked
    // on the first, where the next page is built and drawn at its final place
    if (window.BOOK_SWAP === 'layers' && !SCENE) {
      backOverlay = overlayEl.cloneNode(true);
      backOverlay.classList.add('is-back');
      backOverlay.setAttribute('aria-hidden', 'true');
      root.insertBefore(backOverlay, overlayEl);
      document.body.classList.add('book-swap-layers');
    }

    spreadEl = bookEl.querySelector('.spread');
    leftPanelEl = bookEl.querySelector('.page-panel.left');
    rightPanelEl = bookEl.querySelector('.page-panel.right');
    leafEl = bookEl.querySelector('.leaf');

    if (SCENE) {
      document.body.classList.add('book-scene3d');
      sceneHost = document.createElement('div');
      sceneHost.className = 'obj-host is-tappable scene3d-host';
      SCENE.mount(sceneHost);
      sceneHost.__obj = {
        play: () => SCENE.play(index),
        apply: (x, y) => { if (typeof SCENE.tilt === 'function') SCENE.tilt(x, y); }
      };
    }

    renderSpread(index, { animate: false });
    wireInput(root);
    wirePullToRefresh();
    startIdle();
    updateStatus();
  }

  // --- layout: alternate image/text side every turn ---------------------
  // Odd spread index (0-based even/odd per TODO): image LEFT on even pages,
  // image RIGHT on odd pages. (TODO calls page 1 "odd" = image left; page 1
  // is index 0 here, so even index -> image left.)
  function imageOnLeft(i) { return i % 2 === 0; }

  function buildTextPanel(page) {
    const wrap = document.createElement('div');
    wrap.className = 'text-block';
    let html = '';
    if (page.title) html += `<div class="title-line">${escapeHtml(page.title)}</div>`;
    // `bodyHtml` is trusted static markup (used to highlight key words inline);
    // `body` is plain text and gets escaped.
    if (page.bodyHtml) html += `<div class="body-line">${page.bodyHtml}</div>`;
    else if (page.body) html += `<div class="body-line">${escapeHtml(page.body)}</div>`;
    wrap.innerHTML = html;
    return wrap;
  }

  // Fill the spread for `i`, honouring the alternating layout.
  // TEXT lives on the (tilted) page; the pseudo-3D OBJECT lives in the flat
  // overlay slot over that page's centre, so it stands standalone.
  function renderSpread(i, { animate } = {}) {
    // the next page is ready in the back layer: swap the layers, nothing else
    if (swapToBuffer(i)) return;
    if (backOverlay) dropBuffer();   // built for another page: rebuilt after this one
    // after this page's slots are laid out, re-centre (a caption changes the height)
    requestAnimationFrame(() => requestAnimationFrame(centreStage));
    activeObjects.length = 0;
    lastFromPre = false;   // set again by takePrerender when the picture is reused
    // the picture being left: measured now, parked after the new page is up
    leftBehind = measureLeaving();
    if (sceneHost) sceneHost.remove();   // keep the live scene; never destroy it
    leftPanelEl.innerHTML = '';
    rightPanelEl.innerHTML = '';
    objLeftSlot.innerHTML = '';
    objRightSlot.innerHTML = '';
    [objLeftSlot, objRightSlot].forEach(s => {
      s.classList.remove('is-image', 'is-text', 'is-spread', 'is-caption', 'is-scene', 'is-pair');
      s.style.removeProperty('--pw');
      clearImageSlot(s);
    });
    fitted = null;

    const page = PAGES[((i % PAGES.length) + PAGES.length) % PAGES.length];

    if (SCENE) { renderSceneSpread(i, page, animate); return; }

    if (page.textOnly) {
      // Text-on-BOTH-sides page (no pseudo-3D object): a short narrative split
      // across the two pages. Each side is its own text block, both flat in the
      // overlay so neither slants with the book.
      objLeftSlot.appendChild(buildTextPanel(page.left));
      objRightSlot.appendChild(buildTextPanel(page.right));
      objLeftSlot.classList.add('is-text');
      objRightSlot.classList.add('is-text');
      overlayEl.classList.add('img-left', 'img-right');
      if (animate !== false) popIn();
      return;
    }

    if (page.layout === 'pair') { renderPairSpread(i, page, animate); return; }

    if (isPopup(page)) { renderPopupSpread(i, page, animate); return; }

    const imgLeft = imageOnLeft(i);

    // Both the object AND the text live in the FLAT overlay so neither
    // inherits the book's tilt (text was slanting on the page before).
    // Reuse the prerendered picture if it was built for exactly this page.
    let host, obj;
    const pre = takePrerender(page);
    if (pre) {
      ({ host, obj } = pre);
    } else {
      host = document.createElement('div');
      host.className = 'obj-host is-tappable';   // clickable: taps PLAY, not turn
      obj = mountObject(host, page.build());
    }
    activeObjects.push(obj);
    // Remember this spread's object so a tap on its image can trigger the
    // object's own one-shot animation (instead of a page turn).
    host.__obj = obj;

    const imgSlot = imgLeft ? objLeftSlot : objRightSlot;
    const txtSlot = imgLeft ? objRightSlot : objLeftSlot;
    imgSlot.appendChild(host);
    txtSlot.appendChild(buildTextPanel(page));
    imgSlot.classList.add('is-image');
    txtSlot.classList.add('is-text');

    overlayEl.classList.add('img-left', 'img-right'); // both slots visible now

    fitImageSlot(imgSlot, imgLeft ? leftPanelEl : rightPanelEl, aspectOf(host), page);
    if (animate !== false) popIn();
    parkLeaving(leftBehind, page); leftBehind = null;
    noteShown(page, host, obj);
    schedulePrerender(i + 1, imgSlot);
  }

  // --- POP-UP layout: one scene over the whole spread, caption bottom-middle --
  // (ported from the wip/popup-castle branch.) Opt-in per book
  // (`window.BOOK_LAYOUT = 'popup'` in pages.js) or per page (`layout: 'popup'`).
  // The picture is ONE wide scene covering both pages (spine included),
  // standing on the page's near edge like a pop-up; the text always sits at
  // the bottom middle. The left slot holds the scene, the right the caption.
  function isPopup(page) {
    return page && (page.layout === 'popup' ||
      (window.BOOK_LAYOUT === 'popup' && page.layout !== 'split'));
  }

  function renderPopupSpread(i, page, animate) {
    let host, obj;
    const pre = takePrerender(page);
    if (pre) {
      ({ host, obj } = pre);
    } else {
      host = document.createElement('div');
      host.className = 'obj-host is-tappable';
      obj = mountObject(host, page.build());
    }
    activeObjects.push(obj);
    host.__obj = obj;
    objLeftSlot.appendChild(host);
    objRightSlot.appendChild(buildTextPanel(page));
    objLeftSlot.classList.add('is-image', 'is-spread');
    objRightSlot.classList.add('is-text', 'is-caption');
    overlayEl.classList.add('img-left', 'img-right');
    fitSpreadSlot(objLeftSlot, objRightSlot, aspectOf(host), page);
    if (animate !== false) popIn();
    parkLeaving(leftBehind, page); leftBehind = null;
    noteShown(page, host, obj);
    schedulePrerender(i + 1, objLeftSlot);
  }

  // --- PAIR layout: a picture AND its words on BOTH pages ---------------------
  // `{ layout: 'pair', left: half, right: half }`, half = { letter, name,
  // build, label? }: each page shows the letter (big) above its own picture
  // and the name under it (an alphabet book). Each picture is its own object:
  // a tap plays only the tapped one (Space / Enter play both). When a
  // picture plays, its host gets a bubbling 'pair-play' event; a picture can
  // change its name line by dispatching 'pair-name' { detail: { name } } on
  // (or inside) its host. No prerender for pair pages.
  function renderPairSpread(i, page, animate) {
    dropAllPrerender();
    const halves = [];
    [['left', objLeftSlot, leftPanelEl], ['right', objRightSlot, rightPanelEl]].forEach(([side, slot, panel]) => {
      const half = page[side];
      if (!half) return;
      const block = document.createElement('div');
      block.className = 'pair-block';
      const letter = document.createElement('div');
      letter.className = 'text-block pair-letter';
      letter.textContent = half.letter || '';
      const pic = document.createElement('div');
      pic.className = 'pair-pic';
      const host = document.createElement('div');
      host.className = 'obj-host is-tappable';
      const obj = mountObject(host, half.build());
      const play = obj.play;
      obj.play = () => {
        play();
        host.dispatchEvent(new CustomEvent('pair-play', { bubbles: true, detail: { side } }));
      };
      host.__obj = obj;
      activeObjects.push(obj);
      const name = document.createElement('div');
      name.className = 'text-block pair-name';
      name.textContent = half.name || '';
      host.addEventListener('pair-name', e => {
        if (e.detail && e.detail.name != null) name.textContent = e.detail.name;
      });
      pic.appendChild(host);
      block.append(letter, pic, name);
      slot.appendChild(block);
      slot.classList.add('is-image', 'is-pair');
      halves.push({ slot, panel, host, pic, ar: aspectOf(host) });
    });
    overlayEl.classList.add('img-left', 'img-right');
    fitPairSlots(halves, page);
    if (animate !== false) popIn();
  }

  const PAIR_MARGIN = 0.07;    // inset from the page edges, fraction of the page as seen
  function fitPairSlots(halves, page) {
    fitted = { pair: true, halves, page };
    const o = overlayEl.getBoundingClientRect();
    if (!o.width) return;
    halves.forEach(({ slot, panel, host, pic, ar }) => {
      const p = pageBox(panel);
      if (!(p.width > 0) || !(p.height > 0)) return;
      const mx = p.width * PAIR_MARGIN, my = p.height * PAIR_MARGIN;
      Object.assign(slot.style, {
        left: `${p.left - o.left + mx}px`, top: `${p.top - o.top + my}px`,
        width: `${p.width - 2 * mx}px`, height: `${p.height - 2 * my}px`,
        aspectRatio: 'auto', transform: 'none'
      });
      slot.style.setProperty('--pw', `${p.width}px`);
      // the picture takes what the letter and the name leave, at its own aspect
      const r = pic.getBoundingClientRect();
      let w = r.width, h = w / ar;
      if (h > r.height) { h = r.height; w = h * ar; }
      Object.assign(host.style, { width: `${Math.max(0, w)}px`, height: `${Math.max(0, h)}px` });
      placeHitBox(host, { x: 0, y: 0, w: 1, h: 1 });
    });
  }

  const SPREAD_MAX_H = 0.96;   // scene height cap, fraction of the stage
  // Two fits:
  //  - default: the scene's viewBox spans the spread width, standing on the
  //    page's near edge;
  //  - `<svg data-floor="Y">`: viewBox rows Y..bottom map onto the page as
  //    SEEN, far edge to near edge, so a piece whose base sits at row y
  //    stands on that depth of the page.
  // Where a pop-up scene goes (overlay coordinates), without touching any
  // slot (shared with the next-page prerender, as imageBox).
  function spreadBox(svg, ar) {
    const o = overlayEl.getBoundingClientRect();
    const a = pageBox(leftPanelEl), b = pageBox(rightPanelEl);
    if (!(a.width > 0) || !(b.width > 0) || !o.width) return null;
    const left = a.left, right = b.left + b.width;
    const top = Math.min(a.top, b.top);
    const bottom = Math.max(a.top + a.height, b.top + b.height);
    const vb = svg ? (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number) : [];
    const floor = svg ? parseFloat(svg.getAttribute('data-floor')) : NaN;
    let w, h;
    if (floor > 0 && vb.length === 4 && floor < vb[3]) {
      h = (bottom - top) * vb[3] / (vb[3] - floor);
      w = h * ar;
    } else {
      w = right - left; h = w / ar;
    }
    const maxH = Math.min(o.height * SPREAD_MAX_H * 1.6, bottom - o.top + o.height * 0.3);
    if (h > maxH) { h = maxH; w = h * ar; }
    const cx = (left + right) / 2 - o.left;
    const by = bottom - o.top;
    return { left: cx - w / 2, top: by - h, width: w, height: h, cx, by, top0: top, bottom, left0: left, right, o };
  }
  function fitSpreadSlot(slot, capSlot, ar, page) {
    fitted = { slot, capSlot, ar, page, spread: true };
    const B = spreadBox(slot.querySelector('.layer svg'), ar);
    if (!B) return;
    const w = B.width, h = B.height, cx = B.cx, by = B.by;
    const left = B.left0, right = B.right, top = B.top0, bottom = B.bottom;
    Object.assign(slot.style, {
      left: `${cx - w / 2}px`, top: `${by - h}px`,
      width: `${w}px`, height: `${h}px`, aspectRatio: 'auto', transform: 'none'
    });
    const host = slot.querySelector('.obj-host');
    if (host) placeHitBox(host, { x: 0, y: 0, w: 1, h: 1 });
    // caption: bottom-middle of the spread
    if (capSlot) Object.assign(capSlot.style, {
      left: `${cx}px`, top: `${by - (bottom - top) * 0.04}px`,
      width: `${Math.max(220, (right - left) * 0.36)}px`, transform: 'translate(-50%, -100%)'
    });
  }

  // --- live 3D scene spread ------------------------------------------------
  // The scene canvas fills the whole stage (the 3D book is drawn by the
  // scene itself, so the CSS book is hidden, see book.css .book-scene3d).
  // Caption: bottom-middle (CSS). Tap box: everything except the outer side
  // strips (those still turn the page) and the bottom nav band.
  let sceneShown = false;
  function renderSceneSpread(i, page, animate) {
    objLeftSlot.appendChild(sceneHost);
    objRightSlot.appendChild(buildTextPanel(page));
    objLeftSlot.classList.add('is-image', 'is-spread', 'is-scene');
    objRightSlot.classList.add('is-text', 'is-caption', 'is-scene');
    overlayEl.classList.add('img-left', 'img-right');
    activeObjects.push(sceneHost.__obj);
    placeHitBox(sceneHost, { x: 0.12, y: 0.06, w: 0.76, h: 0.8 });
    SCENE.show(i, { instant: !sceneShown });
    sceneShown = true;
  }

  // Page "turn" for a scene book: no leaf flip. The camera flies (the scene
  // retargets smoothly if pressed again mid-flight) and the caption fades.
  function sceneTurnTo(target) {
    clearFlipTimers();
    index = target;
    updateStatus();
    SCENE.show(index, { instant: false });
    const old = objRightSlot.querySelector('.text-block');
    if (old) old.classList.add('cap-out');
    flipTimers.push(setTimeout(() => {
      objRightSlot.innerHTML = '';
      const tb = buildTextPanel(PAGES[index]);
      tb.classList.add('cap-in');
      objRightSlot.appendChild(tb);
    }, 240));
    busy = false;
  }

  // --- the generic picture wrapper: place + scale every image the same way --
  // The image slot is the wrapper around every book's picture. It is sized
  // from the picture's own aspect ratio (its SVG viewBox) and the page half it
  // sits on, following the placement rule in skills/book-authoring.md:
  //   - fill the page width (minus a small even side margin),
  //   - keep the picture's real aspect ratio (square art, 3:2 photos, …),
  //   - centre it vertically on the page as seen (the page's on-screen box),
  //   - never taller than PIC_MAX_H of the stage, so tall art stays on screen.
  // Books don't need per-book slot CSS; art margins come from the viewBox.
  const PIC_MARGIN = 0.04;     // side margin, fraction of the page width
  const PIC_MAX_H = 0.78;      // max picture height, fraction of the stage
  let fitted = null;           // { slot, panel, ar } of the shown picture

  function aspectOf(host) {
    const svg = host.querySelector('svg');
    if (!svg) return 1;
    const vb = (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length === 4 && vb[2] > 0 && vb[3] > 0) return vb[2] / vb[3];
    const w = parseFloat(svg.getAttribute('width')), h = parseFloat(svg.getAttribute('height'));
    return w > 0 && h > 0 ? w / h : 1;
  }

  // The drawn content's box inside the viewBox, as fractions of the viewBox
  // ({ x, y, w, h } in 0..1). Art is often drawn low in its viewBox (a tree
  // standing on y≈290 of 300, empty sky above), so fitting the viewBox alone
  // leaves the picture sitting at the bottom of the page. Union of every
  // layer's getBBox(); effect-only `fx-*` parts (hidden at rest) are skipped.
  // Measured once per host and cached; falls back to the whole viewBox.
  const cboxCache = new WeakMap();   // page -> content box (measured once)
  function contentBox(host, page) {
    if (page && cboxCache.has(page)) return cboxCache.get(page);
    if (host.__cbox) return host.__cbox;
    const whole = { x: 0, y: 0, w: 1, h: 1 };
    const svgs = Array.from(host.querySelectorAll('.layer'))
      .filter(l => !/^fx-/.test(l.dataset.part || ''))
      .map(l => l.querySelector(':scope > svg')).filter(Boolean);
    if (!svgs.length) return whole;
    const vb = (svgs[0].getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number);
    if (vb.length !== 4 || !(vb[2] > 0 && vb[3] > 0)) return whole;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    // A builder can declare its content box explicitly (viewBox units), for
    // pictures whose visible content isn't SVG geometry (e.g. canvas planets
    // drawn over invisible markers): <svg data-fit="x y w h" …>.
    const declared = (svgs[0].getAttribute('data-fit') || '').trim().split(/[\s,]+/).map(Number);
    if (declared.length === 4 && declared[2] > 0 && declared[3] > 0) {
      [x0, y0] = declared; x1 = x0 + declared[2]; y1 = y0 + declared[3];
    } else svgs.forEach(s => {
      try {
        const b = s.getBBox();
        if (!b.width || !b.height) return;
        x0 = Math.min(x0, b.x); y0 = Math.min(y0, b.y);
        x1 = Math.max(x1, b.x + b.width); y1 = Math.max(y1, b.y + b.height);
      } catch (e) { /* not rendered yet */ }
    });
    if (!(x1 > x0 && y1 > y0)) return whole;
    // clamp to the viewBox: art drawn past it (sky/ground run-ons) doesn't count
    x0 = Math.max(x0, vb[0]); y0 = Math.max(y0, vb[1]);
    x1 = Math.min(x1, vb[0] + vb[2]); y1 = Math.min(y1, vb[1] + vb[3]);
    if (!(x1 > x0 && y1 > y0)) return whole;
    const box = { x: (x0 - vb[0]) / vb[2], y: (y0 - vb[1]) / vb[3],
                  w: (x1 - x0) / vb[2], h: (y1 - y0) / vb[3] };
    host.__cbox = box;
    if (page) cboxCache.set(page, box);
    return box;
  }

  // The page as SEEN. The page is tilted in perspective, so on screen it is a
  // trapezoid (narrow far edge at the top, wide near edge at the bottom); its
  // getBoundingClientRect() is as wide as the bottom edge, which put pictures
  // off-centre towards the outer edge. Four zero-size corner markers inside
  // the panel give the real projected corners; the usable box is the
  // trapezoid's mid-height width between its top and bottom edges.
  function pageBox(panel) {
    let marks = panel.querySelectorAll(':scope > .page-corner');
    if (marks.length !== 4) {
      marks.forEach(m => m.remove());
      ['0 auto auto 0', '0 0 auto auto', 'auto auto 0 0', 'auto 0 0 auto'].forEach(inset => {
        const m = document.createElement('i');
        m.className = 'page-corner';
        m.setAttribute('aria-hidden', 'true');
        m.style.cssText = `position:absolute;inset:${inset};width:0;height:0;pointer-events:none;`;
        panel.appendChild(m);
      });
      marks = panel.querySelectorAll(':scope > .page-corner');
    }
    const [tl, tr, bl, br] = Array.from(marks, m => m.getBoundingClientRect());
    const left = (tl.left + bl.left) / 2, right = (tr.left + br.left) / 2;
    const top = (tl.top + tr.top) / 2, bottom = (bl.top + br.top) / 2;
    return { left, top, width: right - left, height: bottom - top };
  }

  function fitImageSlot(slot, panel, ar, page) {
    if (!page && fitted && fitted.slot === slot) page = fitted.page;
    fitted = { slot, panel, ar, page };
    const host = slot.querySelector('.obj-host');
    const b = imageBox(panel, ar, host, page);
    if (!b) return;
    Object.assign(slot.style, {
      left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px`,
      aspectRatio: 'auto', transform: 'none'
    });
    if (host) placeHitBox(host, b.c);
  }
  // Where an image-page picture goes (overlay coordinates), without touching
  // any slot: fitImageSlot uses it, and the next-page prerender sizes its
  // parked copy with it, so the picture is drawn at its final size ahead.
  function imageBox(panel, ar, host, page) {
    const o = overlayEl.getBoundingClientRect();
    const p = pageBox(panel);
    if (!(p.width > 0) || !(p.height > 0) || !o.width) return null;
    const c = host ? contentBox(host, page) : { x: 0, y: 0, w: 1, h: 1 };
    // size the DRAWN CONTENT to the rule (page width minus margins, height
    // cap), then grow the slot so the whole viewBox keeps that scale
    const cAr = ar * c.w / c.h;
    let cw = p.width * (1 - 2 * PIC_MARGIN);
    let ch = cw / cAr;
    // never taller than the page as seen (minus the same margin): on phones /
    // tablets the tilted page is short, so height, not width, is the limit
    const maxH = Math.min(o.height * PIC_MAX_H, p.height * (1 - 2 * PIC_MARGIN));
    if (ch > maxH) { ch = maxH; cw = ch * cAr; }
    const w = cw / c.w, h = ch / c.h;
    // centre the content (not the viewBox) on the page as seen
    const cx = p.left + p.width / 2 - o.left;
    const cy = p.top + p.height / 2 - o.top;
    return { left: cx - cw / 2 - c.x * w, top: cy - ch / 2 - c.y * h, width: w, height: h, c, o };
  }

  // Tap target: one box over the picture's area (its drawn content box, or
  // the builder's own <svg data-hit="x y w h"> in viewBox units). Taps
  // anywhere inside it play / zoom, gaps included; taps outside it turn the
  // page. The picture itself lets taps through (book.css).
  function placeHitBox(host, c) {
    let hit = host.querySelector(':scope > .obj-hit');
    if (!hit) {
      hit = document.createElement('div');
      hit.className = 'obj-hit';
      hit.setAttribute('aria-hidden', 'true');
      host.appendChild(hit);
    }
    let b = c;
    const svg = host.querySelector('.layer svg');
    const d = svg ? (svg.getAttribute('data-hit') || '').trim().split(/[\s,]+/).map(Number) : [];
    const vb = svg ? (svg.getAttribute('viewBox') || '').trim().split(/[\s,]+/).map(Number) : [];
    if (d.length === 4 && d[2] > 0 && vb.length === 4 && vb[2] > 0) {
      b = { x: (d[0] - vb[0]) / vb[2], y: (d[1] - vb[1]) / vb[3], w: d[2] / vb[2], h: d[3] / vb[3] };
    }
    Object.assign(hit.style, {
      left: `${b.x * 100}%`, top: `${b.y * 100}%`,
      width: `${b.w * 100}%`, height: `${b.h * 100}%`
    });
  }

  function clearImageSlot(slot) {
    ['left', 'top', 'width', 'height', 'aspectRatio', 'transform']
      .forEach(k => { slot.style[k] = ''; });
  }

  // --- phone landscape: centre the DRAWN book vertically --------------------
  // The tilt + perspective makes the visible book sit off-centre in its box by
  // an amount that depends on the screen size, so a fixed CSS offset can't
  // fit every phone. Measure the projected book (plus a caption bar under it,
  // if the page has one) and shift the stage so that block is centred.
  const PHONE_LANDSCAPE = matchMedia('(orientation: landscape) and (max-height: 520px)');
  function centreStage() {
    const stage = bookEl && bookEl.parentNode;
    if (!stage || stage.closest('.mg-book')) return;   // minigame books lay out their own caption
    // Every layout: shift the stage so the DRAWN (tilted) book sits centred
    // between the top of the screen and the bottom nav bar (phone landscape:
    // the nav is a side column, so the full height).
    stage.style.top = '0px';
    // a caption a book moves itself (data-own-place, e.g. daynight's finale
    // caption under the book) doesn't count: it must not shift the book
    const rects = [bookEl, bookEl.querySelector('.cover'),
      ...stage.querySelectorAll('.obj-overlay:not(.is-back) .obj-slot.is-caption:not([data-own-place]) .text-block')]
      .filter(Boolean).map(el => el.getBoundingClientRect()).filter(r => r.height > 0);
    if (!rects.length) return;
    const top = Math.min(...rects.map(r => r.top));
    const bottom = Math.max(...rects.map(r => r.bottom));
    let vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const nav = !PHONE_LANDSCAPE.matches && document.querySelector('.page-nav');
    if (nav) {
      const nt = nav.getBoundingClientRect().top;
      if (nt > vh / 2 && nt < vh) vh = nt - 8;
    }
    stage.style.top = Math.round(vh / 2 - (top + bottom) / 2) + 'px';
  }
  PHONE_LANDSCAPE.addEventListener('change', centreStage);

  let refitTimer = null;
  // phones fire resize with an unchanged size when the app comes back from
  // the background; refitting then restyled the picture and redrew it
  let fitW = innerWidth, fitH = innerHeight;
  window.addEventListener('resize', () => {
    if (innerWidth === fitW && innerHeight === fitH) return;
    fitW = innerWidth; fitH = innerHeight;
    // the page waiting in the back layer was fitted to the old size
    if (backOverlay && buffer) { dropBuffer(); scheduleBuffer(index + 1); }
    clearTimeout(refitTimer);
    refitTimer = setTimeout(() => {
      centreStage();
      if (fitted && fitted.pair) {
        fitPairSlots(fitted.halves, fitted.page);
      } else if (fitted && fitted.spread) {
        fitSpreadSlot(fitted.slot, fitted.capSlot, fitted.ar, fitted.page);
      } else if (fitted && fitted.slot.classList.contains('is-image')) {
        fitImageSlot(fitted.slot, fitted.panel, fitted.ar);
      }
    }, 120);
  });

  // --- prerender the NEXT page's picture ----------------------------------
  // After a spread lands, the next page's picture is built and mounted for
  // real in a hidden, slot-sized warm-up box, so its SVG parse, layer split,
  // image decode and first paint happen while the reader is still looking at
  // this page. When the turn arrives, renderSpread moves that host into the
  // slot instead of building it again. Only the next page (the common turn)
  // is prepared; any other jump just builds as before.
  //
  // While parked, the picture's <style> blocks are switched off
  // (media="not all"): buildAnim's rules match by part name, so a parked
  // copy's keyframes would otherwise also hit the shown picture's parts.
  // ON by default for every book; a book opts out with
  // `window.BOOK_PRERENDER = false` in pages.js (space: live canvas spheres).
  let prerender = null;     // { page, host, obj }
  let prerenderTimer = null;
  let prerenderBox = null;
  let prerenderIdle = null;  // { id, idle } pending idle build
  let leaving = false;       // set once the reader heads back to the library

  function cancelPrerenderWork() {
    if (prerenderTimer) { clearTimeout(prerenderTimer); prerenderTimer = null; }
    if (prerenderIdle) {
      (prerenderIdle.idle ? cancelIdleCallback : clearTimeout)(prerenderIdle.id);
      prerenderIdle = null;
    }
  }

  // Leaving the book (Library button, back gesture, closing the tab): stop
  // all pending work and drop the parked picture right away, so navigation
  // isn't held up by a build or by tearing down two heavy pictures.
  function leaveBook() {
    leaving = true;
    dropAllPrerender();
  }
  window.addEventListener('pagehide', leaveBook);
  window.addEventListener('pageshow', e => { if (e.persisted) leaving = false; });
  document.addEventListener('pointerdown', e => {
    if (e.target.closest && e.target.closest('.library-btn')) leaveBook();
  }, true);

  function dropPrerender() {
    cancelPrerenderWork();
    if (prerender) { prerender.host.remove(); prerender = null; }
  }
  function dropAllPrerender() {
    dropPrerender();
    if (prevPre) { prevPre.host.remove(); prevPre = null; }
    shown = null;
  }

  // --- keep the page just left, for a turn BACK ----------------------------
  // The picture of the page being left is not thrown away: it is parked in
  // the same hidden box (styles switched off, as for the next page), so going
  // back one page reuses it instead of building it again. One page is kept.
  let shown = null;     // { page, host, obj, r } the picture on screen now
  let leftBehind = null; // the picture renderSpread is replacing (until parked)
  let prevPre = null;   // { page, host, obj, key } the parked page just left
  // (all of this only for a book that opted in: no forced layout per turn otherwise)
  function noteShown(page, host, obj) {
    shown = window.BOOK_KEEP_PREV === true ? { page, host, obj } : null;
  }
  // called at the top of renderSpread, before the slots are emptied
  function measureLeaving() {
    if (window.BOOK_KEEP_PREV !== true) { shown = null; return null; }
    if (shown && shown.host.isConnected) shown.r = shown.host.getBoundingClientRect();
    const s = shown; shown = null;
    return s;
  }
  function parkLeaving(s, page) {
    // OFF by default since text blinked after turns on Android in every book
    // (suspected: the parked host moving mid pop-in); a book opts in with
    // `window.BOOK_KEEP_PREV = true`
    if (!s || !s.r || s.page === page || leaving || window.BOOK_PRERENDER === false ||
        window.BOOK_KEEP_PREV !== true) return;
    if (!s.r.width || !s.r.height) return;
    const host = s.host;
    host.className = 'obj-host';
    host.style.cssText = `position:fixed;left:${s.r.left}px;top:${s.r.top}px;` +
      `width:${s.r.width}px;height:${s.r.height}px;visibility:hidden;`;
    host.querySelectorAll('style').forEach(st => {
      if (st.hasAttribute('media')) return;
      st.setAttribute('media', 'not all');
      st.setAttribute('data-parked', '');
    });
    // marked so a book's own warm-up (body, rocketcat...) keeps warming the
    // NEXT page rather than this one
    host.setAttribute('data-parked-prev', '');
    prerenderHome().appendChild(host);
    prevPre = { page: s.page, host, obj: s.obj, key: prerenderKey() };
  }

  let lastFromPre = false;   // the page just rendered reused a prerendered picture (popIn)
  function takePrerender(page) {
    lastFromPre = false;
    cancelPrerenderWork();
    const key = prerenderKey();
    let pre = null;
    // the next page or the page just left, if it is this one and was built
    // under the same choices; any other parked copy goes
    [prerender, prevPre].forEach(p => {
      if (!p) return;
      if (!pre && p.page === page && p.key === key) pre = p;
      else p.host.remove();
    });
    prerender = prevPre = null;
    if (!pre) return null;
    lastFromPre = true;
    pre.host.removeAttribute('style');
    pre.host.removeAttribute('data-parked-prev');
    pre.host.className = 'obj-host is-tappable';
    pre.host.querySelectorAll('style[data-parked]').forEach(s => {
      s.removeAttribute('media');
      s.removeAttribute('data-parked');
    });
    return pre;
  }

  // Branching books: `window.BOOK_NEXT_INDEX = i => index` names the page a
  // forward turn from page i leads to (-1: none yet, e.g. a choice not picked),
  // and `window.BOOK_PRERENDER_KEY = () => string` describes the state the
  // pictures depend on (choices / flags); a parked copy built under another
  // key is thrown away instead of shown. toyshop uses both via minigame.js.
  function prerenderKey() {
    try { return typeof window.BOOK_PRERENDER_KEY === 'function' ? String(window.BOOK_PRERENDER_KEY()) : ''; }
    catch (e) { return ''; }
  }

  // ---- two-layer swap: build / swap / drop (see backOverlay above) ----
  function dropBuffer() {
    clearTimeout(bufferTimer); bufferTimer = 0;
    buffer = null;
    if (!backOverlay) return;
    backOverlay.querySelectorAll('.obj-slot').forEach(s => {
      s.innerHTML = '';
      s.classList.remove('is-image', 'is-text', 'is-spread', 'is-caption', 'is-scene', 'is-pair');
      s.style.removeProperty('--pw');
      clearImageSlot(s);
    });
    backOverlay.classList.remove('img-left', 'img-right', 'dissolve', 'pop', 'pop-run');
  }
  // Render page i into the back layer, with the same steps renderSpread uses
  // for image and pop-up pages; the layout globals are pointed at the back
  // layer for the duration and restored after.
  function buildBuffer(i) {
    dropBuffer();
    if (!backOverlay || leaving) return;
    const page = PAGES[i];
    if (!page || page.textOnly || page.layout === 'pair' || typeof page.build !== 'function') return;
    const keep = { overlayEl, objLeftSlot, objRightSlot, fitted };
    overlayEl = backOverlay;
    objLeftSlot = backOverlay.querySelector('.obj-slot.left');
    objRightSlot = backOverlay.querySelector('.obj-slot.right');
    try {
      const host = document.createElement('div');
      host.className = 'obj-host is-tappable';
      const obj = mountObject(host, page.build());
      host.__obj = obj;
      if (isPopup(page)) {
        objLeftSlot.appendChild(host);
        objRightSlot.appendChild(buildTextPanel(page));
        objLeftSlot.classList.add('is-image', 'is-spread');
        objRightSlot.classList.add('is-text', 'is-caption');
        overlayEl.classList.add('img-left', 'img-right');
        fitSpreadSlot(objLeftSlot, objRightSlot, aspectOf(host), page);
      } else {
        const imgLeft = imageOnLeft(i);
        const imgSlot = imgLeft ? objLeftSlot : objRightSlot, txtSlot = imgLeft ? objRightSlot : objLeftSlot;
        imgSlot.appendChild(host);
        txtSlot.appendChild(buildTextPanel(page));
        imgSlot.classList.add('is-image');
        txtSlot.classList.add('is-text');
        overlayEl.classList.add('img-left', 'img-right');
        fitImageSlot(imgSlot, imgLeft ? leftPanelEl : rightPanelEl, aspectOf(host), page);
      }
      // its <style>s off while it waits (buildAnim's name-only rules would
      // also hit the shown picture's parts), back on at the swap
      host.querySelectorAll('style').forEach(s => {
        if (s.hasAttribute('media')) return;
        s.setAttribute('media', 'not all');
        s.setAttribute('data-parked', '');
      });
      buffer = { i, page, key: prerenderKey(), host, obj,
        fitted, slots: [objLeftSlot, objRightSlot] };
    } catch (e) { buffer = null; }
    ({ overlayEl, objLeftSlot, objRightSlot, fitted } = keep);
  }
  function swapToBuffer(i) {
    const b = buffer;
    if (!b || b.i !== i || b.page !== PAGES[i] || b.key !== prerenderKey() || !backOverlay) return false;
    clearTimeout(bufferTimer); bufferTimer = 0;
    buffer = null;
    const old = overlayEl;
    // the swap: opacity only (both layers stay where they are)
    backOverlay.classList.remove('is-back');
    backOverlay.removeAttribute('aria-hidden');
    old.classList.add('is-back');
    old.setAttribute('aria-hidden', 'true');
    old.classList.remove('dissolve', 'pop', 'pop-run');
    overlayEl = backOverlay; backOverlay = old;
    objLeftSlot = overlayEl.querySelector('.obj-slot.left');
    objRightSlot = overlayEl.querySelector('.obj-slot.right');
    fitted = b.fitted;
    activeObjects.length = 0;
    activeObjects.push(b.obj);
    lastFromPre = true;   // popIn: no grow-in, it is already drawn
    b.host.querySelectorAll('style[data-parked]').forEach(s => {
      s.removeAttribute('media');
      s.removeAttribute('data-parked');
    });
    b.host.dispatchEvent(new CustomEvent('obj-shown', { bubbles: true }));
    // the old page goes once the flip is over (out of sight), then the page
    // after this one is built into the freed layer
    bufferTimer = setTimeout(() => { bufferTimer = 0; dropBuffer(); scheduleBuffer(i + 1); }, Math.max(FLIP_MS + 200, 700));
    return true;
  }
  function scheduleBuffer(i) {
    if (!backOverlay || window.BOOK_PRERENDER === false) return;
    if (typeof window.BOOK_NEXT_INDEX === 'function') {
      try { i = window.BOOK_NEXT_INDEX(i - 1); } catch (e) { return; }
      if (typeof i !== 'number' || i < 0) return;
    }
    if (i >= PAGES.length) return;
    clearTimeout(bufferTimer);
    bufferTimer = setTimeout(() => {
      bufferTimer = 0;
      const run = () => buildBuffer(i);
      if (window.requestIdleCallback) requestIdleCallback(run, { timeout: 1500 }); else run();
    }, FLIP_MS * 0.5 + 400);
  }

  function schedulePrerender(i, slot) {
    // two-layer books build the next page in the back layer instead
    if (backOverlay) { dropPrerender(); scheduleBuffer(i); return; }
    dropPrerender();
    if (window.BOOK_PRERENDER === false) return;
    if (typeof window.BOOK_NEXT_INDEX === 'function') {
      try { i = window.BOOK_NEXT_INDEX(i - 1); } catch (e) { return; }
      if (typeof i !== 'number' || i < 0) return;
    }
    if (i >= PAGES.length) return;
    const page = PAGES[i];
    if (!page || page.textOnly || typeof page.build !== 'function') return;
    if (prevPre && prevPre.page === page) return;   // already parked (the page just left)
    // wait for the current flip + pop to settle, then build only when the
    // main thread is idle so it never competes with a tap, a turn or leaving
    // the book
    prerenderTimer = setTimeout(() => {
      prerenderTimer = null;
      const run = () => { prerenderIdle = null; buildPrerender(page, slot, i); };
      prerenderIdle = window.requestIdleCallback
        ? { id: requestIdleCallback(run, { timeout: 1500 }), idle: true }
        : { id: setTimeout(run, 0), idle: false };
    }, FLIP_MS * 0.5 + 400);
  }

  // the hidden box parked pictures live in (made on first use)
  function prerenderHome() {
    if (!prerenderBox) {
      prerenderBox = document.createElement('div');
      prerenderBox.className = 'obj-prerender';
      prerenderBox.setAttribute('aria-hidden', 'true');
      prerenderBox.style.cssText =
        'position:fixed;left:0;top:0;width:0;height:0;z-index:0;' +
        'opacity:.01;pointer-events:none;';
      document.body.appendChild(prerenderBox);
    }
    return prerenderBox;
  }

  function buildPrerender(page, slot, i) {
    {
      if (leaving) return;
      const r = slot.getBoundingClientRect();
      if (!r.width || !r.height) return;
      prerenderHome();
      const host = document.createElement('div');
      host.className = 'obj-host';
      host.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;` +
        `width:${r.width}px;height:${r.height}px;`;
      let obj;
      try { obj = mountObject(host, page.build()); } catch (e) { return; }
      host.querySelectorAll('style').forEach(s => {
        if (s.hasAttribute('media')) return;
        s.setAttribute('media', 'not all');
        s.setAttribute('data-parked', '');
      });
      prerenderBox.appendChild(host);
      host.__obj = obj;
      prerender = { page, host, obj, key: prerenderKey() };
      // Drawn at the size and place it will have on the page (same fit as
      // renderSpread), so the turn just moves an already-drawn picture in:
      // drawn at the old slot's size it had to be drawn again after the move.
      const svg = host.querySelector('.layer svg');
      const ar = aspectOf(host);
      const b = isPopup(page) ? spreadBox(svg, ar)
        : imageBox(imageOnLeft(i) ? leftPanelEl : rightPanelEl, ar, host, page);
      if (b && b.width > 0 && b.height > 0) {
        Object.assign(host.style, {
          left: `${b.o.left + b.left}px`, top: `${b.o.top + b.top}px`,
          width: `${b.width}px`, height: `${b.height}px`
        });
      }
      // It stays painted (the box is opacity .01, nothing to see): hiding it
      // let the browser drop the drawn picture, so it was drawn again at the
      // turn. Costs the memory of one page's picture while it waits.
    }
  }

  // --- the three-step content swap --------------------------------------
  function popIn() {
    // the earlier turn's clean-up timer must not cut THIS pop short: it
    // removed pop-run part-way, so the picture jumped and seemed to animate twice
    clearTimeout(popTimer);
    // a picture that was prerendered is already drawn at its place: it just
    // appears (no grow-in), so the turn shows the ready page at once
    const instant = lastFromPre;
    [spreadEl, overlayEl].forEach(el => {
      el.classList.remove('dissolve', 'pop', 'pop-run');
      if (instant) return;
      el.classList.add('pop');
      void el.offsetWidth;            // retrigger the CSS pop animation
      el.classList.add('pop-run');
    });
    if (instant) return;
    popTimer = setTimeout(() => {
      spreadEl.classList.remove('pop', 'pop-run');
      overlayEl.classList.remove('pop', 'pop-run');
    }, 380);
  }
  let popTimer = 0;

  function dissolveOut() {
    spreadEl.classList.add('dissolve');
    overlayEl.classList.add('dissolve');
  }

  // --- navigation --------------------------------------------------------
  // Clamp at BOTH ends: can't go back past the first page or forward past the
  // last. The jump-to-first / jump-to-last buttons cover getting to the ends.
  // (a book with `window.BOOK_LOOP = true` wraps round instead: see go())
  const looped = () => window.BOOK_LOOP === true && PAGES.length > 1;
  function canGo(dir) {
    if (looped()) return true;
    if (dir > 0) return index < PAGES.length - 1;
    return index > 0;
  }

  // Pending timers for the in-flight flip, so a new input can cut it short and
  // start the next flip immediately (no waiting for the animation to finish).
  let flipTimers = [];
  function clearFlipTimers() {
    flipTimers.forEach(clearTimeout);
    flipTimers = [];
  }

  // Commit to a target page with the dissolve -> flip -> pop sequence. Factored
  // out so go() and goTo() share one path. Does NOT gate on `busy`: callers
  // decide whether to interrupt a running flip.
  function runFlipTo(target, dir) {
    if (SCENE) { sceneTurnTo(target); return; }
    // two-layer books: no leaf flip at all. The new page (ready in the back
    // layer) fades in over the old one, which fades out (book.css transition
    // on the two overlays). Not ready yet: it is built and shown at once.
    if (backOverlay) {
      clearFlipTimers();
      index = target;
      updateStatus();
      // every turn cross-fades the same way: a page that wasn't prepared yet
      // (a turn back, a jump, a quick second tap) is built into the back
      // layer right now, at its final size, and then faded in like the rest
      if (!(buffer && buffer.i === index)) buildBuffer(index);
      renderSpread(index, { animate: false });
      // no grow-in here either (a page not prepared, e.g. a turn back): the
      // pop scaled the picture while the book's own code measured it, so the
      // slider and the texts were placed from a shrunken box
      busy = false;
      return;
    }
    clearFlipTimers();
    busy = true;

    // opt-in (window.BOOK_TURN = 'fade', e.g. daynight): no leaf flip. The
    // shown page dissolves, then the new one pops in (always the grow-in,
    // also for a prerendered picture).
    if (window.BOOK_TURN === 'fade') {
      index = target;
      dissolveOut();
      updateStatus();
      flipTimers.push(setTimeout(() => {
        renderSpread(index, { animate: false });
        lastFromPre = false;
        popIn();
        busy = false;
      }, DISSOLVE_MS));
      return;
    }

    // Commit the logical page IMMEDIATELY. The visible content swap is still
    // deferred to the flip mid-point for the animation, but `index` must
    // advance now so a rapid follow-up click computes its target from the
    // already-advanced page (current + N clicks), not from a stale index.
    index = target;

    // old content dissolves fast as the leaf lifts
    dissolveOut();

    // flip the leaf over the centre fold (direction-aware). Restart cleanly so
    // a mid-flip interruption doesn't leave the leaf frozen half-turned.
    leafEl.className = 'leaf';
    void leafEl.offsetWidth;
    leafEl.className = 'leaf flipping ' + (dir > 0 ? 'forward' : 'backward');
    updateStatus();

    // Swap the displayed content at the flip mid-point AND immediately start
    // its pop, so the new content appears while the leaf lays down. One
    // continuous appearance — no blink, no empty gap.
    flipTimers.push(setTimeout(() => {
      renderSpread(index, { animate: false });
      popIn();
    }, Math.max(DISSOLVE_MS, FLIP_MS * 0.45)));

    flipTimers.push(setTimeout(() => {
      leafEl.className = 'leaf';
      busy = false;
    }, DISSOLVE_MS + FLIP_MS));
  }

  function go(dir) {
    // Don't wait for the animation: if a flip is in progress, cut it short and
    // start the next step from the (already-advanced) current index. Clicks
    // never get dropped, and `index` already reflects earlier clicks, so N
    // rapid clicks advance N pages (current + N), not just one.
    if (busy) finishFlipNow();
    if (!canGo(dir)) { nudgeEnd(dir); return; }
    runFlipTo(looped() ? (index + dir + PAGES.length) % PAGES.length : index + dir, dir);
  }

  const next = () => go(+1);
  const prev = () => go(-1);

  // Jump straight to a target page (used by the first/last buttons).
  function goTo(target) {
    if (busy) finishFlipNow();
    target = Math.max(0, Math.min(PAGES.length - 1, target));
    if (target === index) { nudgeEnd(target > index ? 1 : -1); return; }
    runFlipTo(target, target > index ? 1 : -1);
  }

  // Snap the in-flight flip to its finished state right now, so a fresh input
  // can start a new flip immediately instead of being ignored. Lands the
  // current content, clears the leaf, and drops the input lock.
  function finishFlipNow() {
    clearFlipTimers();
    renderSpread(index, { animate: false });
    spreadEl.classList.remove('dissolve', 'pop', 'pop-run');
    overlayEl.classList.remove('dissolve', 'pop', 'pop-run');
    leafEl.className = 'leaf';
    updateStatus();
    busy = false;
  }

  function nudgeEnd(dir) {
    // small visual bump when clamped at an end
    bookEl.classList.remove('bump-l', 'bump-r');
    void bookEl.offsetWidth;
    bookEl.classList.add(dir > 0 ? 'bump-r' : 'bump-l');
    setTimeout(() => bookEl.classList.remove('bump-l', 'bump-r'), 260);
  }

  // ---- phone status bar colour (meta theme-color) ----
  // Each book's index.html sets one fixed colour, which often didn't match
  // its backdrop (or a backdrop that changes per page). The top edge of the
  // shown backdrop is sampled instead: its SVG is drawn small into a canvas
  // and the top-centre pixel read. WebGL books report their own (webgl-stage).
  window.setThemeColor = (r, g, b) => {
    let m = document.querySelector('meta[name="theme-color"]');
    if (!m) { m = document.createElement('meta'); m.name = 'theme-color'; document.head.appendChild(m); }
    m.content = '#' + [r, g, b].map(v => (v | 0).toString(16).padStart(2, '0')).join('');
  };
  let themeT = 0;
  function syncThemeColor() {
    clearTimeout(themeT);
    themeT = setTimeout(() => {
      if (document.querySelector('.popup3d-wrap')) return;          // a WebGL scene is on top
      const bgs = Array.from(document.querySelectorAll('.winter-bg')).filter(b => getComputedStyle(b).display !== 'none' && +getComputedStyle(b).opacity > 0.5);
      const svg = bgs.length && bgs[bgs.length - 1].querySelector('svg');
      if (!svg) {
        const c = getComputedStyle(document.body).backgroundColor.match(/\d+/g);
        if (c && (c[3] == null || +c[3] > 0)) window.setThemeColor(+c[0], +c[1], +c[2]);
        return;
      }
      const W = 32, H = Math.max(8, Math.round(W * innerHeight / Math.max(1, innerWidth)));
      const copy = svg.cloneNode(true);
      copy.setAttribute('width', W); copy.setAttribute('height', H);
      if (!copy.getAttribute('xmlns')) copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      const img = new Image();
      img.onload = () => {
        try {
          const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
          const cx = cv.getContext('2d'); cx.drawImage(img, 0, 0, W, H);
          const d = cx.getImageData(W >> 1, 0, 1, 1).data;
          if (d[3] > 200) window.setThemeColor(d[0], d[1], d[2]);
        } catch (e) { /* no colour */ }
      };
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
    }, 450);
  }

  function updateStatus() {
    syncThemeColor();
    statusEl.textContent = `${index + 1} / ${PAGES.length}`;
    // at the first page: first + prev disabled; at the last: next + last disabled
    const atFirst = index === 0 && !looped(), atLast = index === PAGES.length - 1 && !looped();
    if (navFirstBtn) navFirstBtn.classList.toggle('is-disabled', atFirst);
    if (navPrevBtn) navPrevBtn.classList.toggle('is-disabled', atFirst);
    if (navNextBtn) navNextBtn.classList.toggle('is-disabled', atLast);
    if (navLastBtn) navLastBtn.classList.toggle('is-disabled', atLast);
    // bent page corners: hide the one that has nowhere to turn to
    bookEl.classList.toggle('at-first', atFirst);
    bookEl.classList.toggle('at-last', atLast);
  }

  // --- pull to refresh (touch) -------------------------------------------
  // The book page can't scroll (book.css: touch-action/overscroll none, so
  // swipes turn pages), which also kills the browser's own pull-to-refresh.
  // This brings it back: drag one finger DOWN from the top part of the screen
  // past the threshold and let go to reload. Mostly-vertical drags only, so
  // horizontal page-turn swipes are unaffected; off while a zoom is open.
  function wirePullToRefresh() {
    const START_MAX_Y = 0.4;   // must start in the top 40% of the screen
    const PULL_PX = 80;        // indicator travel needed to reload
    let start = null, ind = null, ready = false;
    const zoomOpen = () => !!document.querySelector('.solar-zoom, .fullview');

    function indicator() {
      if (!ind) {
        ind = document.createElement('div');
        ind.className = 'pull-refresh';
        ind.setAttribute('aria-hidden', 'true');
        ind.innerHTML = '<svg viewBox="0 0 24 24"><path d="M20 12a8 8 0 1 1-2.34-5.66" ' +
          'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/>' +
          '<path d="M20 4v5h-5" fill="none" stroke="currentColor" stroke-width="2.4" ' +
          'stroke-linecap="round" stroke-linejoin="round"/></svg>';
        document.body.appendChild(ind);
      }
      return ind;
    }
    function reset() {
      start = null; ready = false;
      if (ind) { ind.style.transform = ''; ind.style.opacity = ''; ind.classList.remove('is-ready'); }
    }

    window.addEventListener('pointerdown', e => {
      if (start) { reset(); return; }            // a second finger: a pinch, not a pull
      if (e.pointerType !== 'touch' || zoomOpen() ||
          e.clientY > window.innerHeight * START_MAX_Y) return;
      start = { x: e.clientX, y: e.clientY, id: e.pointerId };
    }, true);
    window.addEventListener('pointermove', e => {
      if (!start || e.pointerId !== start.id) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (dy <= 0 || Math.abs(dx) > dy) { if (ind) ind.style.opacity = ''; ready = false; return; }
      const pull = Math.min(dy * 0.5, PULL_PX * 1.25);
      ready = pull >= PULL_PX;
      const el = indicator();
      el.style.opacity = String(Math.min(1, pull / 30));
      el.style.transform = `translate(-50%, ${pull}px) rotate(${pull * 3}deg)`;
      el.classList.toggle('is-ready', ready);
    }, true);
    window.addEventListener('pointerup', e => {
      if (!start || e.pointerId !== start.id) return;
      if (ready) {
        indicator().classList.add('is-loading');
        // tell sw.js this reload should check the network (page moves don't)
        const c = navigator.serviceWorker && navigator.serviceWorker.controller;
        if (!c || !window.MessageChannel) { location.reload(); return; }
        const ch = new MessageChannel();
        let gone = false;
        const go = () => { if (!gone) { gone = true; location.reload(); } };
        ch.port1.onmessage = go;
        c.postMessage({ type: 'refresh' }, [ch.port2]);
        setTimeout(go, 400);
        return;
      }
      reset();
    }, true);
    window.addEventListener('pointercancel', reset, true);
  }

  // --- input wiring: keys + unified pointer (mouse/touch/pen) -----------
  function wireInput(root) {
    // Keyboard — be generous with remote/presenter aliases.
    const NEXT_KEYS = new Set([
      'ArrowRight', 'ArrowDown', 'PageDown'
    ]);
    const PREV_KEYS = new Set([
      'ArrowLeft', 'ArrowUp', 'Backspace', 'PageUp'
    ]);
    window.addEventListener('keydown', e => {
      // Esc: back to the library (an open full-view zoom eats Esc first, in
      // fullview.js's capture handler, so Esc there just closes the zoom)
      if (e.key === 'Escape' || e.key === 'Esc') {
        const lib = document.querySelector('.library-btn');
        if (lib && lib.href) { e.preventDefault(); location.href = lib.href; }
        return;
      }
      // Space / Enter play the picture's animation (like a tap on it). A
      // focused button (nav, music, library) keeps its own Space/Enter.
      if (e.key === ' ' || e.key === 'Spacebar' || e.key === 'Enter') {
        const t = e.target;
        if (t && t.closest && t.closest('button, a, input, textarea, select')) return;
        e.preventDefault();
        if (e.repeat) return;
        // Same as a tap: a picture with its own tap action (full view, solar
        // zoom) handles a cancelable 'picture-activate' event; otherwise the
        // object's animation plays.
        overlayEl && overlayEl.querySelectorAll('.obj-slot .obj-host').forEach(h => {
          const ev = new CustomEvent('picture-activate', { bubbles: true, cancelable: true });
          if (!h.dispatchEvent(ev)) return;
          if (h.__obj && typeof h.__obj.play === 'function') h.__obj.play();
        });
        return;
      }
      if (NEXT_KEYS.has(e.key)) { e.preventDefault(); next(); }
      else if (PREV_KEYS.has(e.key)) { e.preventDefault(); prev(); }
    });

    // Unified Pointer Events over the WHOLE SCREEN (not just the book stage):
    //   - tap / click LEFT half of the viewport  -> previous page
    //   - tap / click RIGHT half of the viewport -> next page
    //     (the divide is the viewport centre line, which runs down the book's
    //      spine since the book is centred)
    //   - swipe right-to-left (dx < 0) -> next; left-to-right (dx > 0) -> back
    //     (same on mouse, touch, and pen; by distance+direction, not speed)
    // Presses that start on an interactive control (nav bar, music, library
    // button) are ignored here so those buttons keep working.
    let down = null;                 // press start, or null
    const SWIPE_PX = 60;             // horizontal distance threshold
    const TAP_PX = 10;               // movement under this = tap/click

    function onControl(target) {
      return !!(target && target.closest &&
        target.closest('.page-nav, .music-btn, .library-btn'));
    }

    // The pop-up pseudo-3D image under the pointer, or null. A tap here PLAYS
    // the object's own animation rather than turning the page.
    function objHostAt(target) {
      return target && target.closest ? target.closest('.obj-host') : null;
    }

    window.addEventListener('pointerdown', e => {
      if (onControl(e.target)) { down = null; return; }  // let controls handle it
      down = {
        x: e.clientX, y: e.clientY, id: e.pointerId, moved: false,
        objHost: objHostAt(e.target)   // press started on the image?
      };
      pointer.active = false;        // a press suppresses hover-tilt
      clearTimeout(hoverTimer);
    });

    window.addEventListener('pointermove', e => {
      if (down) {
        // dragging: track but do not tilt
        if (Math.abs(e.clientX - down.x) > TAP_PX ||
            Math.abs(e.clientY - down.y) > TAP_PX) down.moved = true;
        return;
      }
      // hover with no button/finger down -> tilt only, WHILE MOVING. Tilt is
      // still measured against the STAGE box so the object leans toward the
      // real pointer position over the book.
      const r = root.getBoundingClientRect();
      pointer.x = ((e.clientX - r.left) / r.width) * 2 - 1;
      pointer.y = ((e.clientY - r.top) / r.height) * 2 - 1;
      pointer.active = true;
      // if the pointer stops, hand control back to the autonomous idle motion.
      clearTimeout(hoverTimer);
      hoverTimer = setTimeout(() => { pointer.active = false; }, HOVER_IDLE_MS);
    });

    const endPointer = e => {
      if (!down) return;
      const dx = e.clientX - down.x;
      const dy = e.clientY - down.y;
      const horizontal = Math.abs(dx) > Math.abs(dy);

      if (horizontal && Math.abs(dx) >= SWIPE_PX) {
        // swipe: distance+direction only, NOT speed. slow drag == flick.
        // A swipe still turns the page even if it started on the image.
        if (dx < 0) next();          // right-to-left -> next
        else prev();                 // left-to-right -> back
      } else if (!down.moved) {
        // tap / click that STAYED on the pop-up image: play that object's own
        // animation and do NOT turn the page. (Confirm the pointer both began
        // and ended on the same image host.)
        const upHost = objHostAt(e.target);
        if (down.objHost && upHost === down.objHost && upHost.__obj &&
            typeof upHost.__obj.play === 'function') {
          upHost.__obj.play();
          down = null;
          return;
        }
        // a bent page corner: turn in that corner's direction
        const curl = e.target && e.target.closest && e.target.closest('.page-curl');
        if (curl) {
          if (curl.dataset.dir === '1') next(); else prev();
          down = null;
          return;
        }
        // otherwise: which half of the SCREEN was hit? left -> back,
        // right -> forward. The divide is the viewport centre (the spine).
        if (e.clientX < window.innerWidth / 2) prev();
        else next();
      }
      down = null;
    };
    window.addEventListener('pointerup', endPointer);
    window.addEventListener('pointercancel', () => { down = null; });
    // if the pointer leaves the window entirely, stop the hover tilt
    window.addEventListener('pointerout', e => {
      if (!e.relatedTarget && !down) {
        pointer.active = false;
        clearTimeout(hoverTimer);
      }
    });
  }

  // --- idle auto-sway + pointer tilt applied to every object ------------
  // With no pointer movement the deer keeps a life-of-its-own motion: a gentle
  // left-right sway (rotateY) plus a forward-back bob (rotateX), on two slightly
  // different periods so it traces a soft, organic figure-8 instead of a flat
  // loop. Hovering takes over; when the pointer leaves we EASE back to the idle
  // motion instead of snapping.
  function startIdle() {
    const AMP_X = 0.62;         // left-right reach (-1..1 units)
    const AMP_Y = 0.46;         // forward-back reach
    const SPEED_X = 0.00110;    // rad/ms for the left-right sway
    const SPEED_Y = 0.00150;    // rad/ms for the forward-back bob (faster)
    // Easing is expressed as a per-second smoothing factor (how much of the
    // remaining gap is closed in one second) and converted to the real frame
    // dt below. This makes the motion identical at 30, 60 or 120Hz instead of
    // snapping faster on high-refresh displays. ~0.9998/s ≈ the old 0.06/frame.
    const EASE_PER_SEC = 0.9998;
    let last = performance.now();
    let curX = 0, curY = 0;     // currently-applied tilt (for smooth easing)

    // Respect the OS "reduce motion" setting: hold the deer still, let only the
    // pointer move it. The idle sway and bob are suppressed.
    const reduceMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function frame(now) {
      // clamp dt so a backgrounded tab that resumes doesn't lurch
      const dt = Math.min(50, now - last); last = now; idleT += dt;

      // autonomous motion (disabled when the user prefers reduced motion)
      const sx = reduceMotion ? 0 : Math.sin(idleT * SPEED_X) * AMP_X;
      const sy = reduceMotion ? 0 : Math.sin(idleT * SPEED_Y + Math.PI / 3) * AMP_Y;

      // target: follow the pointer while hovering, else the idle motion
      const tgX = pointer.active ? pointer.x : sx;
      const tgY = pointer.active ? pointer.y : sy;

      // frame-rate independent ease: close the same fraction of the gap per
      // unit time regardless of how long this frame actually took.
      const k = 1 - Math.pow(1 - EASE_PER_SEC, dt / 1000);
      curX += (tgX - curX) * k;
      curY += (tgY - curY) * k;

      activeObjects.forEach(o => o.apply(curX, curY));
      idleRAF = requestAnimationFrame(frame);
    }
    idleRAF = requestAnimationFrame(frame);
  }

  // --- utils -------------------------------------------------------------
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
  }

  // --- boot --------------------------------------------------------------
  window.StorybookPOC = { init };
})();
