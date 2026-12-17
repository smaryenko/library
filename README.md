# stories — pop-up storybooks

A small, dependency-free web toy: a **shelf of storybooks**. The landing page
shows a spinning carousel of cards, one per book; open a book and it becomes an open
storybook lying flat in perspective. You page through it, and on each spread a
picture pops off the page with a layered parallax "pseudo-3D" tilt. **Tap a
picture and it plays its own little animation.** No build step. Books are
SVG/canvas with no libraries, except the three.js books (`books/city/`, a
live pop-up city; `books/athome/` and `books/anthill/`, raymarched clay;
`books/longway/` and `books/numberland/`, toy-cube worlds;
`books/wherecat/`, realistic wooden toys; `books/myday/`, a live toy town
told in step pages; `books/castle/`, a painted pop-up cut from paintings;
`books/aroundworld/`, a paper globe; `books/redracer/`, toy bricks);
other new looks: `books/alphabet/` (a linocut A-Z on the pair layout),
`books/detective/` (a hidden-object table with a magnifying glass),
`books/questions/` (a felt board that asks questions),
`books/carworks/` (a technical cutaway of a car) and `books/planet/`
(Minicharts-style hand-drawn objects and charts), `books/hiding/`
(scratch-off pictures), `books/rocketcat/` (a comic read panel by
panel) and `books/body/` (an outside / x-ray divider with tap-to-read facts); three.js is vendored in
`assets/vendor/three/` (MIT) so it works offline.

## Books on the shelf

| Book | Folder | Look | Guide |
|---|---|---|---|
| Christmas Storybook | `xmas` | layered SVG characters | `svg-character-authoring.md` |
| Race Day | `race` | layered SVG scene | `svg-character-authoring.md` |
| A Day on the Reef | `reef` | layered SVG scene | `svg-character-authoring.md` |
| Dinosaurs | `dino` | layered SVG, to scale | `svg-character-authoring.md` |
| A Fox's Year | `seasons` | realistic layered SVG | `svg-character-authoring.md` |
| Our Solar System | `space` | real rendered spheres | `real-sphere-books.md` |
| Trains Through Time, Cars and Trucks, Working Machines, Up in the Air, Boats and Ships, Motorbikes and More, A Day at the Beach | `trains`, `cars`, `machines`, `aircraft`, `ships`, `motorcycles`, `beach` | photo cut-outs | `photo-cutout-books.md` |
| Bunny Day, Owl Night | `daynight` | day / night slider | `slider-books.md` |
| Up, Up Over Harbor City | `city` | one live three.js world | `one-world-books.md` |
| Up We Go | `upwego` | embroidery | `embroidery-books.md` |
| How Things Work at Home | `athome` | morphing clay | `clay-books.md` |
| The Ant and the Crumb | `anthill` | clay world | `clay-world-books.md` |
| The Long Way Home, Number Cube Land | `longway`, `numberland` | toy cubes | `cube-world-books.md` |
| How a Lighthouse Works | `lighthouse` | coloured pencil | `pencil-books.md` |
| Where Does Rain Come From? | `rain` | child's crayon | `crayon-books.md` |
| Where Is the Cat? | `wherecat` | wooden toys | `wooden-toy-books.md` |
| My Day | `myday` | live toy town | `town-step-books.md` |
| A Day at the Castle | `castle` | painted pop-up | `painted-popup-books.md` |
| Fruits and Vegetables Alphabet | `alphabet` | linocut | `linocut-books.md` |
| The Little Detective | `detective` | hidden objects | `hidden-object-books.md` |
| The Little Wizard's Lost Spellbook, The Toy Shop After Midnight | `spellbook`, `toyshop` | cut paper, toy shop (minigames) | `minigame-books.md` |
| Who? What? Where? | `questions` | felt board | `felt-board-books.md` |
| How a Car Works | `carworks` | technical cutaway | `cutaway-books.md` |
| Taking Care of Our Planet | `planet` | Minicharts look | `minichart-books.md` |
| Who Is Hiding? | `hiding` | scratch-off pictures | `scratch-books.md` |
| Around the World | `aroundworld` | paper globe (three.js) | `paper-globe-books.md` |
| The Red Racer | `redracer` | toy bricks (three.js) | `brick-books.md` |
| Rocket Cat | `rocketcat` | comic pages | `comic-books.md` |
| My Amazing Body | `body` | outside / x-ray divider | `slider-books.md` (flat variant) |

