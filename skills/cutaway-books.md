# Skill: technical cutaway books (how a machine works)
**When to use:** showing a machine opened up, with its parts moving, for
young children. Reference: `books/carworks/` ("How a Car Works"); the
prototype is `books/preview/assets/js/carengine.js`. The approach follows
mechanical-pencil.com; all drawings are original.

## Look
- An engineer's illustration: dark ink line (`INK`, 1.2 px), flat metal tones
  with soft linear gradients, cut walls hatched, faint drafting grid on warm
  paper, one red accent for highlights.
- At most 3 labels per picture, big and bold (16 px), on thin leaders with a
  dot on the part. No step strips, no jargon.

## Mechanics
- Every moving part is a function of ONE parameter per page (crank angle,
  position u), so piston, rod, crank, chain and wheel always agree.
- One tap plays the whole motion once; a tap while running is ignored.
- The text page shows ALL sentences at once (never hide text behind extra
  taps). During the motion each sentence lights in turn (others at 0.4, key
  word red) together with its picture label; afterwards all go back to normal.
  `pages.js` carries the same text inside `<span data-<key>-text>` so it
  shows before the script runs.

## Writing for age 6
- Short title (1-3 words), 2-3 very short sentences (~20 words), fits a phone.
- Use analogies children know: a bike pedal for the crank, a chain to the
  wheel, blowing on hot soup for the radiator. Simplifying is fine if it is
  true in spirit; say so in the README (the engine page drives the wheel by a
  chain, which real cars do not).

## Files
- `cutaway.js`: palette, defs (hatch, gradients), label helper, sentence
  lighting, run-once loop driving a page's `draw(u)`; `engine.js`, `art-a.js`,
  `art-b.js`: one builder per page.
- Depth keys: `en-back` -24, `en-block` -6, `en-move` 6, `en-label` 18.
