# Paper-globe books (a little paper world that turns)
When to use: a travel / places book where every page is one landmark on a
small curved paper world, and turning the page turns the globe to the next
place. Reference: `books/aroundworld/` ("Around the World").

## Look
- Paper-craft cards on a bent sphere of ground (three.js, through the shared
  `assets/js/webgl-stage.js`). Cards rise from flat when a place arrives and
  carry a baked soft shadow blob. **No blur**, no depth of field.
- The landmark, people, trees and props are sprites cut from owner-generated
  sheets; the ground is one generated texture per biome.
- Rejected: the generic papercraft skill (look disliked), code-drawn
  landmarks, a canvas 2D version.

## Cutting
- `tools/cut-globe.py` with `tools/cut/globe.json`. Per sheet: `tags` letters
  name what each cut is (L landmark, t tree, b bush, r rock, p person,
  a animal, v vehicle, w water, l light, s sign); `key [r, g]` keys out pink
  backgrounds; `facingLeft` lists sprites to mirror so people face the
  landmark.
- Output: `assets/art/<place>.js` (`window.GLOBE_ART`) and
  `assets/art/ground-<name>.js` (`window.GLOBE_GROUND`), WebP q72 / alpha 80
  (the script's defaults). Large (about 6 MB
  in all): loaded with a loading screen, scripts `defer`.

## Story and navigation
- `assets/js/places.js`: `GLOBE_PLACES` (art, title, body, ground, biome,
  glow masks, a night effect) and `GLOBE_BIOMES`.
- Navigation is only back / forward, looped, no page counts:
  `window.BOOK_NAV = 'minimal'`, `window.BOOK_LOOP = true` (shared engine
  flags, see `book-authoring.md` §4b-2). The order is shuffled on every open
  and starts at a random place.
- Every place arrives in **daylight with its main landmarks already up**; a
  tap toggles night (windows and the landmark lit, the place's own night
  effect). Random day / night was rejected.
- Taps: anywhere on the view toggles day / night, except the outer 10% at
  the left and right, which turn the page (like the buttons and arrow keys).
  Middle swipes do nothing. Done with capture listeners in `world.js`.
- Night is a soft moonlit blue, not black; glows are gentle (`GLOW_K`).
  At night the landmark is only a little lighter than the rest
  (`LANDMARK_NIGHT`). Its floodlight is a faint warm wash (`FLOOD_COL`,
  `FLOOD_K` 0.32). The old values, a much lighter tint plus its own picture
  added on top at 54%, burnt the light parts white: far too much contrast.
  Stars are tiny round points on a screen-pixel grid (never texture cells,
  which turn into big squares on the sky quad); the moon is a real full moon
  (maria, crater speckle, limb darkening).

## Layout rules
- The landmark stands exactly in the middle (sx 0, z 4), facing out. The
  checks use the cards' boxes on screen, as the resting camera sees them,
  not a ground corridor. Nothing may overlap the landmark's box, in front of
  it or behind it, and walkers' whole lanes stay out of it. Other pieces may
  overlap each other by at most 8% of the smaller box (25% on a second try),
  so trees don't hide the pieces. Placement order: landmark, walkers,
  bridges, boats, own non-tree pieces, biome bushes and rocks, then all the
  trees last. These are the place's own (3 of each) and the biome's, doubled
  in `GLOBE_BIOMES.n`, retried smaller (0.75, 0.62) when there is no room.
  Trees only fill free room and never take a piece's place. Per place,
  `ownTrees` (copies of each own tree), `trees` and `treeN` (which shared
  trees, and how many) override the defaults. Japan has 7 of each sakura and
  5 pines. Kyiv has 9 of its chestnut groups and 6 others. Big pieces keep
  off paths. Plants try that first, then may stand on paving. On a nearly
  all-paved ground (Kyiv's old town) the path rule left room for only two
  trees. Plants may
  overlap other plants by up to 30% (`PLANT_OVERLAP`), like a grove. The
  landmark test uses its painted outline: its picture's alpha on a `MASK_N`
  32 grid, grown by one cell, spread over its screen box. A piece may touch
  at most 3% (`LAND_OVERLAP`) of the painted building. Blocking the whole box
  left Kyiv only 8% of the page for pieces; the outline allows about 13%
  there and 48% in Paris. Own trees retry at 0.72 and 0.58 scale. Walker
  lanes keep only a narrow strip clear (r 1.3), so trees can stand beside
  them. Every piece's box must also lie inside the
  view: `VIEW_X` 0.9 at the sides, `VIEW_TOP` 0.94, and above the caption's
  top (`capNdc`) at the bottom. The boxes go through the real camera
  (`camera.project`).
- Walkers: the front of the place (z beyond about 8) is below the screen, and
  beside the landmark there is little room. Each walker tries its own lane
  depth, then every depth in `LANE_TRY`, and takes the first with a free run
  of at least `MIN_RUN` (0.12 sx). With the fixed old lanes, no walker found
  room and only trees were left.
- Ground grids need a whole number of columns (`Math.round`). A fractional
  `GROUND_SPAN` broke the index rows, and no ground was drawn at all.
- Nothing stands in the water: the whole card footprint is checked. Boats
  only on water, bridges (`BRIDGES` table) only across it, both ends dry; a
  bridge with no water to cross is left out.
- Walkers face the way they walk: pictures face right unless listed in
  `FACING_LEFT` (read on enlarged crops of the cut pieces).
- Ground: places sit two place widths apart (`STEP` = 4 `PSI0`), so a turn
  rolls a big part of the globe. It takes `TURN_T` 3 s. A turn starts on
  the click, not when the art has loaded. A click during a turn carries on
  from where the globe is (`CHAIN_T` 1.6 s, ease-out, so no snap and no slow
  start). Three slots keep the place behind visible while it rolls away. Two
  places ahead in the direction of travel are preloaded. Each newer place
  pushes the older grounds one polygon-offset step further under (`back`). Each place has one
  wide mirrored ground mesh. During a turn the old one is solid, and the new
  one is drawn over it (polygon offset). The new one fades out (vertex alpha)
  towards the old place over the gap between the two cores, a soft
  cross-fade rather than a cut. At the end of the turn it goes solid.
- The ground class map's row 0 is the TOP of the print, but a texture's
  v = 0 is its bottom (flipY), so `terrain()` reads row `1 - v`. It used to be
  upside down, which put boats and bridges off the water.
- `groundTurn: true` on a place turns its print 90 degrees: the right edge
  comes to the front (`TURN_A0`). Malta and Sydney use it, so the harbour
  water lies in front of the landmark and the quay runs under it.
- Boats need their whole hull on water. Narrow canals get many tries and a
  smaller boat (scale 1, 0.85, 0.7) if one doesn't fit.
- Flatter than the preview: `R` 185 (preview 140), and a caption only pulls
  the camera back by the square root of the lost height.
- Each turn rotates the world one place on (a `pos` counter), so a loop never
  unwinds the globe backwards.
- Check captions against real geography (Kilimanjaro is in Tanzania).

## Cover
- `tools/make-covers.py aroundworld` makes `cover.jpg`, `og.png` and
  `apple-touch-icon.png`. Picture only, no title bar or lettering (see
  `book-authoring.md` §4).
