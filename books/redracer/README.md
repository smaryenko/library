# The Red Racer
Fiction, 10 pages: race day for a little red racing car built from toy
bricks (no logos or prints). It clicks together in the garage, waits on the
starting grid, races off when the five red lights go out (seen from the
driver's seat), squeezes through the first corner (the blue car loses some
bricks), wears out its tyres, makes a pit stop, overtakes the blue car on
new tyres, overtakes the green car (seen from the driver's seat), crosses the
finish under the chequered flag and wins the trophy on the podium.

- One three.js world (`assets/js/world.js`, kind `redracer`, hosted by the
  shared `assets/js/webgl-stage.js`): a garage, a long track with a start
  gantry, a chicane, a pit lane with garages, a finish gantry and a podium,
  laid out along x. Each page is a camera position (or the driver's seat) and
  a set-up of the cars; Space / Enter / a tap plays that page's action and
  the next one turns the page (one key for the whole book)
  (`PAGES` table in `world.js`).
- `assets/js/bricks.js`: the brick kit from the approved style preview
  (`books/preview/assets/js/lego.js`): bricks, plates, tiles, slopes, curved
  slopes, rounds, bars, wheels, helmets, little brick people; the race car
  (about 280 parts) in any team colour. Every part is an instance of one
  InstancedMesh per shape; cars and figures are actors their parts follow.
- `pages.js`: the ten captions.
- `cover.jpg`, `og.png`, `apple-touch-icon.png`: `tools/make-covers.py redracer`
  (a side view of the car drawn brick by brick).
- All art is original and made in code. Needs WebGL2. Music: the Race Day track (`books/race/assets/audio/racing.mp3`).
