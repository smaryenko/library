// Generalised pseudo-3D object renderer.
//
// Takes ANY layered SVG string whose visual parts are tagged with `data-part`,
// splits each part onto its own DOM layer, assigns a Z depth per part, and
// tilts the whole stack toward the pointer while shifting each layer by its
// depth (parallax). Generalised from the reindeer-only mountReindeer so the
// book, tree, sleigh, etc. can all pop out of the page the same way.
//
// Differences from the original pseudo3d.js:
//  - accepts a pre-built SVG string (not a cfg), so any builder can feed it;
//  - does NOT attach its own pointer listeners — the storybook drives tilt
//    centrally (one pointer source for the whole spread) and adds an idle sway;
//  - exposes apply(px,py) plus the scene element so the caller can compose.

const OBJ_DEPTH = {
  // reindeer parts (same intent as the original DEPTH map)
  shadow: -60, 'back-legs': -18, body: 0, belly: 6,
  'front-legs': 14, accessory: 20, head: 30, ears: 26,
  antlers: 44, face: 38, nose: 46, hat: 50,

  // tree parts: trunk sits back, foliage mid, decorations pop forward
  trunk: -20, 'tree-back': -30, tree: 0, garland: 24,
  baubles: 34, lights: 40, star: 52,

  // santa-in-a-sleigh: runners furthest back, Santa + hat closest
  runners: -50, 'sleigh-back': -30, gifts: 10, sleigh: 0,
  'santa-body': 20, 'santa-arm': 30, 'santa-head': 38,
  'santa-face': 44, 'santa-hat': 50,

  // elf: legs back, tunic mid, held gift + head + hat forward
  legs: -14, 'side-gift': -24, tunic: 8, arms: 18,
  'held-gift': 28, hair: 42,
  // elf reuses shared keys: head 30, ears 26, face 38, hat 50

  // fireplace: surround + firebox deep, fire mid, mantel dressing forward
  surround: -50, firebox: -40, logs: -10, fire: 0,
  glow: 6, mantel: 20, stockings: 34,
  // fireplace reuses shared keys: shadow -60, garland 24, gifts 10

  // race — toy car parts: shadow back (reuses shared `shadow`), wheels and
  // undercarriage low, body mid, cabin/windows/number forward, spoiler highest.
  undercarriage: -20, 'wheel-back': -12, 'car-body': 0, 'side-stripe': 8,
  cabin: 16, window: 20, headlight: 24, number: 26, spoiler: 40,

  // race — track props: base/ground back, road mid, kerbs + car forward,
  // signage/finish banner highest.
  'prop-base': -40, road: -10, ramp: 0, loop: 0, tiles: -6,
  kerb: 14, 'finish-line': 16, car: 24, bunting: 46, podium: 6, trophy: 30,

  // reef — "A Day on the Reef". Every spread is one flat scene SVG; each
  // movable layer is a flat, role-named group (books/reef/assets/js/props.js).
  // Back → front. These keys are reef-only (no xmas/race part uses them).
  sand: -46, 'shell-shadow': -44, 'crab-shadow': -44, 'turtle-shadow': -44,
  swirl: -40, 'coral-back': -34, 'kelp-back': -34, rock: -28,
  anemone: -12, 'coral-mid': -8, 'turtle-far': -6, 'anemone-tips': -4,
  'seahorse-fin': 2, 'crab-shell': 2, shell: 4, 'octo-arms': 6, turtle: 6,
  'fish-back': 8, eel: 8, 'eel-eye': 9, seahorse: 10, puffer: 12, octo: 12,
  'puffer-ball': 14, crab: 14, fish: 16, school: 18, 'coral-front': 20,
  'turtle-flipper': 20, 'kelp-left': 22, 'kelp-right': 22, 'crab-claw': 22,
  'fish-front': 24, 'rock-front': 26,
  'jelly-a': -10, 'jelly-b': 6, 'jelly-c': 18,
  // reef effect layers (hidden at rest, like every fx-*)
  'fx-sand': -20, 'fx-ripple': 10, 'fx-trail': 28, 'fx-bubbles': 30,

  // dino — "Dinosaurs" (books/dino/assets/js/dino.js). Three-quarter view:
  // tail + far leg recede behind the body, near leg / neck / head come toward
  // the viewer, the scale child stands closest. Dino-only keys.
  'dino-ground': -50, 'dino-tail': -30, 'dino-leg-far': -18, 'dino-arm-far': -4,
  'dino-body': 0, 'dino-neck': 14, 'dino-leg-near': 18, 'dino-arm-near': 22,
  'dino-jaw': 29, 'fx-mouth': 30, 'dino-head': 32, human: 40, 'fx-breath': 44,
  // more dino-book parts (other species, scenery, effects, closing pages)
  'dino-water': -46, 'dino-neck-back': -2, 'dino-leg-under': -1, 'dino-tree': -36, 'dino-tail-tip': -32,
  'dino-wing-far': -14, 'dino-flipper-far': -12, 'dino-plates-far': -8,
  'dino-plates': 6, 'dino-flipper-hind': 16, 'dino-leg-front': 20,
  'dino-flipper-near': 20, 'dino-frill': 24, 'dino-wing-near': 28,
  'fx-dust': 21, 'fx-ring': 34, 'fx-leaves': 36, 'fx-feathers': 34,
  'fx-star': 50, 'fx-flash': 38, 'fx-cloud': 14,
  'ladder-c': -24, 'ladder-b': -4, 'ladder-a': 16,
  'space-stars': -50, earth: 0, 'earth-clouds': 6, asteroid: 30,
  'sv-ground': -46, 'sv-rock': -26, 'sv-bird': -10, 'sv-bird-wing': -6,
  'sv-turtle-limbs': 4, 'sv-turtle-shell': 10, 'sv-croc': 16, 'sv-croc-head': 20,

  // click-animation EFFECT parts (hidden at rest, revealed only while playing).
  // Any `data-part` whose name starts with `fx-` is an effect spawned by the
  // object's own animation (a ground crack, exhaust clouds, a sparkle burst) —
  // not part of the resting picture. Placed on sensible planes: ground effects
  // sit back near the shadow, mid puffs float around the body, sparkles pop
  // closest. Builders may also use these generic keys directly.
  'fx-ground': -55, 'fx-back': -24, 'fx-mid': 12, 'fx-front': 36,
  'fx-spark': 56,
  // a ground crack sits on the floor plane (just above the shadow)
  'fx-crack': -52,
  // car exhaust clouds sit just behind the body (over the shadow, under the car)
  'fx-smoke1': -16, 'fx-smoke2': -18, 'fx-smoke3': -20,

  // seasons — "A Fox's Year" (books/seasons/assets/js/{fox,nature,scenes}.js).
  // Blurred landscape plate furthest back, the fox in the middle, crisp
  // foreground grass / snow in front. Seasons-only keys.
  'sn-plate': -54, 'sn-mid': -22, 'fox-shadow': -12, 'fox-tail': -10, 'fox-leg-far': -6,
  'fox-body': 0, 'fox-leg-near': 6, 'fox-leg-front': 8, 'fox-head': 14,
  'fx-yawn': 15, 'fx-eyeshine': 16, 'fox-tail-front': 18,
  'kit-b': 10, 'kit-a': 14, 'kit-c': 22, 'sn-prop': 4, apple: 16,
  mouse: 20, butterfly: 26, squirrel: -14, hedgehog: 12, robin: -12,
  'sn-fireflies': 28, 'sn-front': 32, 'sn-snowfall': 44,
  bee: 28, dragonfly: 30, geese: -40, 'sn-water': 10, 'fx-sneeze': 18,
  'fx-splash': 26, 'fx-snowburst': 34,
  'fx-grass': 30, 'fx-fall-leaves': 24, 'fx-dirt': 20, 'fx-snow': 26, 'fx-zz': 36,

  // trains — "Trains Through Time" (books/trains/assets/js/photocut.js).
  // A full photo plate furthest back, the train cut out of it in front, the
  // nearest end (nose / big wheel / horse) closest. Trains-only keys.
  'tr-photo': -36, 'tr-body': 12, 'tr-front': 26, 'tr-top': 32, 'tr-near': 30,
  'fx-tr-back': 6, 'fx-tr': 44, 'fx-tr-2': 42,
  'tr-clock-face': 0, 'tr-clock-hands': 16, 'tr-loop': -12, 'tr-toy': 20,
  'tr-clock-hour': 10, 'tr-clock-min': 14, 'tr-clock-sec': 18, 'tr-clock-glass': 24,
  'tr-hand-hour': 34, 'tr-hand-min': 36, 'tr-hand-sec': 38,
  'tr-table': -30, 'tr-scenery': 14,
  // daynight — "Bunny Day, Owl Night" (books/daynight/assets/js/scene.js).
  // Pop-up cut-outs; each day piece (dn-d-*) has a night twin (dn-n-*) at the
  // SAME depth, so the slider's seam stays put on both halves as it tilts.
  // dn-k-* = the dusk finale (no slider).
  // (day pieces are clipped to the right of the seam and night ones to the
  // left, so twins never overlap.)
  // Spread wide (the scene spans the whole book) so the parallax reads.
  'dn-d-sky': -90, 'dn-n-sky': -90, 'dn-k-sky': -90,
  'dn-d-hill': -60, 'dn-n-hill': -60, 'dn-k-hill': -60,
  'dn-d-treeb': -32, 'dn-n-treeb': -32, 'dn-k-treeb': -32,
  'dn-d-tree': -16, 'dn-n-tree': -16, 'dn-k-tree': -16, 'dn-n-owl': -6, 'dn-k-deco': -10,
  'dn-d-decor': 8, 'dn-n-decor': 8, 'dn-k-decor': 8, 'dn-d-prop': 12, 'dn-n-prop': 12, 'dn-d-cast': 26, 'dn-n-cast': 26, 'dn-k-cast': 26,
  'dn-d-fx': 34, 'dn-n-fx': 34, 'dn-k-fx': 34,
  'dn-d-bunny': 40, 'dn-k-pair': 40, 'dn-d-front': 70, 'dn-n-front': 70, 'dn-k-front': 70,
  // preview — embroidery hoop (books/preview/assets/js/embroidery.js).
  // Page shadow under the hoop, the linen, the stitched elements a little
  // above it (figures highest), the wooden ring and clamp on top.
  'em-shadow': -36, 'em-cloth': -14, 'em-moon': -6, 'em-stars': -4, 'em-orbit': -2,
  'em-earth': 2, 'em-flag': 6, 'em-lander': 10, 'em-csm': 8, 'em-astro': 14,
  'em-ringshadow': 16, 'em-ring': 24, 'em-clamp': 30,
  // upwego — embroidery book (books/upwego/assets/js/stitch.js): generic
  // stitch layers by role, between the linen (-14) and the ring (24)
  'em-sky': -8, 'em-ground': -5, 'em-path': -2, 'em-far': 2,
  'em-detail': 7, 'em-main': 10, 'em-mover': 12, 'em-front': 14,
  // preview — coloured pencil lighthouse (books/preview/assets/js/pencil.js):
  // sky far back, tower and gulls forward
  'pc-sky': -30, 'pc-sun': -28, 'pc-cliff': -20, 'pc-sea': -12, 'pc-boat': -4,
  'pc-rocks': 4, 'pc-beam': 8, 'pc-tower': 12, 'pc-gulls': 22,
  // preview — child's crayon drawing (books/preview/assets/js/crayon.js)
  'cr-sky': -30, 'cr-sun': -26, 'cr-cloud': -22, 'cr-grass': -8, 'cr-tree': -2,
  'cr-smoke': 0, 'cr-house': 2, 'cr-flower': 10, 'cr-dog': 14, 'cr-people': 18,
  // lighthouse — coloured pencil book (books/lighthouse/assets/js/pencil.js):
  // extra roles round the preview's pc-* keys
  'pc-paper': -34, 'pc-far': -22, 'pc-mid': 0, 'pc-fx': 16, 'pc-near': 20,
  // rain — crayon book (books/rain/assets/js/crayon.js): extra roles
  'cr-water': -6, 'cr-rain': 6, 'cr-fx': 22, 'cr-arrow': 24,
  // preview — cut-paper wizard (books/preview/assets/js/papercut.js)
  'pp-sky': -34, 'pp-moon': -30, 'pp-far': -20, 'pp-castle': -14, 'pp-cloud': -6,
  'pp-near': 4, 'pp-trees': 8, 'pp-chars': 14, 'pp-pages': 22,
  // preview — toy shop at night (books/preview/assets/js/toyshop.js)
  'ts-wall': -34, 'ts-back': -24, 'ts-shelf': -6, 'ts-box': 4, 'ts-soldier': 10,
  'ts-doll': 14, 'ts-fx': 18, 'ts-light': 26,
  // preview — Minicharts-style bathtub chart (books/preview/assets/js/minichart.js)
  'mc-paper': -30, 'mc-tub': 0, 'mc-label': 16,
  // preview — technical cutaway engine (books/preview/assets/js/engine.js)
  'en-back': -24, 'en-block': -6, 'en-move': 6, 'en-label': 18,
  // preview — felt board park (books/preview/assets/js/felt.js)
  'fb-board': -34, 'fb-far': -18, 'fb-mid': -4, 'fb-near': 10, 'fb-pieces': 20, 'fb-face': 20,
  // questions — felt board book (books/questions/): reuses the fb-* keys above
  // planet — Minicharts-look environment book (books/planet/assets/js/)
  'pl-paper': -30, 'pl-back': -14, 'pl-main': 0, 'pl-fx': 10, 'pl-label': 16,
  // carworks — engine-cutaway car book (books/carworks/): reuses the en-* keys above
  // generic fallbacks for future builders
  base: -40, mid: 0, fore: 30, top: 50
};