`books/preview/` is a local, git-ignored style preview, not on the shelf.
A book can also use the **pop-up layout**: one wide scene over the whole spread
with the caption at the bottom middle.

> **Art direction:** pictures are **detailed & believable but kid-friendly** —
> warm and a touch stylised, yet richly drawn with real volume, materials, and
> faces that have real structure. Never flat, under-detailed placeholder art.
> See [`skills/svg-character-authoring.md`](skills/svg-character-authoring.md).

Pictures can be layered SVG art, real rendered objects (canvas spheres from
real surface maps), or real photos turned into pop-up cut-outs. Every book
lives in its own folder under `books/<id>/`, and its `README.md` describes its
story, cast, files and asset credits. The shelf lists the books from the
manifest in `assets/js/stories.js`.

## Project layout

```
stories/
  index.html                 shelf landing page (carousel of story cards)
  assets/                    SHARED, content-agnostic
    favicon.svg, og.png      shelf icon + shelf social image
    css/  shelf.css, book.css, fullview.css
    js/   stories.js (manifest), shelf.js, storybook.js, boot.js,
          pseudo3d-object.js, anim.js, motion.js, music.js,
          color.js, fullview.js, pinch.js,
          drawkit.js (shapes/noise for code-drawn books),
          webgl-stage.js (a live three.js world over a normal book),
          minigame.js (puzzles, choices, branching, saved progress)
  tools/
    build-previews.js        regenerates cover.svg for every book (the shelf loads a cover.jpg export)
                             with a books/<id>/preview.js
    build-offline.js         writes offline-manifest.json (the files sw.js caches)
  sw.js                      service worker: offline cache for the shelf and every book
  books/<id>/                ONE folder per book (see its README.md)
    index.html, pages.js, README.md, favicon.svg, cover.*, og.*,
    preview.js (optional), assets/{js,css,audio}/
  skills/                    committed authoring guides
```

Each book lives at `books/<id>/index.html`, so `books/<id>/` is a short link.

Shared vs per-book: the page-turn engine, tilt rig, picture wrapper, shelf,
boot, full-screen view and the generic music **player** are shared; the page
roster, backdrop scene, picture builders, favicon, og image, cover, and the
music **track** are per-book.

## Adding a book

A book is a folder under `books/<id>/` (with an `index.html` and a `README.md`)
plus one entry in `assets/js/stories.js`. You should not need to touch the
engine. Full steps and the folder contract are in
[`skills/book-authoring.md`](skills/book-authoring.md); the visual technique
(turning a reference into a layered pop-up object) is in
[`skills/3d-animation-from-reference.md`](skills/3d-animation-from-reference.md).
For real rendered objects instead of SVG art, see
[`skills/real-sphere-books.md`](skills/real-sphere-books.md); for real photos
as pop-up cut-outs, see
[`skills/photo-cutout-books.md`](skills/photo-cutout-books.md). Other styles
have their own guides in [`skills/`](skills/README.md): embroidery, clay
(morphing objects, and a whole clay world with camera stops), toy-cube
worlds, a live town told in step pages, realistic wooden toys, coloured
pencil, crayon, felt-board questions, technical cutaways and the
Minicharts look. Puzzle and choose-your-way
books use the shared kit described in
[`skills/minigame-books.md`](skills/minigame-books.md).

## Run

It's a static site. Serve the folder and open it:

```sh
python3 -m http.server 8777
# then open http://localhost:8777/
```

- **Turn pages:** click the right/left half of the book, swipe/drag, use the
  arrow keys / PageUp / PageDown, or the on-screen nav bar
  (jump-to-first · prev · next · jump-to-last) at the bottom. Space / Enter
  play the picture's animation (same as tapping it). Esc returns to the library.
- **Tilt:** hover the pointer over a picture — each part floats at a different
  depth, so it reads as a shallow 3D object. With no pointer it keeps a gentle
  idle sway.
