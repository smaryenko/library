# Toy-brick books (one world built from bricks)
When to use: a story told with toy construction bricks in one continuous
three.js world, one hero vehicle followed from page to page. Reference:
`books/redracer/` ("The Red Racer").

## Bricks
- `assets/js/bricks.js` (`window.BRICKS`): bricks, plates, tiles, slopes,
  curved slopes, rounds, bars, wheels, helmets, small brick figures, from the
  approved style preview.
- **No logos and no printed brand marks** on studs or parts: visually similar
  to the real toy, never a copy of its trademark.
- `buildCar(main, accent, helmet)` makes a race car of about 280 parts in any
  team colour; `figure(...)` makes crew and drivers.
- One InstancedMesh per part shape; cars and figures are **actors**: their
  parts follow the actor's transform (lifted by one plate, `lift = PLATE`).

## World and pages
- One world laid out along x (garage, grid, corners, pit lane, finish,
  podium). `assets/js/world.js` registers `redracer` with `webgl-stage.js`;
  its `PAGES` table gives each page a camera stop (or the driver's seat view)
  and a set-up of the cars; Space / a tap plays the page's action and the
  next one turns the page (`world.forward()`, one key for everything, as in
  the other one-world books) (build, lights,
  overtake, pit stop, finish, podium).
- Keep the story one continuous race following ONE car (the red one); show
  the other cars only as rivals.
- Driver point of view: camera inside the cockpit, hands on the wheel, the
  track and rivals ahead.

## Lessons
- Lanes are straight and fixed; cars change lane only in an overtake.
- A car is 32 x 13 studs: the track is 40 wide, two lanes at z +-9; cars in
  one lane keep 38 studs between centres; an overtaking car pulls out to its
  own lane before it is level (never side by side closer than a car width).
- Figures never stand in walls: check every crew spot against the pit wall
  and garage walls (figure about 2.4 wide, 1 deep); a figure faces +x at yaw
  0, facing = (cos yaw, -sin yaw).
- Start lights face the grid (the drivers and the camera), not away.
- Podium: the driver gets out (hide the car's own helmet), stands clear of
  the car, and the trophy is its own actor carried in his hands.
- Music: the same track as Race Day (`books/race/assets/audio/racing.mp3`).
- The opening "pile of parts" is one big pile, not neat rows.
- Close-ups (pit stop) need the detailed car; far shots can share it.

## Cover
- `tools/make-covers.py redracer` draws the cover in PIL as an isometric
  brick scene (red F1 car on a brick track, kerbs, chequered line, podium
  with a trophy, stands). It writes `cover.jpg` (800x600), `og.png`
  (1200x630) and `apple-touch-icon.png` (a crop of a 1600x1200 copy).
- No text on any of them (see `book-authoring.md` §4), and no photo.

## More lessons (artefact round)
- A car's heading comes from its real world motion (where it is a moment
  later), capped at about 0.3 rad; a fixed slope factor swung it sideways
  during the lane change, which in the cockpit view whipped the camera round.
- Keep set dressing (gravel, tyre walls) off other floors (the pit lane):
  two one-plate tiles at the same height z-fight.
- Crew must not stand in the path of a car driving in; they step in after it stops.
- Loose bricks land flat on their thinnest side on top of the road, not at a
  fixed height.
- Keep each page's driving inside the track and before the finish line when
  the page is not the finish (the cockpit sees 40 studs ahead).
- On the podium, the trophy arrives after the driver's jump and is held
  1.4 studs in front of him (the cup is 0.9 round).
- Only the finish page crosses a line. The cockpit overtake runs on the
  straight after the chicane, clear of the start line (196) and the finish (609).
- Start lights come on every 0.45 s and go out at 2.8 s.
- Garages are 17 deep and 16 plates high, so a parked car fits inside. Walls
  stand on the floor plate, and the front fascia hangs just outside the side
  walls. Faces they share flicker.
- Speed: moving parts (actors, the flag) and still parts get separate
  InstancedMeshes, and the moving ones use `DynamicDrawUsage`. One moving
  car used to make the world's shared stud and brick meshes re-upload all
  their matrices at every frame.
