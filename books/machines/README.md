# Book: machines — Working Machines
A non-fiction photo book in the style of `books/cars`: 12 real colour photos
turned into pop-up cut-outs (`skills/photo-cutout-books.md`, quick vehicle
variant). Diggers and building-site machines, then a crane, a forklift and the
farm. The last page asks "what job will you do?".
## Contents
```
books/machines/
  index.html            entry page
  pages.js              the roster: title, body, image, animation kind, facing
  img/*.webp              1000×667 photos (drawn into the 1500x1000 viewBox)
  assets/js/cuts.js     GENERATED cut polygons, one per photo (viewBox units)
  assets/js/backdrop.js the scene behind the book (mountMachines, copy of cars)
  favicon.svg, apple-touch-icon.png (copied from cars for now)
```
## Notes
- Seven machines moved here from `books/cars` (2026-12-07) with photos and
  cuts: excavator, bulldozer, mining dump truck, concrete mixer, mobile crane,
  tractor, combine harvester.
- New: hydraulic hammer, front loader, forklift, road roller, timber harvester, from the owner's reference
  set (`.kiro/reference/cars/`), centre-cropped to 3:2, 1000x667 WebP. Their cuts
  are GrabCut from a hand seed outline (road roller and timber harvester
  hand-traced over the photo and checked on an overlay); thin parts
  (the hammer's hose, the forklift mast chains) may be rough.
- No cover.jpg / og.png yet: the shelf uses `img/excavator.webp`.
- Licensing: the owner's reference photos, see the vehicle-photos exception
  in `skills/asset-licensing.md`.