- **Tap to animate:** tap the picture and it plays its own one-shot animation
  (or opens full screen, where a book uses that). Tapping anywhere else turns
  the page.
- **Full screen:** on touch screens, two fingers pinch-zoom and one finger
  pans once zoomed; on a computer the view just fits the window.
- **Music:** the top-right button toggles the book's looping track. It's off
  by default and starts on your click; a book with no track shows no button.

**Offline:** `sw.js` (registered by `shelf.js` and `boot.js`) caches the
library and shared engine when the shelf loads, and each book's files when
that book is opened; after that they work without a network. The shelf's
"Save all books for offline" button caches everything at once, and a dot on
each card shows whether that book is saved (green) or not yet (red). The
manifest carries a content hash per file, so after a deploy any new or
changed file turns its book red again and the button fetches just those
(files removed from the manifest are dropped from the cache). Music, og
images and cover sources are not cached (offline the music is off).
While moving between pages, pages come from the cache with no network; the
network is asked (network first, `NAV_WAIT_MS` 1200) only on a fresh start
(no window of the site open) or a pull to refresh (the page posts
`{type:'refresh'}` first), and the manifest is fetched only then or on Save
all. A cached summary (`offline-summary.json`) and one `cache.keys()` pass
give the saved status. The button shows "Checking N%" then "Saving N%",
downloads 12 at a time, retries 429/5xx with backoff (4 tries), and offers
Retry on failure or a 30 s stall. The shelf prerenders the front card's book
with Speculation Rules (paused while saving); the book's Library button
uses `history.back()` when it came from the library. On touch screens the
shelf drops the glow blur and button backdrop filters. The file lists come from
`node tools/build-offline.js`: re-run it when files are added, removed or
renamed. Service workers need `http(s)://` or `localhost`, not `file://`.

**Debug panel:** add `#debug` to any book URL (`books/cars/#debug`) and
`boot.js` loads `assets/js/debug.js`: sliders for book width, height,
vertical offset, tilt, perspective, title/text size and line height, plus
caption and alphabet-pair text, the page picture (size, X, Y) and the text box (X, Y, width; page text, captions, daynight's `.dn-texts`) where the book has them. Values are kept per
book in localStorage; "Copy CSS" copies the overrides, "Reset" clears them.

**Main favicon (AI):** `tools/gen-favicon.py` asks the OpenAI Images API
(`OPENAI_API_KEY`) for realistic-style icon candidates into
`tools/favicon-out/`, then `--pick <png> --apply` writes the PNG icons and
points `index.html` / `manifest.webmanifest` at them.

Each spread shows one picture on one page and its text on the other; the
image/text side alternates as you turn. Text-only spreads are optional.

## How it works

The shared engine is content-agnostic; each book supplies its own content.

- **Shelf** — `index.html` is a round 3D carousel (random order) of story cards (cover art + a
  kid-friendly title and blurb). `assets/js/stories.js` is the manifest (one
  entry per book: title, blurb, category, cover, favicon, og, theme, backdrop
  fn, track, optional hint); `assets/js/shelf.js` renders the cards;
  `assets/css/shelf.css` styles them. Each card links to `books/<id>/`.
- **Book page** — `books/<id>/index.html` loads the shared engine plus that
  book's content and boots via `assets/js/boot.js`, which adds the "Library"
  button, stage and hint, sets the music track, mounts the book's backdrop, and
  inits the engine.
- **Engine + flow** — `assets/js/storybook.js` builds the open-book stage, the
  page-turn flip, navigation inputs, content swap, idle motion, nav bar and
  music button. It renders `window.BOOK_PAGES` (the roster from the book's
  `pages.js`) and holds no story data itself.
- **Picture wrapper** — every picture sits in the image slot, which
  `storybook.js` sizes from the picture's viewBox aspect ratio and places on
  its page half: page width minus a 4% margin each side, centred on the page,
  never taller than the page (or 78% of the stage). Books don't add slot CSS.
  Only the picture's area (an `.obj-hit` box over its content, or the SVG's
  `data-hit="x y w h"`) catches taps; everything else turns the page.
