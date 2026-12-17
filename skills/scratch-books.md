# Scratch-off books (rub the picture to find out)
When to use: a book where each page is a picture the child rubs with a finger
to reveal a second version underneath (an animal hiding in another, a coat
that changes). Reference: `books/hiding/` ("Who Is Hiding?").

## Pictures
- The owner generates one **two-panel image per page**: the same scene left
  (before) and right (after), separated by a white gap. Only the animal may
  change; background, framing and light must match.
- `tools/scratch-pair.py` with `tools/cut/hiding.json` splits each image at
  the white gap, aligns the right half to the left by ECC translation measured
  on the background only, and writes `books/<id>/assets/art/<key>.js`
  (`window.SCRATCH_ART[key] = { before, after, cells, ... }`), WebP data URLs.
- The "after" picture is the LEFT background plus the RIGHT animal through a
  feathered mask, so a scratch outside the animal never shows a different
  background.
- The cells that count toward "revealed" are the animal's own outline only
  (before and after united, eroded 5 px; a cell counts when over half of it is
  inside), never the ground round it, the gap under a belly or a branch below
  it. The outline is a GrabCut silhouette per picture (`silhouette()`).
- Per animal in the config: `rect` [x0, y0, x1, y1] (fractions of the picture)
  is a box round the animal in both pictures, sure background outside; `bg` is
  a list of extra sure-background boxes for ground the colours can't separate
  (a puma's belly gap, the branch under a panther); `hint` [x, y] overrides the
  hint position. Run with `--debug [names...]` and look at
  `/tmp/scratch-masks/<name>.jpg` (outline in red, hint in cyan) after any change.
- The hint position (`hint` in the art file) is the deepest point of the
  FIRST animal's outline, i.e. its torso; `scratch.js` puts the disc there.
  Bump the `assets/art/<key>.js?v=` in `scratch.js` after re-cutting.
- Licensing: owner-generated pictures, see `asset-licensing.md`.

## Page
- `assets/js/scratch.js`: `buildScratch(key)` returns the page picture; the art
  file is loaded lazily per page. Brush radius `BRUSH` 84 (big: small fingers),
  reveal at `REVEAL_AT` 0.42 of the cells, then the rest fades in and the text
  changes from the question to the fact (`data-scratch-text`).
- Prerender is on: `scratch.js` builds the next page hidden (`mount(ph, true)`) and
  shows it at the turn; `BOOK_KEEP_PREV = false` (a page gone back to starts fresh).
- Text: question first ("Rub its coat. Is it really a horse?"), then the fact
  with the key word in bold.
- After the reveal the page never turns by itself or from rubbing on (a
  rubbing finger looks like a swipe): a tap on the picture flips back to the
  first animal and again to the hidden one; Space / Enter, the arrow keys and
  buttons turn the page.
- The "rub here" hint must show on white and dark coats alike: a dark
  see-through disc, a dark ring under a white dashed ring, and a white
  fingertip rubbing to and fro.

## Lessons
- Rejected: a code-drawn horse (not realistic enough) and photo-composited
  zebras (`tools/zebra-from-horse.py` is kept as a fallback).
- Check each pair for a second animal or a moved background before cutting;
  the alignment cannot fix a different pose.

## Cover
- `tools/make-covers.py hiding` makes `cover.jpg`, `og.png` and
  `apple-touch-icon.png` from the picture pairs. Picture only, no title bar
  or lettering (see `book-authoring.md` §4).

## Speed (iPad Safari)
- The ragged scratch edge uses a ready-made noise image (`feImage`, made
  once on a canvas), not a live `feTurbulence` over the whole picture.
- The pulsing hint and the paint flakes sit in a separate overlay svg
  (`.sc-over`, its own layer), so they don't redraw the masked, filtered
  picture at every frame.

## Title
- Each page has a `found` title (the 6th argument of `P()` in `pages.js`).
  On the reveal, the page title switches from `title` (what you see, e.g. "A
  brown horse") to `found` ("A zebra"), and a tap back to the first animal
  switches it back. `scratch.js` rewrites the engine's `.title-line` in the
  same text block as `[data-scratch-text]`, the same way as the body text.
