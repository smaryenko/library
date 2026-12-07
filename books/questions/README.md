# Who? What? Where?
Non-fiction question book, 12 pages, made as a felt board: soft felt pieces
with ragged fibre edges, a running stitch just inside each edge, a darker
cut-thickness under-edge and a soft shadow, pressed onto a felt background.
No names: always "the girl", "the boy", "her dog", "grandpa". Picture on one
page, text on the other. Style approved in the preview
(`books/preview/assets/js/felt.js`, "At the park").
- Each page is ONE scene with its own run of 7-10 question stations. The
  characters are on the board from the start. A tap goes to the next
  station: the question shows on the red felt tag at the bottom left, the red
  felt arrow points at the answer and the answer appears beside it as a white
  felt word (1-3 words). Pieces an answer needs press on, peel off, slide or
  play a short pose (the sun rises for "When?", the boy tips his bucket, the
  girl stirs, the bus drives in). After the last station the board goes back
  to the empty start ("Questions" on the tag).
- The text page is a short title and a 1-3 sentence story that never
  changes (no instructions; fits a phone).
- Question mix across the book: who, who else, what is he / she doing,
  where, when, with what, how, why, whose, how many, what colour, which one.
- Scenes (`pages.js` order): park (girl, kite, dog, ball), beach (boy,
  sandcastle), picnic (a boy and a girl), garden (boy and grandpa), kitchen
  (girl and mum baking), rain (boy, umbrella, puddles), farm (girl feeds the
  hens), pond (girl, ducks, frog), bus stop (boy and mum), birthday (girl
  turns four, a boy brings a present), snow (boy, snowman), bedtime (girl,
  dad, moon).
- Faces sit on their own UNFILTERED `fb-face` layer (closed smiling eyes,
  soft cheeks, small smile, no stitch ring) so the fibre filter can't warp
  them; a face piece has the same name as its body piece, so they move as one.
- `assets/js/felt.js`: the kit and the station engine.
  `buildFeltScene(id)` returns `<svg data-felt="uid" data-st="-1">`; the
  state is `data-st` on every layer copy of the shown picture, kept per
  picture uid (the next-page prerender is never driven). The kit `k` has the
  felt helpers (`pc` piece with stitch + under-edge, `disc`, `ell`, `limb`,
  `stitchD`, `line`), scenery (`board`, `land`, `sun`, `moon`, `star`,
  `cloud`, `tree`, `pine`, `flower`, `tuft`, `fall` rain / snow), people
  (`person`: kind dress / trousers / shorts, hair bob / long / pony / bun /
  short / curly / puffs / grandpa, hats, bow, apron, boots, glasses, sit,
  flip, hand positions; returns the hands to hang things on) and animals
  (`dog`, `hen`, `chick`, `duck`, `frog`, `snail`, `robin`, `cow`, `teddy`).
- `assets/js/scenes.js`: `window.QSCENES[id] = { seed, start?, at0?,
  stations, draw(k) }`. A station: `q`, `ans`, `to: [x, y, angle]` (the
  arrow's tip) or raw `arrow`, optional `ansAt`, `on` / `off` pieces, `at`
  poses `[dx, dy, rot, scale]` (they stay), `play` a loop for this station
  only (`wiggle`, `jump`, `pat`, `hop`, `nod`). Answer words auto-place
  beside the arrow's tail, above the tag; `ansAt` overrides that.
- `assets/js/tapkit.js`: tap-state helper (copied from the preview, as
  `window.QKIT`; also carries the shared `DRAWKIT` helpers).
- Depth: `fb-board`, `fb-far`, `fb-mid`, `fb-near`, `fb-pieces`, `fb-face` in
  the shared `OBJ_DEPTH`.
- Tunables at the top of `felt.js`: `PRESS_T`, `MOVE_T`, `TEXT_AT`, `FUZZ`,
  `SHADOW`, `TAG_START`, `TAG_CHAR` / `ANS_CHAR` (text width estimates),
  `ANS_MAX_Y`, `ARROW_TIP`, colours `C`. Scene colours in `scenes.js`
  (`SKIN`, `HAIR`, `COL`). Backdrop colours at the top of `backdrop.js`.
- `assets/js/backdrop.js`: `mountQuestions`, a wooden craft table with felt
  scraps, a spool of red thread, a needle and buttons (static SVG, shared
  `.winter-bg` / `.winter-scene` classes).
- `cover.svg` (400x300, hand-written static SVG of the park with the red
  "Who?" tag) is the shelf cover. There is no `cover.jpg`, `og.png` or
  `apple-touch-icon.png` yet; the og image tags are left out of
  `index.html`. `favicon.svg` is hand-written.
- No music yet. All art is original and drawn in code.