const OBJ_MAX_TILT = 16;   // degrees at the pointer extremes
const OBJ_PARALLAX = 0.12; // px shift per depth unit per pointer unit

// Build a pseudo-3D object inside `host`. Returns { scene, apply, play }.
//
// Click animation: each object ships its OWN animation inside its SVG — the
// builder embeds a scoped `<style>` (keyed to its unique gradient `uid`) with
// `@keyframes` and rules like `svg.is-playing [data-part="front-leg-r"] {...}`.
// Animations are never shared between objects, so they live with the object
// that uses them (no central keyframe registry). Here we only drive the
// trigger: `play()` mirrors an `is-playing` class onto every split layer's
// inner <svg>, which starts that object's embedded keyframes once, then clears
// it on animationend so a later click can re-trigger. The storybook engine
// calls play() when a tap lands on the pop-up image.
// ---- baking (opt-in: window.BOOK_BAKE = true, or a number = resolution) ----
// A live SVG layer is re-drawn by the browser on every first show, page turn
// and layer change, filters included, once per depth layer. A baked layer is
// drawn ONCE into a plain picture and then only moved.
//  - still layers (nothing animates in them) are drawn into a bitmap at
//    BAKE_RES (0.75 = 25% fewer pixels each way) and shown as an <img>;
//  - layers with idle loops become an <img> of the SVG itself (the loops
//    keep running inside it, full resolution);
//  - layers with tap animations (is-playing) or text (web fonts don't reach
//    an SVG image) stay live.
// The live <svg> stays in the layer, hidden (visibility: no paint), so the
// engine still reads its data-fit / data-hit and sets its classes.
const BAKE_RES_DEFAULT = 0.75;
function bakeLayers(scene) {
  const res = typeof window.BOOK_BAKE === 'number' ? window.BOOK_BAKE : BAKE_RES_DEFAULT;
  if (!(res > 0)) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 3);
  scene.querySelectorAll(':scope > .layer').forEach(layer => {
    const svg = layer.querySelector(':scope > svg');
    if (!svg || layer.__baked || !svg.isConnected) return;
    if (svg.querySelector('text, foreignObject, video') || svg.hasAttribute('data-popup3d')) return;
    // pictures from files (photo cut-outs) can't load inside an SVG image
    if (Array.from(svg.querySelectorAll('image')).some(im => !/^data:/.test(im.getAttribute('href') || im.getAttribute('xlink:href') || ''))) return;
    let idle = false, tap = false;
    try {
      const n0 = svg.getAnimations({ subtree: true }).length;
      idle = n0 > 0;
      svg.classList.add('is-playing');
      const n1 = svg.getAnimations({ subtree: true }).length;
      svg.classList.remove('is-playing');
      tap = n1 > n0;                    // something only moves on a tap
    } catch (e) { return; }
    if (tap) return;
    const w = layer.clientWidth, h = layer.clientHeight;
    if (!(w > 0 && h > 0)) return;
    layer.__baked = true;
    const copy = svg.cloneNode(true);
    copy.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    copy.setAttribute('width', w); copy.setAttribute('height', h);
    const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(copy));
    const src = new Image();
    src.decoding = 'async';
    src.src = url;
    const put = imgSrc => {
      if (!svg.isConnected) return;
      const img = new Image();
      img.className = 'obj-baked';
      img.alt = '';
      img.setAttribute('aria-hidden', 'true');
      img.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block;pointer-events:none';
      img.src = imgSrc;
      const show = () => {
        if (!svg.isConnected || !layer.__baked) return;
        layer.insertBefore(img, svg); svg.style.visibility = 'hidden';
        // the page changes its picture later (a puzzle step, a state): the
        // picture is no longer right, so the live SVG comes back for good
        const strip = c => (c || '').replace(/\bis-playing\b/g, '').trim();
        const mine = m => m.type === 'attributes' && m.target === svg &&
          (m.attributeName === 'style' || (m.attributeName === 'class' && strip(m.oldValue) === strip(svg.getAttribute('class'))));
        const mo = new MutationObserver(list => {
          if (list.every(mine)) return;        // our own hiding / the tap class
          mo.disconnect(); unbake();
        });
        mo.observe(svg, { attributes: true, attributeOldValue: true, childList: true, subtree: true, characterData: true });
      };
      const unbake = () => { svg.style.visibility = ''; img.remove(); };
      (img.decode ? img.decode() : Promise.resolve()).then(show, show);
    };
    (src.decode ? src.decode() : new Promise((ok, no) => { src.onload = ok; src.onerror = no; })).then(() => {
      if (idle) { put(url); return; }            // keeps its loops
      const cw = Math.max(1, Math.round(w * dpr * res)), ch = Math.max(1, Math.round(h * dpr * res));
      const cv = document.createElement('canvas'); cv.width = cw; cv.height = ch;
      cv.getContext('2d').drawImage(src, 0, 0, cw, ch);
      cv.toBlob(b => put(b ? URL.createObjectURL(b) : url), 'image/png');
    }, () => { layer.__baked = false; });
  });
}

