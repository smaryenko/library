# Comic books (a real comic page, panel by panel)
When to use: a story told as comic pages: several panels per screen, speech
balloons, sound effects, read panel by panel. Reference: `books/rocketcat/`
("Rocket Cat").

## Look (drawn in code, no generated pictures)
- Ink outlines that are heavier on the shadow side, tapered brush strokes,
  flat print colours with ONE hard cel shadow (light from the upper left) and
  halftone dots in it, Ben-Day dot skies, newsprint grain, a paper border.
- Own hand lettering: an uppercase alphabet and digits drawn as wobbly pen
  strokes (`letters`, `textBlock`); balloons with merged outlines and a tail
  to the speaker, yellow caption boxes, fat sound effects (black outline,
  drop shadow, yellow to orange).
- Comic grammar: speed lines, focus lines, motion arcs, bursts behind shocks,
  sweat drops, an idea bulb, close-ups for feelings, a tall panel for a big
  moment.
- Kit: `assets/js/comic.js` (props, lettering, templates, reader);
  cast: `assets/js/cast.js` (characters with poses, expressions, look
  direction, helmets).

## Page layout
- The comic is **not shown in the open book**: while a comic page is up,
  `body.cm-up` hides the CSS book and the page gets its own layer over the
  stage, leaving room for the buttons.
- Landscape page on desktop, tablets and phones held sideways; the portrait
  page only on a phone held upright.
- Templates (T5 / T4 / T3): each has a portrait DESIGN frame set (800 x 1130)
  and a landscape set (1400 x 860) with the same panels in reading order and
  similar shapes. A panel is drawn once in its design frame with the
  backgrounds running a 90 px bleed past it; the landscape frame fits it
  inside and the bleed fills the rest. Keep everything important inside the
  design frame.

## Reading
- Space / Enter / a tap: whole page, then each panel in turn (zoomed in, the
  others dimmed, its motion plays once and ends on the drawn pose); after the
  last panel the next press turns the page (no zoom back out first). The
  forward button and a swipe turn at once.
- Motion is a class on a wrapper `<g>`; never put a motion class on a `<g>`
  that already has a `transform`: the animation would replace it.
- `prefers-reduced-motion` turns the panel motions off.

## Story
- About 8 pages, a clear goal (the ball flew to the Moon), friends who help,
  a journey with one surprise per panel, a return home and a calm last panel
  ("THE END").
- Short balloon lines (2 lines, a few words), all caps. Most panels have a
  character speaking (about 3 to 5 balloons a page), not only captions and
  sound effects.
- Lettering stays inside its panel. While `pageSvg` draws a panel it sets
  `FRAME`: the part of the drawing the shown frame really shows, in drawing
  coordinates. `balloon`, `caption` and `sfx` shift their whole box to keep
  `TXT_M` 14 clear inside it, and the balloon's tail still points at the
  speaker. A caption within `ANCHOR` 44 of an edge of the drawing is pinned to
  that edge of the shown frame, so in landscape it sits in the corner instead
  of floating. Several sound effects and balloons used to stick out and were
  cut off when the reader zoomed into the panel.
- A motion class never goes on a `<g>` that has its own `transform`
  attribute, inside the kit too: the CSS animation replaces it. `sfx()` had
  both on one group, so every sound effect jumped to the panel's corner and
  vanished in the zoomed panel. It now wraps the positioned group in a classed
  one.
- To check placement without rendering, set `window.COMIC_TEXT_LOG = []`
  before `pageSvg`. Every piece of lettering logs its box and frame.

## Cover
- `tools/comic-svg.js` writes a page as a standalone SVG in node;
  `tools/make-covers.py rocketcat` turns it into a PNG with QuickLook
  (`qlmanage`, macOS) and crops the cover from it.
- No text on the cover, og or touch icon: `comic-svg.js` takes `--no-text`,
  which sets `window.COMIC_NO_LETTERING` so `comic.js` draws no balloons,
  captions or sound effects. The panels stay, the lettering goes.

## Speed (iPad Safari)
- No live SVG filters over the page. The paper grain is a ready-made noise
  tile (canvas PNG, `GRAIN_TILE`) used as an image pattern with plain alpha.
  A full-page `feTurbulence` multiply-blended over everything was recomputed
  on the CPU at every repaint, so every panel animation crawled. Node (covers)
  keeps the filter.
- The panel zoom doesn't set the viewBox at every frame, which redraws the
  whole page about 40 times per zoom. The page is drawn once with a viewBox
  holding both boxes, the zoom is a Web Animations transform (composited),
  and the target viewBox is set at the end.
- No `filter: drop-shadow` on the page container. The shadow is a
  box-shadow on a separate div behind the page (`.cm-shade`). It moves by a
  transform animation, not by animating left / top / width / height.
- No blink: set the start transform inline in the same task as the base
  viewBox, and keep the svg on its own layer (`will-change: transform`).
  Between pages, mount the new page first and remove the old one two frames
  later; with no comic placeholder at all, keep the old one up to 700 ms.

## Backdrop
- `assets/js/backdrop.js` (`mountRocketcat`, named in the manifest's
  `backdrop`): a static night-blue comic sky with halftone dot bands, faint
  sunburst rays, comic stars and a crescent moon, behind the page. It has no
  filters. Every book needs a backdrop entry, or only the plain page colour
  shows.
