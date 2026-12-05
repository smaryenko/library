# A Day at the Castle
Fiction, 8 spreads: one day of castle life seen through a boy who lives
there: morning on the hill path, the gate, the market, the kitchen, the
stables and smithy, the tournament, the feast, and lanterns at night.
A painted pop-up book with no mechanisms: the cards stand up as the book
opens, and a tap plays small ambient motions (clouds and leaves, geese,
juggling balls, fire and embers, the forge, the knights' charge, dancing,
rising lanterns and fireflies).

- Art: one painting per spread (`.kiro/reference/castle/`, 1264x848, made
  by the user), cut into card layers by `tools/cut-layers.py` with
  `tools/cut/castle-s1.json` ... `castle-s8.json` (layer polygons traced on
  gridded crops). Output: `assets/art/castle-sN.js` (base64 WebP in
  `window.CASTLE_ART`, since Chrome won't upload `file://` images to WebGL).
  The back and floor pages are one shared neutral background per kind
  (`.kiro/reference/castle/bg-day.jpg`, `bg-night.jpg`, `bg-inside.jpg`;
  plain code-painted stand-ins until those exist). The painting is cards
  only: a `scenery` card (the painting minus the figures and its sky) and
  die-cut figures with a 16 px margin; overlaps belong to the front figure,
  and `popup.js` sizes and raises each card so it covers its own hole. Re-run the tool after
  changing a JSON, then bump that art file's `?v=`.
- `assets/js/popup.js`: the three.js world (kind `castle` on the shared
  `assets/js/webgl-stage.js`). `SPREADS` at the top holds each spread's
  cards (distance from the back page, rise delay, tap
  motion) and effects (clouds, leaves, glows, embers, juggling balls,
  lanterns, fireflies). A tap on the floor page turns forward, on the
  upper half of the back page back. A page turn keeps the book open: one leaf
  turns about the spine (forward up from the floor, back down onto it),
  like a normal page turned 90 degrees.
  The open book is fitted into the space above the caption, which sits under
  the book as in `books/longway`.
- Without WebGL2 each page shows the painting as a still picture (background +
  cut layers stacked in an SVG).
- `cover.jpg` / `og.png` are made from the first painting (PIL, title in
  Comic Sans MS Bold); there is no `preview.js`.
- No table: the whole screen behind the open book is a softened landscape (the
  day background, or the night one on the night spread; `BACKDROP_*` in `popup.js`).
- No music yet.
