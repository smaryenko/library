# Skill: painted pop-up books (one painting per spread, cut into cards)
When to use: a pop-up book whose art is a set of finished paintings (made by
the user), each turned into standing cards in three.js. Reference:
`books/castle` (8 spreads, `assets/js/popup.js`).
## Cutting a painting (offline, `tools/cut-layers.py`, Pillow + numpy)
- One JSON per painting in `tools/cut/` (`source`, `out`, `layers` back to
  front with `polygon` in image px, optional `sky` colour key, `floor`
  band). Run `python3 tools/cut-layers.py tools/cut/<x>.json`, then bump the
  art file's `?v=`.
- Trace polygons on gridded, enlarged crops (PIL: 20 px grid, 1.2-2x).
- Neutral-background mode (castle): `"background": "day" | "night" |
  "inside"`. Back and floor pages come from ONE shared generated picture
  (`backgroundDir/bg-<kind>.jpg`), so nothing is filled. The WHOLE painting
  becomes cards (user: the background only works if everything is cut out;
  removing figures from the scenery left empty gaps, and a figure inside
  another card's outline showed twice):
  - each figure = its outline grown by `margin` (16 px, never into the
    sky); where grown figures overlap, the front one (later in the list)
    owns the pixels, so a head is never split between two cards;
  - islands in the sky (stars, lanterns, cloud wisps) are never cut out:
    only parts joined to the ground below `sky.below` are kept;
    `"scenerySky": true` keeps a painted sky on the scenery (the night);
  - the floor page is the painting's own ground: `floorCrop` (a
    figure-free patch) mirror-tiled, so the bottom of the book isn't empty;
  - `scenery` (first card) = the painting minus every figure (+`gap`) and
    minus the connected sky;
  - in `popup.js` every card floats at its painted height at distance `a`
    and is scaled by T = (Cz - a) / Cz and raised by Cy (1 - T) for the
    resting camera C, so it lies exactly over its hole: no gaps, depth from
    the parallax and shadows. Keep `drift` small (<= 0.12) or the hole shows.
- `skyKey: true` + `sky` trims the sky between spires (flood from outside).
- Output: base64 WebP in a `.js` (`window.CASTLE_ART[key]`), because Chrome
  won't upload `file://` images as WebGL textures.
## The world
- Cards: `a` = `CARD_A0` + `CARD_STEP` per card in painting order (or set).
- Tap motions per card (`sway`, `hop`, `bob`, `drift`, `breathe`) and per
  spread effects (`clouds`, `leaves`, `glows`, `embers`, `balls`,
  `lanterns`, `fireflies`): all in `SPREADS` at the top of `popup.js`.
- The book opens once and never closes on a page turn (user). A turn is ONE
  leaf turning about the spine like a normal book page, 90 degrees round:
  its top side is the earlier spread's floor (with its cards), its
  underside the later spread's back page. Forward it rises (later cards
  stand up under it, earlier cards lie down behind it, never seen
  folding); back it comes down. Nothing folds first. Only the
  shown spread and its neighbours keep GPU textures.
- The open book is fitted (projected corners, binary search) into the space
  above the caption; `webgl-stage.js` puts the caption under the book.
  Camera low (`CAM_PITCH` 0.12): the back page faces the reader and is big,
  the floor is a strip. The back page block is exactly the painting's
  height (a taller one showed as a grey strip on top).
- Taps (raycast on the two page planes): the floor page turns forward, the
  upper half of the back page (`PREV_ZONE`) turns back (a synthetic
  ArrowRight / ArrowLeft keydown); anywhere else a tap plays the motions.
- No WebGL2: `castleSpread(i)` returns the plate + cut layers as a still SVG.
