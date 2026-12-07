# Skill: felt-board question books
**When to use:** a scene made of soft felt pieces on a felt board that asks
the reader questions about itself (who, what, where, when, with what, how,
why, whose, how many, what colour, which one). Reference: `books/questions/`
("Who? What? Where?"); the first prototype is `books/preview/assets/js/felt.js`.

## Look
- Felt pieces with ragged fibre edges (turbulence + displacement filter),
  fibre speckle, a soft drop shadow.
- Every piece is layered and hand-sewn: a darker copy just under it (the cut
  thickness), a running stitch a few px inside the edge in a thread one shade
  darker, simple shapes overlapping (a cloud = several puffs, a tree crown =
  stitched circles).
- Faces live on their own `fb-face` layer with NO felt filter (the filter
  warps tiny features). Closed smiling eyes (two arcs), soft cheeks, a small
  smile, no stitch ring round the head. Dot eyes and warped mouths read as
  creepy.
- Colours: bright but soft felt colours; red (`#c8231e`) is reserved for the
  question tag and the arrow.

## Mechanics (stations, like `wherecat` page 1)
- One scene per page; the characters are on the board from the start.
- Each tap moves to the next station; after the last, back to the empty
  start (`data-st="-1"`). State is written onto EVERY layer copy of the shown
  picture (the engine splits a picture into one `<svg>` per depth layer) and
  never onto the next-page prerender (`.obj-prerender`); `tapkit.js` does both.
- A station: the question on the red felt tag at the TOP, the ANSWER as a
  white felt card at the BOTTOM of the picture, both on the top layer (over every
  piece, so it is never hidden), and a red felt arrow in the scene pointing
  at the answer.
- Everything that IS an answer (the robin, the five stars, the cake) is on
  the board from the first picture; stations only point at it. Pieces may
  still change for actions (a bucket tipped over, sprouts grown into flowers).
- Avoid sitting poses with folded legs (they read as creepy); let people
  stand.
  Optional `on` (pieces pressed on), `at` (poses: the sun rises for "When?",
  a child runs for "How?").
- Answers are 1-3 words and must be visible in the picture.

## Text page
- A 2-3 word title and a 1-3 sentence story that never changes. No
  instructions ("tap...") and no answers in the text: the picture answers.
- Must fit a phone (portrait, text page beside the picture).

## Rules learned
- Every SVG attribute needs a value: pictures are parsed as strict XML, a bare
  `data-felt-q` broke the whole page.
- Widths of the tag and answer words are estimated per character
  (`TAG_CHAR`, `ANS_CHAR`); long questions need a wider tag.
- Mix boys and girls fairly, and include pages with both; no names.
- Keep people simple and easy to read for children: one skin tone for
  everyone, ordinary clothes; the book does not try to show every
  background. Long hair falls as two side panels, never under the chin
  (it read as a beard).
- People stand on the floor: at a table or counter they stand BEHIND it
  (the cupboard hides their legs), never on top of it.
- Depth keys: `fb-board` -34 ... `fb-pieces` 20, `fb-face` 20.
