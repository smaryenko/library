# Book: cars — Cars and Trucks
A non-fiction book in the style of `books/trains`: 26 real colour
photos turned into pop-up cut-outs (`skills/photo-cutout-books.md`), in
parts: Cars for every day; Helpers on the road; Big trucks; Fast and fun. No intro or ending page; each part's first page says
what the part is about, and the last page asks "where next?".
## Contents
```
books/cars/
  index.html            entry page
  pages.js              the roster: title, body, image, animation kind, facing
  img/*.jpg             1200×800 photos (drawn into the 1500×1000 viewBox)
  assets/js/cuts.js     GENERATED cut polygons, one per photo (viewBox units)
  assets/js/backdrop.js the scene behind the book (mountCars)
  cover.jpg             shelf card: the cover photo, no text
  og.png                social image (cover photo + title)
  favicon.svg
```
Shared with the other vehicle books: `assets/js/photocut.js` (a copy of the
trains builder) and `assets/js/photo-vehicles.js` (one cut per page + the tap
animation kinds: drive, siren, dig, fly, hover, launch, sail, speed, still).
## Notes
- Photos: the owner's reference set (`.kiro/reference/cars/`, updates in
  `.kiro/reference/updates/`), cropped to 3:2 around the vehicle and scaled to
  1200×800; a few too tall or too wide to crop are shown whole with a
  blurred copy of the photo filling the edges. JPEG q74, progressive.
- Cut outlines (`assets/js/cuts.js`) are pixel-traced: a rough or hand-drawn
  outline seeds OpenCV GrabCut on the full 1200×800 photo, and the mask edge
  is traced to ≤ 220 points. Hand fixes where GrabCut went wrong: new hand
  seeds (some planes and helicopters), background patches it must not take
  (trees, sky, earth), and ground shadows cut off under some cars. Thin parts
  (rigging, rotor blades, oars) mostly stay on the photo.
- Licensing: the owner's reference photos (sources not recorded), shipped
  without credits by the owner's choice; see the vehicle-photos exception in
  `skills/asset-licensing.md`.
- No music.

- (2026-12-07) The working machines (excavator, bulldozer, concrete mixer,
  mobile crane, mining dump truck, tractor, combine harvester) moved to
  `books/machines/` with their photos and cuts.
