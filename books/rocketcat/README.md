# Rocket Cat
Fiction, 8 comic pages: one sunny morning the cat bats her red ball so hard it
flies to the Moon. Her friends (a mouse with glasses, a dog with a red collar
and a little blue bird) help her build a cardboard rocket; they all fly up
through the clouds, past a plane and some geese, float in space, land on the
Moon, find the ball in a crater, come home under a parachute into the garden
pond and play ball together until sunset.
- Not shown in the open book: while a comic page is up the CSS book is hidden
  (`body.cm-up`) and the page gets its own layer over the stage. Landscape page
  on desktop, tablets and phones held sideways; portrait page only on a phone
  held upright.
- Reading: Space / Enter / a tap show the whole page, then each panel in turn
  (zoomed in, the others dimmed, its motion plays); after the last panel
  the next press turns the page. The forward button turns the page at once.
- `assets/js/comic.js`: the comic kit (ink, brush strokes, cel shading,
  halftone, Ben-Day skies, own hand lettering, balloons, captions, sound
  effects, props), the three page templates (T5 / T4 / T3, each a portrait
  design frame set and a similar landscape one) and the reader.
- `assets/js/cast.js`: the cat and her three friends.
- `assets/js/story.js`: the eight pages, panel by panel (drawn in the portrait
  design frame with a 90 px bleed).
- `pages.js`: the captions (read by screen readers; the comic covers them).
- `cover.jpg`, `og.png`, `apple-touch-icon.png`: `tools/make-covers.py rocketcat`
  (page 1 drawn by the same code, turned into a picture with QuickLook).
- All art is original and drawn in code; no generated pictures. No music.