- **Pull to refresh** — drag down from the top of a book page to reload (the
  page can't scroll, so `storybook.js` provides this itself).
- **Next-page prerender** — after a spread lands, the next page's picture is
  built and mounted in a hidden, slot-sized box (its `<style>`s parked with
  `media="not all"`), then moved into the slot on the turn instead of being
  rebuilt. On for every book; opt out with `window.BOOK_PRERENDER = false` in
  `pages.js` (space, hiding, detective, the WebGL books). Branching books
  steer it with `BOOK_NEXT_INDEX` / `BOOK_PRERENDER_KEY`; `BOOK_KEEP_PREV = true`
  (opt-in) also parks the page just left. The flip is 650 ms, 480 ms on touch.
- **Pseudo-3D** — `assets/js/pseudo3d-object.js` `mountObject(host, svgString,
  opts)` splits a `data-part` SVG into one layer per part, gives each a Z depth
  from the shared `OBJ_DEPTH` map, and parallaxes the stack on tilt. Its
  `play()` runs the picture's embedded one-shot animation.
- **Click animation** — every picture ships its OWN animation inside its SVG.
  Builders write it with `assets/js/anim.js` (`buildAnim(uid, { tracks })`,
  a uid-scoped `<style>`) or compose it from the Motion library
  (`assets/js/motion.js`, `Motion.rig`). The engine toggles `is-playing` on
  tap. Animations can spawn effect-only parts (`data-part="fx-…"`). See
  [`skills/svg-character-authoring.md`](skills/svg-character-authoring.md).
- **Full-screen view** — `assets/js/fullview.js` (+ `fullview.css`) opens a
  `data-fullview` picture full screen; `assets/js/pinch.js` gives every
  full-screen view two-finger zoom on touch screens only
  (`data-fullview-zoom="off"` opts out).
- **Shared helpers** — `assets/js/color.js` provides `shade(hex, pct)`;
  `tools/build-previews.js` sets it as a node global too.
  `assets/js/drawkit.js` (`window.DRAWKIT`) holds seeded random numbers,
  noise, polygon scan spans, blobs and smooth path strings for code-drawn
  books (pencil, crayon, cubes).
- **WebGL stage** — `assets/js/webgl-stage.js` (`window.WEBGL_STAGE`) lays
  one three.js canvas over the stage while a page's placeholder is shown,
  keeps consecutive pages of one world continuous (the turn is a camera
  move, no leaf flip) and turns forward / back inputs into story steps.
  Quality tier and adaptive resolution are built in; phones (coarse pointer,
  small screen) start at pixel ratio 1.5, no antialias, `PCFShadowMap`.
- **Minigames and branching** — `assets/js/minigame.js` (`window.MINIGAME`)
  adds puzzles that lock the next page until solved, choices that branch the
  story, endings with an "endings found" count, and progress saved in
  `localStorage` (↻ gives a new puzzle, the corner ↺ clears the whole game).
  No engine edits: capture-phase listeners and replayed arrow keys. See
  [`skills/minigame-books.md`](skills/minigame-books.md).
- **Music** — `assets/js/music.js` loops whatever track the manifest names
  (created on first click to satisfy autoplay policies).
- **Styles** — `assets/css/book.css` holds the book/stage/flip/overlay styles,
  the nav bar and the mobile layout.
- **Cache-busting** — every shared `../../assets/` file carries the same
  `?v=N` in every book's `index.html`. When a shared file changes, bump that
  number in all books together; book-local files keep their own.
- **Accessibility** — `prefers-reduced-motion` is honoured: the flip/pop are
  toned down and the idle sway stops; book backdrops freeze their motion.

## License / assets

Art is original by default. Any exception (real texture maps, real photos) and
every audio track is credited in that book's own `README.md`. Reference images
are used only as visual style references — never copied, traced, or shipped;
they live under the gitignored `.kiro/`. The shelf fonts, Fredoka and Nunito
(`assets/fonts/`, Latin subset from Google Fonts), are under the SIL Open
Font License; the licence texts sit next to them. The rules are in
[`skills/asset-licensing.md`](skills/asset-licensing.md).
