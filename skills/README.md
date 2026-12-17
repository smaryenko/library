# skills — portable authoring guides

These are **committed, project-agnostic skill files** for the `stories` project
(the pseudo-3D storybook shelf). Unlike `.kiro/steering/` (local, gitignored,
IDE-specific), everything in `skills/` is meant to:

- ship in the repo (do NOT add to `.gitignore`);
- be readable by a human or any AI assistant, not just Kiro;
- stay engine-agnostic so they survive refactors and new books.

Each skill is a standalone Markdown guide with a short "when to use" header.

## Index

- `3d-animation-from-reference.md` — how to turn a flat style-reference image
  into a layered, pseudo-3D `data-part` SVG object (the core visual technique).
- `book-authoring.md` — how to add a new book to the shelf: folder layout,
  manifest entry, per-book assets (favicon, og image, cover), and page roster.
  Rule for every book: the preview images (`cover.jpg`, `og.png`,
  `apple-touch-icon.png`) never carry text (no title, caption or lettering).
- `svg-character-authoring.md` — conventions for drawing original vector
  characters (**detailed & believable, kid-friendly — never flat/minimal**,
  `data-part` grouping, layered gradients/shading, the required per-object click
  animation, no traced stock art).
- `asset-licensing.md` — reference-vs-shipped rules; keeping stock art out of
  the repo and redrawing everything as original vector (plus the one documented
  real-imagery exception).
- `real-sphere-books.md` — books whose pictures are *real* rendered objects
  (canvas spheres with real surface maps, rings, irregular asteroids,
  tap-to-zoom) instead of pseudo-3D SVG; the `space` book is the reference.
- `photo-cutout-books.md` — books whose pictures are real colour photos turned
  into layered pop-up cut-outs (clip-path polygons, painted-out moving parts);
  the `trains` book is the reference (`cars`, `aircraft`, `ships`,
  `motorcycles`: the quick one-cut variant; `beach`: layered multi-cut scenes).
- `slider-books.md` — books where each spread is one pop-up scene in two
  versions (day | night) revealed by a draggable divider in perspective;
  the `daynight` book is the reference.
- `one-world-books.md` — books built as ONE live 3D world on the open book,
  each page a camera stop with its own tap animation (`window.BOOK_SCENE`);
  the `city` book is the reference.
- `embroidery-books.md` — pictures stitched in a wooden hoop (stitch
  generators, thread look, depth layers, max three reveals, tap movers);
  the `upwego` book is the reference.
- `clay-books.md` — clay machines raymarched as signed distance fields on a
  transparent canvas over a normal page, morphing from one page's object
  into the next; the `athome` book is the reference.
- `cube-world-books.md` — one continuous toy-cube WebGL world laid out left
  to right; page turn = travel, every page two story steps, the whole story
  a pure function of one number; the `longway` book is the reference.
- `pencil-books.md` — finished coloured-pencil illustrations (stroke-tile
  masks over tonal gradients, sparse contours, paper tooth); the
  `lighthouse` book is the reference.
- `crayon-books.md` — a child's crayon drawings (wobbly lines, scribble
  fill, wax grain, parts appear in drawing order); the `rain` book is the
  reference.
- `minigame-books.md` — puzzle books and choose-your-way books on the
  shared kit `assets/js/minigame.js` (task kinds, locks, saved progress,
  caption / dock layouts, endings); `spellbook`, `toyshop` and
  `numberland` are the references.
- `clay-world-books.md` — one SDF clay set with camera stops and walking
  creatures (bounding checks, pitch clamp, background painted in the
  shader); the `anthill` book is the reference.
- `wooden-toy-books.md` — realistic three.js wooden toys on a table
  (seamless procedural wood, paint over grain, no fog, tight camera fit,
  slide motion, closed-eye toy faces, red key words, one cycling page); the
  `wherecat` book is the reference.
- `town-step-books.md` — a live toy town where every animation is its own
  page (arrive / act steps, state a pure function of page and time, walk cap
  and gait, cutaways, character design rules); the `myday` book is the
  reference.
- `painted-popup-books.md` — the user's paintings cut into pop-up cards
  (`tools/cut-layers.py`, plates without blur, ground vs floating cards,
  tap motions and light effects, the caption under the book); the `castle`
  book is the reference.
- `linocut-books.md` — block prints drawn in code (colour blocks out of
  register, gouge cuts, ink filter, real colours) on the pair layout; the
  `alphabet` book is the reference.
- `hidden-object-books.md` — a covered table with a magnifying glass (clue
  cover rules, look-alikes, new layout on every load, minigame kind
  `find`); the `detective` book is the reference.

- `felt-board-books.md` — felt pieces on a felt board that ask questions
  about one scene (stations per tap, answers on the picture, unfiltered
  faces, a short story on the text page); the `questions` book is the
  reference.
- `cutaway-books.md` — a machine opened up for young children (one
  parameter drives every part, max 3 labels, all text visible, sentences
  light in turn); the `carworks` book is the reference.
- `minichart-books.md` — calm hand-drawn objects in the Minicharts look,
  with only a few pages as charts drawn as the thing (ratios with a visible
  unit); the `planet` book is the reference.
- `scratch-books.md` — rub the picture to reveal a second version (owner-
  generated before / after pairs cut and aligned by `tools/scratch-pair.py`);
  the `hiding` book is the reference.
- `paper-globe-books.md` — paper-craft landmarks on a small turning globe
  (three.js, cut sprite sheets, daylight then tap for night, looped minimal
  navigation); the `aroundworld` book is the reference.
- `brick-books.md` — one toy-brick world (bricks without logos, actors, a
  camera stop and an action per page); the `redracer` book is the reference.
- `comic-books.md` — comic pages drawn in code (ink, halftone, hand
  lettering, balloons, sound effects), own layer instead of the book, read
  panel by panel; the `rocketcat` book is the reference.
- `jigsaw-tower-books.md` — one tall building of picture floors, a jigsaw
  cut in code per floor, up locked until solved; the `delivery` book is the
  reference.

Books without a style guide of their own (`xmas`, `race`, `reef`, `dino`,
`seasons`) follow `svg-character-authoring.md` and
`3d-animation-from-reference.md`.

Shared helpers for code-drawn books: `assets/js/drawkit.js` (math, seeded
random, noise, 2D shapes, path strings) and `assets/js/webgl-stage.js` (hosts
a live three.js world over a normal book, story-step inputs, quality tier).

## Project-wide preferences (apply to all visual work)

> These apply to the pseudo-3D SVG books. A real-object book (see
> `real-sphere-books.md`) swaps the SVG art and per-object animation for real
> imagery and the shared tap-to-zoom.

- **Detailed & believable, kid-friendly — never flat or under-detailed.** Art
  may stay warm and a little stylised for children, but it must have the detail
  and shading of a real illustration: believable form, materials, lighting, and
  faces with real structure. The thing to avoid is placeholder-flat art (a
  one-rectangle rug, a two-dot face) — push toward realistic detail.
- **Every picture ships its own one-shot click animation**, embedded in the
  object's SVG via the shared `buildAnim` helper (`assets/js/anim.js`), usually
  composed from the shared Motion library primitives (`assets/js/motion.js`). Tapping
  a pop-up image plays it; no shared or global animations. Make it rich and
  full-page, and feel free to **spawn effect-only elements** for the beat (a
  ground crack, exhaust clouds, a sparkle) — drawn as `fx-*` parts hidden at
  rest and revealed only while playing.

## How to use a skill

Open the relevant file before starting that kind of work. The guides encode
hard-won lessons (especially the antler/offset-strip technique and the
reference-only licensing rule) so they are not re-learned each session.
