# The Little Detective
Puzzle, 12 pages, told like a Sherlock Holmes case: at midnight the
birthday cake vanishes from the bakery. Each clue is a small deduction
that points to the next place, and the clues hint at the twist (a present,
candles, a disguise, "someone wants to be followed"). The chain
leads through the town (bakery -> station -> park -> party shop ->
harbour -> fair -> museum -> library -> garden -> town hall) to a surprise
party. No names (the reader is the detective) and one or two short lines
per page, so the text fits beside the table on a phone. Page 1 is a
Sherlock Holmes night in old London (sepia engraving: Big Ben in the fog,
the bakery's empty cake stand, footprints, the detective under a gas lamp,
pipe smoke curling into a question mark); page 12 is the party (cake,
confetti, the detective's hat and pipe). Both have a tap animation and no
puzzle. Pages 2-11 each hide one clue on a covered wooden table. Everything
has a sepia print mixed in (`SEPIA`, `SEPIA_POSTER`; applied to the colour
strings, so it costs nothing per frame).

- `assets/js/objects.js`: ~110 objects drawn in code (shaded realistic
  vector, top view, light from the top left; `tone()` makes a shaded
  gradient from any colour), and `SETS`: per place the clue, its size,
  `lookalikes` (kept empty: no table holds anything like its clue), the objects, extras and the
  flat base layer. Colour variety: made things (`PAINT`) get their own hue
  on every table (`PAINT_HUES`, kept `AVOID` degrees from the set's clue
  hue `avoid`), natural things are a little brighter (`BOOST`), clues and
  look-alikes keep their drawn colours.
- `assets/js/detective.js`: the table (a base layer, ~135 objects in a
  jittered grid, new on every load), the clue rules (40-50 % covered, at
  least 2 things on it, off the edge; `CLUE_SHRINK` makes it a little
  smaller towards the end), the Sherlock-style magnifying glass on a spring
  (drag; once stopped, a tap inside the glass picks; arrows + Enter), and
  the red hint circle (`RING`: blinks 3 times and goes, on every 3rd wrong
  pick) and the green found circle that stays (`FOUND_RING`) and the intro / ending pictures
  (`buildDetectiveScene`).
- Puzzles: shared `assets/js/minigame.js`, kind `find` (`MINIGAME.solve` /
  `miss`, the hint after 3 misses); the next page stays locked until the
  clue is found.
- All art is original and made in code. No music yet.
- `preview.js`: cover + og for `node tools/build-previews.js detective`.
