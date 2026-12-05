# Fruits and Vegetables A–Z
Non-fiction, 13 spreads: one letter per page, A to Z. Each page shows the
letter ("Aa", in the titles' red), a linocut print and its name. A tap on
the print flips it from the fruit to the vegetable and back (A: apple /
avocado ... X: ximenia / xigua, Z: ziziphus / zucchini; the table is in
`assets/js/produce.js`, decided in `.kiro/steering/new-book-styles.md`).

- `assets/js/linocut.js`: the block-print kit: colour blocks slightly out of
  register (`MISREG`), V-gouge cuts, a broken key outline, an ink filter
  (turbulence mask + displacement), the card flip (`FLIP_MS`) and the
  `pair-play` / `pair-name` handshake with the engine.
- `assets/js/produce.js`: the 52 drawings (`LINOCUT.DRAW`, 300x300 viewBox)
  in real produce colours, shape helpers (`prof`, `oval`, `form`, `leaf`,
  `bead`), and the letter table (`LINOCUT.TABLE`, `LINOCUT.LETTERS`).
- Engine: the shared `layout: 'pair'` (`assets/js/storybook.js`,
  `.pair-*` in `assets/css/book.css`). Pair pages are never prerendered.
- All art is original and made in code. No music yet.
- `preview.js`: cover + og for `node tools/build-previews.js alphabet`.
