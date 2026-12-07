# Skill: Minicharts-look books (hand-drawn objects, some charts)
**When to use:** a non-fiction book of calm hand-drawn objects in the
Minicharts style, where a few pages are a chart drawn as the thing itself.
Reference: `books/planet/` ("Taking Care of Our Planet"); the prototype is
`books/preview/assets/js/minichart.js`. Style reference: the free Minicharts
skill (MIT, April Zhu), kept locally in `.kiro/reference/minicharts/`
(not shipped). Only its palette and look are reused; if code is ever copied,
ship its LICENSE in the book folder.

## Look
- A calm felt-tip outline in `INK`, slightly wobbly, resampled and smoothed.
- Soft paper washes laid a hair off the outline, with a faint uneven wash
  filter. Palette: `PAPER #f8f3e9`, `INK #2a2b2f`, `LN #8a8174`, one red pen
  `#c66756`, washes sage, sky, blue, rose, gold, tan, stone, cream.
- Names in small capitals, values in a rounder hand font, leaders with an
  open ring at the label and a dot on the thing; the red pen rings a touched
  label.

## Pages: not all charts
- Most pages are plain objects or little scenes; a tap lifts a part or plays
  the good habit (the tap closes, a light switches off, a bottle hops into the
  right bin, a checklist line gets ticked).
- Only 3-4 of 12 pages are charts drawn as the thing (a bath of water uses, a
  meter dial, a bin cut into layers). Touch a part: it lifts, the rest dims,
  the text page shows its short note.

## Numbers
- Always a RATIO with a unit you can see: "for every 20 buckets", "for every
  10 bags". Never an absolute amount that reads as true for every home
  ("100 buckets a day" was misread).
- Say what the number counts on the card (a heading line), round to small
  whole numbers, write "Numbers are rounded." small on the card, and recheck
  the shares before publishing.

## Text page
- Short title (1-3 words), 1-3 short sentences, fits a phone; kind tone, no doom.

## Files
- `minikit.js`: palette, pen / wash helpers, filters, shared chart-part logic;
  `scenes.js`: one builder per page; `tapkit.js`: tap state on every layer copy.
- Depth keys: `pl-paper` -30, `pl-back` -14, `pl-main` 0, `pl-fx` 10,
  `pl-label` 16.
