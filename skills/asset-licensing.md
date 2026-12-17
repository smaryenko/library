# Skill: asset licensing — reference vs. shipped

**When to use:** any time you bring in external art, audio, or fonts, or decide
what goes in the committed repo.

The project ships **only original or clearly-licensed assets.** Stock art is
reference material, not source material.

## The rule

- **All visual art is original vector SVG authored in this repo.** Characters,
  props, backdrops, covers, favicons — drawn here, not imported.
- **Stock images are style references only.** Look at them for pose, proportion,
  palette, and silhouette. Then redraw as original vector.
  - Never copy, trace pixel-for-pixel, embed, or ship a reference image.
  - Reference origin is often unknown (possibly AI-generated). Keep references
    out of the committed repo — local only, under a gitignored folder
    (e.g. `.kiro/reference/`).
- **Audio** must be public domain or original. Example: the "Carol of the Bells"
  melody ("Shchedryk", Leontovych, 1914) is public domain; the bundled mp3 is
  the audio actually played and lives with the book that uses it.
- **Fonts:** prefer the system font stack (dependency-free). If a custom font is
  added, it must be openly licensed and the license noted.

## Documented exception: real planet maps (`books/space`)

The solar-system book intentionally renders **real surface maps** on canvas
spheres. Those textures are clearly licensed (Solar System Scope, CC BY 4.0;
NASA New Horizons Pluto map, public domain) and credited in
`books/space/README.md`. Any new real imagery must be similarly licensed and
credited there; everything else in the repo stays original vector.

## Documented exception: real train photos (`books/trains`)

The trains book is built from real colour photos (Wikimedia Commons) turned
into cut-outs (`skills/photo-cutout-books.md`). The owner explicitly chose to
ship them **without credits**; that decision applies to this book only. Edited
photos (e.g. `img/clock.webp` with its hands painted out) count as the same
source. Its `train.mp3` comes from the owner's own reference files.

## Documented exception: photo books (`books/cars`, `books/aircraft`, `books/ships`, `books/motorcycles`, `books/beach`)
Same technique as trains, built from the owner's own reference photos
(`.kiro/reference/cars|aircraft|ships|motorcycles|beach|updates/`, sources
not recorded), cropped and scaled into `img/*.webp` (1000×667). The owner chose to ship
them **without credits** (pushed on the owner's request); this applies to
these five books only. A watermarked reference (`speedboat`) was left out;
the `adventure` motorcycle photo had a corner watermark that is cropped away.
## Documented exception: owner-generated pictures (`books/hiding`, `books/aroundworld`, `books/body`, `books/delivery`)
These four books are built from images the owner generated with an image
model (references in `.kiro/reference/scratch/`, `.kiro/reference/globe/`,
`.kiro/reference/body/` and `.kiro/reference/delivery/`, local only), then cut
by the repo's tools (`tools/scratch-pair.py`, `tools/cut-sprites.py`,
`tools/body-cut.py`, `tools/delivery-cut.py`) into the art files the books
load (cut-outs, cropped and inpainted WebPs, and text-free cover/og/icon made
from them). The owner chose to ship them; this applies to these four books only. The style frames saved from
the "Papertrails" video stay reference-only and are never shipped.
`books/redracer` (toy bricks) and `books/rocketcat` (the comic) are original
art made in code, like the rest of the repo.
## Watermarked stock references
A watermarked stock image can still be a look reference (the `anthill`
book's clay anthill look): study it, keep it in the gitignored reference
folder, build everything in code. Never ship, trace or sample it, and never
reproduce its watermark or composition closely. No credit is needed because
nothing from it ships.

## Where things live

- References (do NOT commit): a gitignored folder, with a README stating they
  are reference-only and why they are excluded.
- Shipped assets (committed): original vector art and licensed audio, inside the
  book folder that uses them (`books/<id>/...`) or shared `assets/` if truly
  global.

## Do NOT gitignore

- `skills/` — these guides ship with the repo.
- Original art and licensed audio that the site actually loads.

## Checklist

- [ ] Every shipped image is original vector (nothing traced/embedded), or
      falls under a documented exception above.
- [ ] Reference images stay in a gitignored folder with a README.
- [ ] Audio is public-domain or original, noted in the README/license section.
- [ ] Fonts are system or openly licensed.
