# Skill: linocut / block-print books
When to use: an alphabet or picture book printed from colour blocks.
Reference: `books/alphabet` (`assets/js/linocut.js` kit, `produce.js` art).
- Each picture is 2-3 flat colour `block()`s (each a little out of register,
  `MISREG`), white V-gouge cuts (`gouge()`) that follow the form, a broken
  key outline, and an ink filter (turbulence mask + displacement) so the
  ink breaks where the paper didn't take it. Colours are the REAL colours of
  the thing (user).
- Helpers in `produce.js`: `prof(cx, y0, y1, w(t))` symmetric outlines,
  `oval`, `lumpy`, `rot`, `form()` (flat colour + dark side + lit patch +
  cuts + key line, the default look), `leaf`, `stem`, `bead` (berries).
  `clipped(d, inner)` keeps shading inside a shape.
- 300 x 300 viewBox, the thing centred near (150, 165); one drawing per
  name in `LINOCUT.DRAW`, the letter table in `LINOCUT.TABLE`.
- A faulty drawing is caught and printed empty (console error), so one
  bad print never takes the page down.
- Pair layout (`layout: 'pair'`, `storybook.js`): one letter per page, the
  letter in the titles' red (`.pair-letter`), the name under the print; a
  tap flips the card (`pair-play` -> swap -> `pair-name`).
