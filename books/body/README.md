# My Amazing Body (`books/body`)

Non-fiction for ages 4–7. A boy and a girl take turns; each page is one big
picture of a kid on its own full-stage layer (the `rocketcat` pattern). Drag
the divider (or use the arrow keys on it) to slide from the outside to an
x-ray of the inside; tap a tag to read a short fact; tap a kid for a burst of
its animation.

Pages: 1 Intro (both) · 2 Face, outside | inside the head (girl) · 3 Arms,
legs & skin, no divider (boy) · 4 Skeleton (girl) · 5 Heart & blood (boy) ·
6 Lungs (girl) · 7 Digestion (boy) · 8 Brain & nerves (girl) · 9 Muscles (boy) ·
10 All together (both).

## Files

- `pages.js`: text, tags (anchors in the 1024 px reference coordinates; side
  `out` / `in` / `any`), the figures and animation per page. Prerendered (the next layer is warmed hidden).
- `assets/js/page.js`: mounts the layer when a page's placeholder
  (`<svg data-body="i">`) is shown, hides the CSS book (`body.bd-up`), lays out
  the kids, caption, tags, leader lines and facts; passes swipes / side taps
  on as arrow keys.
- `assets/js/xray.js`: the flat divider (after `books/daynight/assets/js/slider.js`).
  Left of the line = outside, right = inside; snaps 0 / 0.5 / 1; kept across turns.
- `assets/js/anim.js`: per-system overlays (heartbeat, blood dots, breathing,
  food trip, nerve spark, flexing muscles, joint glow, blink / sound / light).
  They run only while the inside shows; reduced motion = static glow.
- `assets/js/art.js`: written by `tools/body-cut.py` (sizes, crops, organ sprites).
- `assets/css/body.css`, `img/*.webp` (max 1400 px tall), `assets/js/backdrop.js` (`mountBody`), `cover.jpg`, `og.png`, `apple-touch-icon.png`, `favicon.svg`.

## Art

Owner-generated pictures (not stock), kept out of the repo in
`.kiro/reference/body/`. Only processed cut-outs ship:

    .kiro/venv/bin/python tools/body-cut.py tools/cut/body.json   # img/*.webp + art.js
    .kiro/venv/bin/python tools/make-covers.py body                # cover / og / icon (no text)

The cut tool keys out the cream background, aligns every x-ray to its base
picture, copies the base mouth / face into the girl's x-rays (her mouth is open
in those), cuts the heart and lungs into their own sprites (painted out of the
x-ray underneath) and adds the white sticker rim and shadow. Bump `IMG_V` in
`page.js` and the `?v=` of `art.js` after re-running it.

Not covered on purpose: reproductive system, immune system, kidneys / bladder, hormones.
