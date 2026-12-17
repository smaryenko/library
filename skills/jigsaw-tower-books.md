# Jigsaw tower books (reference: `books/delivery`)

One continuous scene instead of pages: picture floors stacked into a tower,
a camera that rises, a character who climbs, and a jigsaw on every floor.

- **Scene, own layer.** `window.BOOK_SCENE` (city pattern) with
  `BOOK_PRERENDER = false`; `mount()` puts a fixed full-stage layer on `<body>`
  and adds `body.dl-up`, whose book-local CSS hides `.book`, the engine caption
  and `.page-nav` (rocketcat pattern). The tower keeps its own floor index;
  `show(i)` from the engine is ignored after the start.
- **Locking forward.** There is no engine hook, so the layer never lets the
  engine turn: pointer events stop at the layer (and at the puzzle board), and a
  capture-phase `keydown` on `window` takes the arrow / Page keys first
  (`stopImmediatePropagation`), except inside the puzzle board, which handles
  its own keys and stops propagation. Escape still reaches the engine (library).
- **Stacking.** Floor i sits at `(N-1-i) * h * (1 - 0.10)`; higher floors have a
  higher z-index, so the stone slab at the bottom of each floor picture covers
  the beams of the floor below. The character lives inside his floor's box, so
  the slab above hides him at the top of the stairs.
- **Jigsaw** (`jigsaw.js`): edges seeded per floor + mode; one tab curve
  (symmetric, so either neighbour can draw it in its own direction); each piece is
  a canvas clipped by its `Path2D`, hit-tested with `isPointInPath`. Groups keep
  the picture offset `(x, y)`: two groups line up exactly when their offsets
  match, so merging is "offsets within a third of a piece + grid neighbours".
  Frame snap = offset near (0, 0). Hint wiggles a piece and lights its spot;
  Finish it moves every group to (0, 0). Cancel `picture-activate` while dragging.
- **Art.** Owner-generated pictures stay in `.kiro/reference/<book>/`;
  `tools/delivery-cut.py` + `tools/cut/delivery.json` write the 4:3 WebP floors
  with the sprite holes inpainted, the GrabCut sprites, the magenta sheet poses
  (split at empty columns: the poses touch after dilation) and a generated
  `assets/js/art.js` with every box. Puzzle pieces are cut from floor + sprites
  drawn back together on a canvas, so nothing ships twice.
- **Reduced motion:** no camera tween, the character jumps, static glows only.