function mountObject(host, svgString, opts = {}) {
  const maxTilt = opts.maxTilt ?? OBJ_MAX_TILT;
  const parallax = opts.parallax ?? OBJ_PARALLAX;

  let scene = host.querySelector('.scene');
  if (!scene) {
    scene = document.createElement('div');
    scene.className = 'scene';
    host.appendChild(scene);
  }
  scene.innerHTML = '';

  const parser = new DOMParser();
  const parsed = parser.parseFromString(svgString, 'image/svg+xml');
  const partsInOrder = Array.from(parsed.querySelectorAll('[data-part]'))
    .map(n => n.getAttribute('data-part'));

  // Fallback: no data-part tags at all -> treat the whole SVG as one mid layer.
  if (partsInOrder.length === 0) {
    const layer = document.createElement('div');
    layer.className = 'layer';
    layer.dataset.z = 0;
    layer.innerHTML = svgString;
    layer.style.transform = 'translateZ(0px)';
    scene.appendChild(layer);
  } else {
    // Parse once, then deep-clone the parsed root per layer and import it
    // straight into the page (no re-parse / serialize / innerHTML round-trip
    // per part, which was the main cost of a page turn on mobile).
    const root = parsed.documentElement;
    partsInOrder.forEach(part => {
      const layer = document.createElement('div');
      layer.className = 'layer';
      const copy = document.importNode(root, true);
      copy.querySelectorAll('[data-part]').forEach(n => {
        if (n.getAttribute('data-part') !== part) n.remove();
      });
      layer.appendChild(copy);
      const z = OBJ_DEPTH[part] ?? 0;
      layer.dataset.z = z;
      layer.dataset.part = part;
      layer.style.transform = `translateZ(${z}px)`;
      scene.appendChild(layer);
    });
  }

  function apply(px, py) {
    const cx = Math.max(-1, Math.min(1, px));
    const cy = Math.max(-1, Math.min(1, py));
    scene.style.transform =
      `rotateX(${-cy * maxTilt}deg) rotateY(${cx * maxTilt}deg)`;
    scene.querySelectorAll('.layer').forEach(l => {
      const z = +l.dataset.z;
      l.style.transform =
        `translateZ(${z}px) translate(${-cx * z * parallax}px, ${-cy * z * parallax}px)`;
    });
  }

  // Each split layer carries a full copy of the SVG (one part shown, the rest
  // removed) INCLUDING the root <style> the builder embedded. So the object's
  // own keyframes are present in every layer; we just flip the trigger class
  // (`is-playing`) on every inner <svg> at once to start them, and clear it
  // once all tracks have finished (see the start/end counting below).
  const innerSvgs = () => Array.from(scene.querySelectorAll('.layer > svg'));

  // One object can run SEVERAL tracks of different durations at once (e.g. a
  // body move plus a shorter wheel spin). Clearing on the FIRST animationend
  // would cut the longer tracks short, so instead we clear only once EVERY
  // running animation has ended: count starts vs ends and clear at zero. A
  // safety timer also clears in case an animationend is ever missed.
  let running = 0;
  let safety = null;

  function clearPlaying() {
    innerSvgs().forEach(s => s.classList.remove('is-playing'));
    running = 0;
    if (safety) { clearTimeout(safety); safety = null; }
  }

  function play() {
    const svgs = innerSvgs();
    if (!svgs.length) return;
    // Clear first so a mid-run click restarts cleanly, then force reflow and
    // re-add on the next frame so the animation re-fires from 0%.
    clearPlaying();
    void scene.offsetWidth;
    requestAnimationFrame(() => {
      svgs.forEach(s => s.classList.add('is-playing'));
      // hard cap: clear ~2.5s after start even if an end event is lost. Keep
      // this comfortably above the longest keyframe duration used by builders.
      safety = setTimeout(clearPlaying, 2500);
    });
  }

  scene.addEventListener('animationstart', () => { running++; });
  scene.addEventListener('animationend', () => {
    running--;
    if (running <= 0) clearPlaying();
  });

  apply(0, 0);
  // on for every book unless it opts out (BOOK_BAKE = false, e.g. daynight's slider)
  if (window.BOOK_BAKE !== false) requestAnimationFrame(() => bakeLayers(scene));
  return { scene, apply, play };
}

if (typeof module !== 'undefined') module.exports = { mountObject, OBJ_DEPTH };
