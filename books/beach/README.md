# Book: beach — A Day at the Beach
A non-fiction photo book in the style of `books/trains`: 19 real colour photos
turned into layered pop-up cut-outs (`skills/photo-cutout-books.md`). A day's
story: arriving, umbrella, sandcastle, sand molds, swim ring, water park,
parasailing, jet ski, banana boat, water skiing, sea scooter, snorkelling,
paddleboard, surfing, kite and windsurfing, beach volleyball, seashells, ice
cream, sunset.
## Contents
```
books/beach/
  index.html            entry page
  pages.js              the roster: title, body, image, per-layer moves, effect
  img/*.jpg             1200×800 photos (drawn into the 1500×1000 viewBox)
  assets/js/cuts.js     hand-traced cut layers per photo (body/near/front/top,
                        each a list of polygons; seashells: one per shell)
  assets/js/backdrop.js the scene behind the book (mountBeach)
  cover.jpg             shelf card: the cover photo, no text
  og.png                social image (cover photo + title)
  favicon.svg
```
Uses `VEH.scene` from the shared `assets/js/photo-vehicles.js` (moves bob,
sway, hop, glide, ride, toss, wiggle, still; effects bubbles, splash, ripple,
sun, sparkle) on top of the shared `assets/js/photocut.js`.
## Notes
- Photos: the owner's reference set (`.kiro/reference/beach/`), cropped to 3:2
  and scaled to 1200×800, JPEG q74 progressive. `umbrella` is shown whole with
  a blurred copy filling the edges. `ice_cream` is a small source scaled up
  (soft); replace it when a bigger photo is available.
- Cuts are hand-traced on gridded views (no GrabCut); small far shells are
  traced as ellipses.
- Licensing: see the photo-books exception in `skills/asset-licensing.md`.
- No music.
