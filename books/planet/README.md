# Taking Care of Our Planet
Nonfiction, 12 pages, age ~6: one planet, water (where it comes from, how a
home uses it, saving it), electricity (making it, how a home uses it,
switching off), rubbish (what is in the bin, sorting, a bottle's second
life), plastic in the sea, and a checklist of things a child can do.
Picture on one page, short text on the other.
- Look: the Minicharts look approved on the style preview page "Water at
  home": a wobbly felt-tip INK outline, soft paper washes a hair off the line
  (one wash filter), one red pen accent, names in small capitals, values in a
  rounder hand, leaders with an open ring at the label and a dot on the thing.
- `assets/js/minikit.js`: the kit. `PLKIT.sheet(name, seed)` is one 520 x 420
  card: `lid`, `ink`, `wash`, `shape`, `box`, `T`, `leader`, `ring` (red pen,
  shown by CSS), `arrow`, `bead`, `svg()`. `chartLabels`/`chartCss`/`chartTap`
  build a chart page (touched part lifts, the rest dims, red ring on its
  label, the text page shows its note).
- `assets/js/tapkit.js`: keeps a page's tap state on every layer copy of the
  shown picture and rewrites `[data-pl-<key>-text]`; `animate()` drives the
  JS motions (bead walks, globe turn, turbine, hops).
- `assets/js/scenes.js`: one builder per page, each `<svg data-pl-<key>>`.
- Chart pages (only three): 3 water at home (bath, buckets of 20), 6 saving
  power (meter dial pie, units of 10), 8 rubbish (bin layers, bags of 10).
  Numbers are RATIOS, rounded and illustrative ("Numbers are rounded." on the
  card); recheck them against a current source before publishing.
- Other pages: tap plays the habit (globe turns, bead walks cloud to tap,
  tap closes, turbine spins and wires light, lights switch off, items hop
  into bins, bottle becomes flakes then a bottle or a fleece, the bag is
  lifted out and the turtle swims on, ticks on the checklist).
- Depth: `pl-paper`, `pl-back`, `pl-main`, `pl-fx`, `pl-label` in the shared
  `OBJ_DEPTH`.
- Credit: palette and look from the Minicharts skill (MIT,
  `.kiro/reference/minicharts/`). No Minicharts code is copied, so no licence
  file is bundled; add `LICENSE-minicharts.txt` if code is ever copied in.
- No music yet; no `cover.jpg` / `og.png` yet (cover is `cover.svg`).
