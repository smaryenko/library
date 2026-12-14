# Book: motorcycles — Motorbikes and More
A non-fiction book in the style of `books/trains` and `books/cars`: 25 real
colour photos turned into pop-up cut-outs (`skills/photo-cutout-books.md`), in
parts: Everyday rides; Big road bikes; Helpers; Racing; Three wheels; Pedals,
plugs and big tyres (bicycle, tandem bike, recumbent trike, velomobile, electric kick
scooter, quad bike, dune buggy). Each part's first page says what it is about;
the last page asks "where next?".
## Contents
```
books/motorcycles/
  index.html            entry page
  pages.js              the roster: title, body, image, animation kind, facing
  img/*.jpg             1200×800 photos (drawn into the 1500×1000 viewBox)
  assets/js/cuts.js     hand-traced cut polygons, one per photo (viewBox units)
  assets/js/backdrop.js the scene behind the book (mountMotorcycles)
  cover.jpg             shelf card: the cover photo, no text
  og.png                social image (cover photo + title)
  favicon.svg
```
Shared with the other photo books: `assets/js/photocut.js` and
`assets/js/photo-vehicles.js` (`VEH.page`, kinds drive, siren, dig, …).
## Notes
- Photos: the owner's reference set (`.kiro/reference/motorcycles/`), cropped
  to 3:2 and scaled to 1200×800, JPEG q74 progressive. `adventure` is cropped
  to remove a corner watermark.
- Cuts are hand-traced on gridded views of each photo (no GrabCut). Thin
  parts (spokes, cables, mirrors' stalks) partly stay on the photo.
- Licensing: the owner's reference photos, shipped without credits by the
  owner's choice; see the photo-books exception in `skills/asset-licensing.md`.
- No music.
