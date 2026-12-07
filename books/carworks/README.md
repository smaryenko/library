# How a Car Works
Nonfiction, 12 pages, for about age 6: a simplified real car (the car, fuel
and battery, the engine, the electric motor, gears, wheels and axle, steering,
brakes, cooling, exhaust, lights and wipers, off we go), drawn as clean
technical cutaways: dark ink line, flat metal tones with soft gradients,
hatched cut walls, faint drafting-grid paper, one red accent. Picture on one
page, text on the other: a short title and 2-3 very short sentences, all
shown at once. One tap plays the picture's whole motion once; each sentence
lights in turn (the others fade, its key word goes red) with the matching
label on the picture. A tap while it plays is ignored.
- `assets/js/tapkit.js`: `CARKIT.tapPage` / `setText` (from the style
  preview): keeps a page's state on every depth-layer copy of the shown
  picture and rewrites the `[data-<key>-text]` span on the text page.
- `assets/js/cutaway.js`: the kit: palette, hatch and metal gradients,
  `page()` (layers, `label()` with a leader, `svg()`), the shared side-view
  car and wheel, `sayHtml` (sentence lighting) and `run()`, which plays a
  page's `draw(u)` for u = 0..1. Every moving part is computed from that u.
- `assets/js/engine.js`: "The engine", ported as is from the approved
  preview (`books/preview/assets/js/carengine.js`): crank angle drives the
  piston, rod, valves, the chain and the wheel.
- `assets/js/art-a.js` (pages 1, 2, 4, 5, 6), `assets/js/art-b.js` (7-12):
  one builder per page; tunable numbers are constants at each section top.
- `assets/js/backdrop.js`: `mountCarworks`, a dark blueprint workbench.
- Depth: `en-*` layers in the shared `OBJ_DEPTH`.
- No music yet. All art is original and drawn in code.
- No `cover.jpg` / `og.png` / `apple-touch-icon.png` yet: the shelf uses the
  static `cover.svg`.
