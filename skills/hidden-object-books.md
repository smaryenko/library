# Skill: hidden-object books (a covered table and a magnifying glass)
When to use: "find the clue" pages. Reference: `books/detective`
(`assets/js/objects.js` objects + places, `assets/js/detective.js` engine).
- Everything is drawn in code (user: generated photos can't be spread at
  random). Shaded realistic vector, seen from straight above, light from
  the top left; `tone(u, '#hex')` gives any colour a lit gradient.
- One wooden table everywhere; it is covered completely: a flat base layer
  (`set.base`) edge to edge, then ~135 objects on a jittered grid. A new
  layout on every load (also on a solved page: the page stays unlocked).
- The clue is never on top: 40-50 % covered (occluders measured 15 %
  bigger than their footprint), at least 2 things on it, off the edge.
  `feature` / `featureMax` keep a part of it clear (the ticket's engine).
  Sizes are absolute per place (`clueSize`); later places get more
  look-alike decoys and `CLUE_SHRINK`.
- The table is a normal object picture on ONE page (3:2), text on the other.
- Lens: drag anywhere, a spring follows; once stopped, a tap INSIDE the glass
  picks the point seen through the zoom; arrows + Enter for keys. The live
  table has `data-mg-input` so the minigame kit leaves its input alone.
- Puzzles: `minigame.js` kind `find`, solved only by `MINIGAME.solve(id)`;
  `MINIGAME.miss(id)` counts misses; the kit's hint (after 3) lights the clue.
- Colour: a pile in one palette is unreadable. Made things (`PAINT`) get a
  hue of their own per table, away from the clue's hue (`set.avoid`);
  natural things keep real colours, a little brighter; clues and
  look-alikes are never recoloured. The clue must differ from its decoys in
  a bold way (colour plus a picture), not only in shade.
- The hint / found circle is red (`RING`, an rgb() colour so the sepia pass
  leaves it red). It blinks 3 times and disappears after every 3rd wrong
  pick. Found: a GREEN circle that stays (`FOUND_RING`), and a page solved
  before opens with its clue already lifted and circled green.
- Phones (max-width 760px or max-height 500px): bigger glass and zoom
  (`LENS_R` 250 / `ZOOM` 2.8 vs 170 / 2.0).
- The town hall cake has LIT candles (flames + glow), and no cupcakes or
  coffee cups on that table: they all read as "the cake".
- A clue must not share colour AND shape with its decoys (the red dog ball
  among apples was unfindable; now a tennis ball among lemons and red balls).
- Retro look: `sepia(svg, k)` mixes a sepia print into every hex colour of
  the drawing string (no CSS filter on a live, moving picture); the book's
  paper, ink and task panel go sepia too (`body.dt-retro`, backdrop.js).
- Cover / og export: screenshot an HTML page holding the SVG in an <img>
  of the exact size, then crop (headless Chrome's minimum window width
  left a white strip on a 400 px cover).
- Story pages without a puzzle use `buildDetectiveScene(name)`: a drawn
  story picture (intro: Sherlock Holmes in foggy London; ending: the party),
  no item pile, no glass (a lens that can't move is confusing), and a tap
  animation: parts are `data-part` groups with an embedded
  `svg.is-playing [data-part=...]` style, like `assets/js/anim.js`.
- Text: no character names, one or two short lines per page, short prompts
  and hints (it must fit beside the table on a phone).
