# Strange: a page that comes apart

Pages of a land, ground that changes, hidden corners, bent and turned floors, halls without an end, oddities, loose squares, instruments, the handheld, tunes, and effects on the picture.

Not here: jumps, lifts, loads, doors and switches ([moving](moving.md)), water, lamps and fog as weather ([water-light-sky](water-light-sky.md)), people such as Nell the mender, animals and finds ([life](life.md)), materials, sound and backdrops ([look-and-sound](look-and-sound.md)), the shape of a land ([lands](../lands.md)), pictures and checks (`tools/lands`).

**How to read the examples.** Paths start at `src/lands/kit/`. `at(col, row, ...)` comes from `place.js` and counts squares of 16 px from the upper left of the land. In the examples the first solid row is 16, so what stands on the floor is in row 15. All examples stand in `tests/lands/benches/guide-strange.js`, all recipes in `tests/lands/guide-strange-rooms.js`, and `tests/lands/guide-strange.test.mjs` plays them.

**What a square means.** Unless a part says otherwise, `x` is the middle of the square and `y` its lower edge, and a thing is as wide and high as `w` and `h` round that foot. "Free" means that the thing stays exactly on the lower edge of its square, whatever is under it. All others are set on the ground.

**Give an `id`** to everything that is kept. Without one the name is made from the room and its letter, or from the square, and moving the thing loses what was saved.

## Which one to take

| You want                                        | Take                                   | Not                                                 |
| ----------------------------------------------- | -------------------------------------- | --------------------------------------------------- |
| a large piece of ground that changes to and fro | [pages](#pages) and [change](#change)  | `put`, which repaints while she looks (12 to 45 ms) |
| a few squares that change once                  | [put](#put)                            | a page for every hole                               |
| something only the handheld shows               | [the old page](#the-old-page)          | a page of any other name                            |
| a secret behind solid rock                      | [veils](#veils)                        | a gate                                              |
| an opening for a small square                   | [hole](#hole)                          | `greatHole`, which is for the old road only         |
| a missing square, 16 px                         | [square](#square)                      | [big](#big), 80 px, which she rides                 |
| a timed way                                     | [keyhole](#keyhole)                    | `rings` with `seconds`, if she may not own the fork |
| a way that opens for good                       | [rings](#rings) or [outline](#outline) |                                                     |
| one tune opens something                        | [listener](#listener)                  | [sings](#sings), which wants notes in order         |
| something she can record                        | [humming](#humming)                    | [chime](#chime), which rings only when struck       |
| the picture wrong in one spot                   | [zone](#zone)                          | `look.screen`, which is for a whole land            |
| noise over a whole land                         | [snow](#snow)                          | snow that falls, see water-light-sky                |

## Pages and changing ground

### `pages`

Every room may have other versions of its squares, and the land says which one shows where. Two rooms that differ in anything but a few squares are two pages.

- In a room: `pages: { up: [{ at: [col, row], map }] }`. `at` counts from the room. A space in the map leaves the square as it is. Letters are not allowed there.
- In the land: `page(x, y, w, land)` gives the name of the page, `'now'` or nothing for the plain map. It is asked for every pixel column at half the height of each row, so it may be a line that runs through a square, but only an upright one. It has to be quick, and may read only `land.state`, `land.kept` and `w.time`.
- In the land: `ground(land, w)` sets the first values. It runs before the things stand, and again on every load. `start` is too late.
- In the land: `behind(name, w, land)` gives the page the handheld shows where `name` shows. Left out, it is `then` if any room of the land has such a page, else the same page.
- On a thing: `page: 'up'`, or a list of names. It is there, and moves, only while its own place shows such a page.
- In the look: `look.pages.up` replaces `materials`, `back` or `passes` for that page.

```js
ground: (land) => (land.state.up = false),
page: (x, y, w, land) => (land.state.up ? 'up' : 'now'),
```

Nothing is saved unless the value is in the land's `fresh` (then it is `land.kept`), or follows from a kept signal.

Surprises: a name nobody has drawn throws at the first look, not at the start. `?` and `,` are read from the plain map only. A strip narrower than a square inside one square may be missing from the picture though she can stand on it. A thing without `page` stays where it is when the ground under it rises, and ends inside rock. Only what falls by itself (she, loads, animals) is lifted.

When the page of a thing goes while something hangs on it:

- A plate and a pan let go, and with them their signal. A lever stays as she left it. What was wound or pressed for some seconds (`button`, `cord`, `keyhole`, `chime`) runs down meanwhile.
- A load in a niche or whatever else holds it goes and comes with that, and the signal of the niche is off as long.
- A load on her head stays with her. Carried over the border and set down, it belongs to both sides until it goes home; there it has its page or `era` again.
- Somebody who speaks stops in the middle. What they were about to give her is still owed, and they begin again when they are back.
- She falls from a ring, a cable or a rope. A ride that carries her stays until she has got out. If its end has closed meanwhile, it takes her back.
- A kind of your own says what ends with `leave(it, w)`, and with `runsOn: true` that it goes on.

### `change`

`w.change(land, values, options)` writes the values `page` reads, and takes care of whoever would end in rock. Never write such a value directly while she is in the land. It answers true once the change holds everywhere, so call it from `step` until it does.

```js
step(land, w) {
  const up = !!w.on(land, 'up')
  if (up !== land.state.up) w.change(land, { up }, { if: 'lift', up: 32 })
},
```

| Option  | Default  |                                                                                                                                                                                                                                                         |
| ------- | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `if`    | `'wait'` | `wait`: the place around her keeps its former page until she has left it. `lift`: she and loads rise onto the new ground in 0.25 s. `refuse`: nothing changes, the answer is false. `let`: nobody is asked. A function `(body) => ...` decides for each |
| `up`    | 16       | how many pixels `lift` may raise. Give 16 for every square the ground rises                                                                                                                                                                             |
| `aside` | 4        | how many pixels it may push to a side                                                                                                                                                                                                                   |
| `or`    |          | `'refuse'`: change nothing if lifting is not enough. Otherwise that place waits                                                                                                                                                                         |
| `room`  |          | `[cols, rows]` round her that wait, instead of all that would close                                                                                                                                                                                     |
| `check` | false    | only answers                                                                                                                                                                                                                                            |

`land.caught` lists who was in the way. She may be put on her knees. Whoever is on a ride, and what she carries, is not asked: if there is rock where the ride ends, it turns back. With reduced motion `lift` is at once.

### `put`

`w.plane.put(land, { at: [col, row], map, page, if, up, aside, check })` writes squares into a page for good. `at` counts from the land, not from the room. `page` is `'now'`, another name or a list of them.

```js
function crack(land, w) {
  if (!w.on(land, 'cracked') || land.state.cracked) return
  land.state.cracked = w.plane.put(land, { at: [col(3) + 20, 33], map: '....\n....\n....' })
}
```

- `if` is as above, but `wait` changes nothing at all and answers false: ask again in the next step.
- It is not saved. Use the same function for `ground` and for `step`, and let it ask a kept signal, as here.
- It sets no things, and throws if it reaches out of the land.
- In sight it costs 12 to 45 ms. For something that goes to and fro, or is larger than a door, take a page.

### Questions about the ground

`w.plane.pageAt(x, y, old)` name of the page, null outside. `filled(x, y0, y1, old)` rock in this column. `boards`, `wet`, `rope`, `sharp(x, y)` as they say. `landAt(x, y)`. `turned(map, quarters)` from `tiles.js` turns a map clockwise; on a quarter turn boards become ropes, and slopes that would hang become full squares. The sign `*` in a map is no square of this land: whatever lies below answers.

### The old page

`then: [{ at, map }]` in a room, written like any page. She sees and touches it only inside the window of the [handheld](#handheld), 80 by 72 px. `era: 'then'` on a thing: only there. `era: 'now'`: gone there. Things without `era` are on both.

```js
then: [{ at: [13, 16], map: '--------------' }],
```

It is real for her only: loads stay on the plain page unless they have `era: 'then'` or she carries them over. When she lets go inside rock, the window stays open until she is out. Put no old floor over a place from which she cannot come back; thorns wind her back to the last firm ground of the plain page.

### `veils`

`?` looks solid and lets her in. `,` is open but painted over until she has been in the `?` it touches. All hidden squares that touch, side by side or one above the other, are one veil and open together in a third of a second, with the event `secret`. It is kept for good.

- Three rows high, or two if she has to crawl.
- A letter among them is hidden too, and its thing is not painted before. A rope or a ladder right beside one of them is hidden with it, and so are boards, water and thorns with nothing but hidden squares and rock around them.
- From outside nothing at all shows that it is there, not even an edge.
- At least one `?` has to be where she can walk in. A `,` alone is an open place nobody can see into, for her as well.
- The name in the save is made of the place of the veil. Do not move it once somebody has played.
- Leave a sign outside: a print, a draught, a lamp that shines out of the rock.

Example: recipe 1.

## Floors

### `floor`

There is no ready part, but any kind can carry her on a line that is not made of squares: `floor(it, x, w)` gives a height, or null, for every column within `w / 2` of its middle.

```js
at(5, 15, { kind: bough, id: 'bough', w: 160, h: 48 }),
```

```js
const bough = {
  floor: (it, x) => it.y - 40 * Math.cos((x - it.x) / 60),
  floorAt: { kind: 'wood' },
```

| `floorAt` | Default |                                                               |
| --------- | ------- | ------------------------------------------------------------- |
| `kind`    |         | the sound of steps: `wood`, `stone`, `cloth`, `paper`         |
| `slip`    | 200     | px/s at which she slides where it is steep, or with Down held |
| `side`    | `'top'` | `'under'` holds only those who are turned over                |
| `firm`    | false   | it never moves: she may be wound back to it                   |
| `others`  | false   | holds loads and animals, never her                            |

`floorAt` may be a function `(it, w) => ({...})`. `landed(it, w, body, speed)` is called when somebody comes down on it.

She walks up to 1.5 px for each px along; steeper she slides. A floor may sink 3 px and rise 8 px in a step (a step is 1/120 s). Where two cross, Up and Down choose. Down, tapped, drops through. It holds from above only and is no wall and no roof. Loads rest on it where their middle is. A loose square does not, and animals are for you to try. It needs something to grow out of or hang from: draw that. More examples: a bending bough, a breathing belly, a chute, a vine in `benches/body.js`.

### `turn`

`w.turn(it, on)` turns her, a load or an animal over: it falls the other way from then on. Without `on` it takes the other side. What she carries is turned with her. With `{ room: true }` as a third argument she turns only where there is room for her, and the answer is false where there is none; otherwise she is freed from whatever is in her way. `h.turned` says which way she is; `sense(it)` from `body.js` is 1 or -1.

```js
use(it, w, h) {
  w.turn(h)
  return 'operate'
},
```

She falls to the roof above, so there has to be one, and a way back. Boards, ledges and `floor`s of the usual side do not hold her while she is turned. Not saved: whoever loads stands upright. If a floor turns together with her, change its `side` and `w.hero.turned` in the same step (`leaf` in `benches/body.js`).

## Places that look the same

### `shift`

`w.shift(dx, { also })` moves her and all that is hers by `dx` pixels in one step, and nobody can see it, if both places look alike. With it a hall has no end, or a door leads back into the same room.

```js
const period = 1280
function again(land, w) {
  const { x, y } = w.hero
  if (w.on(land, 'awake') || y < top + 640) return
  if (x > left + 2 * period) w.shift(-period)
  else if (x < left + period) w.shift(period)
}
```

- Call it from the `step` of the land, never of a thing.
- `dx` is a multiple of 16, or it throws. Set `look.repeats` to the period, a multiple of 256, so that ground and wall are painted the same. Their patterns close: over the last 112 px of a period they go over into the first, patch by patch.
- False, and nothing moves, while she rides, is wound back, hangs from something that stays, or if there is no room and no ground over there. Ask again in the next step.
- Loads she carries, squares that follow and sounds come along. A loose crate stays, unless it is named in `also`.
- She sees half a screen to each side, and more on a wide one: keep a whole stretch that looks the same on both sides of the line, with the same things in it. Three stretches are enough; she is always in the middle one.
- Levers in all stretches need the same signal, or she sees one change.
- `w.shifted` is how far she has been moved in all, `land.shifted` in this land: drift and patterns that must not jump add it.

Example: recipe 16.

## Oddities

Small things that are wrong with the page. One on a screen at most. All from `parts/oddities/`. Those with `sets` are mended for good: the signal is kept, and so is the thing. They need an `id`. None is solid but `selection`.

### `copies`

`oddities/copies.js`. The same thing several times, and all of them bow when she passes one. With `odd` one opens its eyes when she stands still, and E makes it pop.

```js
at(165, 15, copies({ id: 'mushrooms', of: 'mushroom', count: 4, odd: 3, sets: 'popped' })),
```

Square: middle of the row. As wide as `(count - 1) * gap + 26` px, 24 high; needs level ground all along.

| Option  | Default  |                                    |
| ------- | -------- | ---------------------------------- |
| `of`    | `'bush'` | `bush`, `mushroom`, `stone`        |
| `count` | 3        |                                    |
| `gap`   | 34       | pixels from one to the next        |
| `odd`   | 0        | which one is alive, 1 is the first |
| `sets`  |          | on for good once that one popped   |

### `lostPointer`

`oddities/fallen.js`. The arrow of a mouse in the grass. E pokes it, and it uses the thing whose `id` is in `clicks`, wherever in the land that is. 16 by 11 px, on the ground.

```js
at(172, 15, lostPointer({ id: 'pointer', clicks: 'lit' })),
at(176, 15, squareLamp({ id: 'lit', lit: false })),
```

Every fifth poke it is busy for 3 s. Not saved: what it clicked may be. The other thing needs a `use` that does not take hold of her: a lamp, a lever, a cord, not a keyhole or a boat.

### `loadingWell`

`oddities/fallen.js`. A well with eight dots that go round. It fills while she sits within 60 px, `takes` (6) seconds in all, and may be left in between. 50 by 32 px, on the ground. `sets`.

```js
at(182, 15, loadingWell({ id: 'well', takes: 3, sets: 'water' })),
```

### `selection`

`oddities/fallen.js`. A piece with a dashed line round it. E takes hold, it slides along with her square by square, E lets go and it is a step she can stand on. 48 by 32 px, on the ground.

```js
at(188, 15, selection({ id: 'picked' })),
```

| Option   | Default |                                           |
| -------- | ------- | ----------------------------------------- |
| `w`, `h` | 48, 32  | whole squares                             |
| `range`  | 96      | how far from its place it goes, in pixels |
| `paint`  | a hedge | `(b, w, h)`, your own piece               |

It climbs steps of one square, holds from above only, goes home after a while out of sight and is not saved. For a step that stays take a crate (moving) or an [outline](#outline).

### `tooltip`

`oddities/fallen.js`. The small yellow label that comes up when she has stood still by something for a second. Put it on the same square as that thing. `text` (`'untitled'`), `w` (32) and `h` (40) are the size of the thing, not of the label.

```js
at(194, 15, tooltip({ text: 'floor (1)' })),
```

### `squareLamp`

`oddities/light.js`. A lamp with square light; E lights it and puts it out. 12 by 42 px, on the ground. `size` (104) px of light, `lit` (true). Not saved, sets nothing. For a lamp that obeys a signal take `lamp` (water-light-sky).

### `gapFall`

`oddities/light.js`. A narrow waterfall with one dry square in it. 16 by 150 px, foot on the ground; `gap` (0.45) is how far down. It is painted only: no water, no push, no sound of its own to stand in. Its top has to come out of something, so make `h` reach the roof or a ledge.

```js
at(198, 15, gapFall()),
```

### `wrongShadow`

`oddities/shadows.js`. A bare post whose shadow is an arrow. `points` 1, -1, `'up'` or `'down'`. 14 by 38 px, on the ground, before a painted wall (`.`), not the open sky (`:`).

```js
at(205, 15, wrongShadow({ points: 'up' })),
```

### `catShadow`

`oddities/shadows.js`. The shadow of a cat without a cat. It strolls `range` (90) px to each side, flees when she runs, and curls up by her when she sits. 20 by 13 px, level ground, before a painted wall.

```js
at(210, 15, catShadow()),
```

### `oldMirror`

`oddities/shadows.js`. A standing mirror with her in it `late` (1) seconds late, in another place. 30 by 54 px, on the ground. `view` (`'room'`): `dusk`, `stars`, `sea`, `snow`, `page`, `room`, `eye`. The same names serve all parts here that have a `view`.

```js
at(217, 15, oldMirror({ view: 'snow' })),
```

### `lateTracks`

`oddities/shadows.js`. Ground on which her prints come `late` (1) seconds after her. `w` (160) px wide, level, `tone` the colour. The prints of the last 14 s stay.

```js
at(228, 15, lateTracks()),
```

### `gapDoor`

`oddities/signs.js`. A door that never opens, with a slit. E looks through it, and somebody looks back. With `to: [right, down]` in squares the camera shows that place for 2.4 s. 34 by 54 px, on the ground, against a wall. Sets nothing.

```js
at(245, 15, gapDoor({ view: 'sea', to: [30, 0] })),
```

### `slippedTile`

`oddities/signs.js`. A picture of tiles with one tile out of place; E pushes it back. 64 by 48 px, free, on a wall: four rows over the floor row is right. `sets`.

```js
at(250, 11, slippedTile({ id: 'tiles', sets: 'tiled' })),
```

### `swappedSign`

`oddities/signs.js`. A sign whose halves have changed places; E swaps them. 30 by 48 px, on the ground. `text` (`'THIS WAY'`), `points` (1) 1, -1 or 0 for no arrow, `sets`.

```js
at(256, 15, swappedSign({ id: 'sign', text: 'THE LAKE', points: -1, sets: 'read' })),
```

### `lostPicture`

`oddities/signs.js`. A picture that never arrived. E looks at it, and while she stays within 90 px it loads in 3.2 s. 40 by 32 px, free, on a wall. `view` (`'sea'`), `sets`.

```js
at(262, 11, lostPicture({ id: 'picture', view: 'snow', sets: 'arrived' })),
```

### `scrollbar`

`oddities/signs.js`. A picture longer than its frame; every E moves it down by one of `stops` (3), and at the bottom it `sets`. 57 by 56 px, free, on a wall. Your own drawing: `paint(b)`, 48 wide and `long` (168) high.

```js
at(268, 11, scrollbar({ id: 'scroll', sets: 'bottom' })),
```

### `stuckClock`

`oddities/signs.js`. A clock that ticks to and fro. She sits within 100 px for 2 s and it goes on. 26 by 26 px, free, on a wall. `sets`.

```js
at(275, 11, stuckClock({ id: 'clock', sets: 'struck' })),
```

### `stuckRain`

`oddities/stuck.js`. Rain that hangs in the air and falls only as far as she moves in it. `w` (26) by `h` (128) px, foot on the ground, under open sky or a dripping roof. It is painted only and wets nothing.

```js
at(235, 15, stuckRain()),
```

### `stuckBird`

`oddities/stuck.js`. A bird that does the same two things. She sits within 110 px for 1.4 s and it flies away for good. 14 by 13 px, on the ground, open air above. `sets`.

```js
at(285, 15, stuckBird({ id: 'bird', sets: 'flown' })),
```

### `sameLeaf`

`oddities/stuck.js`. The same leaf falls every `every` (8) seconds from `h` (110) px up. 18 px wide, foot on the ground, something above to fall from.

```js
at(292, 15, sameLeaf()),
```

## Loose squares

### `square`

`parts/squares/square.js`. A square of the page that has run off. She sits down (Down) within 240 px and it comes, or she plays `homeward` within 400 px. From then on it follows her, can be lifted with E, stood on, thrown, and leaps into its hole when that is within 104 px. 16 by 16 px, on the ground.

```js
at(124, 15, square({ id: 'moss', from: 'grass', home: 'gap' })),
at(134, 13, hole({ id: 'gap', keep: 'whole', view: 'stars' })),
```

| Option    | Default    |                                                                                                                                  |
| --------- | ---------- | -------------------------------------------------------------------------------------------------------------------------------- |
| `art`     |            | one of the sixty-four in `src/lands/squares/list.js`, such as `'marsh-2'`. Gives picture, habits and hole. An unknown one throws |
| `id`      |            | needed without `art`                                                                                                             |
| `from`    | `'ground'` | `ground grass brick water sea night snow window fire coin wheat dusk gold blank letter:W`                                        |
| `home`    |            | the `id` of its hole, `'land/id'` in another land                                                                                |
| `roam`    | 40         | pixels it potters about; 0: it stays                                                                                             |
| `place`   |            | `(w, it) => [x, y]` holds it on something that moves until she has it                                                            |
| `runsOff` |            | `{ way: 1, speed: 230 }`: it only runs that way, faster than she (196 px/s), until it is stopped                                 |
| `tame`    | false      | comes without her sitting                                                                                                        |
| `trust`   |            | signals or `(w, it) => bool`: until then it never comes, and with `place` it does not run away either                            |
| `note`    | its own    | 0 to 4                                                                                                                           |

Sets `square:<art>` once she has it, `home:<art>` once it is home; both are for the whole world. Without `art` only its hole remembers. With `art` it follows her into other lands and through a saved game (`with:<art>`), without `art` it does neither.

It goes on doing its work: `fire` is hot light, `window` light, `night` dark, `water` pours. It keeps 92 px from her when she runs. It leaps through walls, so do not hang a hole within 104 px of a place she should not solve it from.

To ask: `squareAt(w, x, y, from)` from `square.js` finds one that lies or is carried near a place, `isWithHer(w, art)` and `deliver(w, art)` are in `parts/squares/company.js`.

Each of the sixty-four is in one place only. If you move one, change `src/lands/squares/list.js` too.

### `hole`

`parts/squares/hole.js`. The clean cut a square is missing from. Free: it lies exactly on its square of the grid. In a map a letter is open air, so to cut it into a wall put the letter beside the wall and move it with `dx: 16` or `dy: 16`.

| Option   | Default  |                                                                 |
| -------- | -------- | --------------------------------------------------------------- |
| `art`    |          | takes that one of the sixty-four; its `id` is then `hole-<art>` |
| `id`     |          | needed without `art`; takes the square whose `home` it is       |
| `keep`   |          | a signal, on for good once the square is back                   |
| `when`   |          | until then there is no hole                                     |
| `solid`  | false    | filled it can be stood on                                       |
| `turned` | false    | missing from a ceiling: takes only a square that is turned over |
| `view`   | `'dusk'` | what is behind the page                                         |
| `size`   | 16       | pixels. Larger ones are for the eye; no small square fills them |
| `place`  |          | `(w, it) => [x, y]` holds it on something that moves            |

Something that mends waits for `home:<art>` or for the signal of `keep`. The hole has to be awake (within 900 by 620 px of her). Nobody mends for her: Nell the mender only talks, see life.

### `big`

`parts/squares/big.js`. A great square, 80 by 80 px, that she sits down on (E, "Sit on it"), and that flies home with her. It floats 10 px over the lower edge of its square, whose middle is its middle. It is a solid box until it has gone. After 1 s E takes her to the last 600 px.

| Option   | Default            |                                                                                   |
| -------- | ------------------ | --------------------------------------------------------------------------------- |
| `art`    |                    | one of the eight in `src/lands/squares/list.js`, by its land. Gives all below     |
| `to`     | from `art`         | `[[x, y], ...]` the corners of its way, world pixels, its middle                  |
| `home`   | from `art`         | `{ x, y }` middle of the lower edge of its hole, world pixels                     |
| `speed`  | 900                | px/s in open sky and rock; past rooms never over 620                              |
| `off`    | ground below       | `{ x, y }` where she steps down                                                   |
| `sets`   | `road/home-<land>` | on for good                                                                       |
| `when`   |                    | until then it only jolts                                                          |
| `round`  |                    | `{ until, to }`: it flies that round and brings her back until the signals are on |
| `turned` | false              | she hangs below it, and is turned back before the last corner                     |
| `face`   |                    | `(b, w, h)`, needed without `art`                                                 |
| `gap`    | from `art`         | `[column, row]` 0 to 4: the corner that is missing                                |

Its `id` is `'big'` unless you give one: two in one land need two. It flies through walls behind the furniture; no path has to be open. End `to` above or beside `home`, with ground below for her. Do not put anything she needs under it.

`greatHole({ art })` (`great-hole.js`), `gold()` and `allHome(w)` (`gold.js`) are made for the old road and stand there already. In a land put a `hole({ id, size: 80 })` where `home` is: the piece closes it. Or draw the landmark with the piece missing.

Example: recipe 13.

## The four instruments

All from `parts/instruments/index.js`. Each needs what she has found: `item:key`, `item:fork`, `item:lens`, `item:ink`. Without it E still answers ("Try", "Tap", "Look", "Touch") and shows that something is missing. All work with a load on her head. All take

| Option     |                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `on`, `at` | the `id` of another thing of the land and `[dx, dy]` px from its foot, or `(host) => [dx, dy]`: it goes where that goes |
| `when`     | it answers only while this holds                                                                                        |

### `keyhole`

A brass plate she winds in 0.9 s (three turns). Then a signal is on until it has run down. Its square is the floor she stands on, not the plate, which is 10 by 12 px and sits `up` (14) px over it. It needs a wall or a thing behind it.

```js
at(44, 15, keyhole({ id: 'plate', sets: 'running', seconds: 6 })),
```

| Option    | Default |                                                           |
| --------- | ------- | --------------------------------------------------------- |
| `sets`    |         | on while it runs                                          |
| `seconds` | 40      | from the end of the winding. She runs 12 squares a second |
| `keep`    | false   | wound once is wound for good                              |
| `again`   | true    | winding fills it up while it runs                         |
| `onWound` |         | `(it, w)`                                                 |

Left, right, down or jump while winding let it run back. The time that is left is not saved.

### `rings`

Five dashes round something that hums. She strikes the fork, and 1.4 s later it gives way.

```js
at(50, 15, rings({ id: 'jar', of: 'glass', sets: 'jar-open' })),
```

| Option         | Default      |                                                    |
| -------------- | ------------ | -------------------------------------------------- |
| `of`           | `'glass'`    | see below                                          |
| `ends`         | `'shatters'` | `'slides'`: a jar slides off what it covers        |
| `sets`         |              | on once it has given way                           |
| `seconds`      | 0            | silent again after so many, and can be struck anew |
| `keep`         | `!seconds`   | for good                                           |
| `wide`, `tall` | below        | pixels                                             |
| `to`           |              | for a wire: where it leads, `[cols, rows]`         |
| `by`           |              | a signal after which it is open by itself          |
| `onHum`        |              | `(it, w)`                                          |

| `of`      | Size    | Stands                   | Looks like                                                             |
| --------- | ------- | ------------------------ | ---------------------------------------------------------------------- |
| `glass`   | 20 x 30 | on the ground            | a bell jar                                                             |
| `pane`    | 34 x 42 | on the ground, or `free` | a clouded window, clear afterwards                                     |
| `crystal` | 28 x 28 | on the ground            | only the dashes: put `lamp({ look: 'crystal', when })` or `glow` there |
| `wire`    | 16 x 16 | free, 10 px up           | the end of a wire                                                      |
| `wall`    | 28 x 28 | free, 10 px up           | only the dashes: open the wall yourself with [put](#put)               |

Nothing of it is solid. What lies under a jar can be taken through the glass unless it has `when`.

### `lensRing`

An empty ring on three feet. She sets the lens in it with E and the light that reaches it goes on as a beam. Short E: next notch. E held with Up or Down: turn. 20 by 42 px, on the ground.

```js
at(56, 15, lamp({ look: 'storm' })),
at(59, 15, lensRing({ id: 'ring', aim: 'right', sets: 'shines' })),
```

| Option      | Default   |                                                                              |
| ----------- | --------- | ---------------------------------------------------------------------------- |
| `aim`       | `'right'` | `left`, `right`, `up`, `down`, degrees (90 is down) or `[dx, dy]` in squares |
| `turns`     |           | a list of these, or of `{ aim, sets }`, from top to bottom                   |
| `first`     | 0         | the notch it starts at                                                       |
| `light`     | `'lamp'`  | `'sky'`: the evening itself; say with `when` at what hour                    |
| `sets`      |           | on while a beam comes out. It says nothing about where the beam arrives      |
| `keep`      | false     | `sets` is on for good after the first time                                   |
| `keepGlass` | true      | the lens stays in it, also in the save                                       |
| `loose`     | false     | she may take it out                                                          |
| `eye`       | 32        | height of the ring over its foot: two rows up                                |
| `wide`      | 24        | px of the beam                                                               |
| `long`      | 100       | squares of the beam                                                          |
| `stops`     | `'all'`   | `'rock'`: lifts, gates and crates let it through                             |
| `look`      | `'stand'` | `'bare'`: without feet, for the end of an arm                                |

A lamp must reach the ring: within its radius and an eighth more. The notch is not saved, the lens is.

A beam calls `hear(it, w, { name: 'beam' })` on what it touches; the kit has nothing that listens to it, so write a kind as in recipe 7. `beamAt(w, x, y)` answers whether a beam lies over a place. `beam({...})` makes one without a ring, `turnBeam` moves it.

### `outline`

Something that is only a white line until she pours ink into the small ring on it. The ink runs along the line, colour runs outwards from the ring behind it (in a chain of `joins` from the ring she used), and 1.2 s later it is there for good. Its square is where the foot of the drawing is, all else is in pixels from there, up is negative.

```js
at(
  72,
  15,
  outline({
    id: 'table',
    lines: [[[-24, 0], [-24, -40], [24, -40], [24, 0]]],
    ring: [24, -18],
    solid: [[-24, 24, -40]],
    sets: 'table',
  }),
),
```

| Option    | Default          |                                                                                                                                                    |
| --------- | ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `lines`   |                  | `[[[x, y], ...], ...]`. Leave a line open where a gap is                                                                                           |
| `ring`    |                  | `[x, y]` where ink goes in, within 34 px of where she can stand. Without one only through a join                                                   |
| `solid`   |                  | `[[left, right, top], ...]` to stand on. Always boards: open from below and from the sides                                                         |
| `becomes` | a filled drawing | `{ paint, light }`, or the `id` of a thing that is there only from then on                                                                         |
| `tone`    | `'#3d4f6e'`      | the colour of the filled drawing                                                                                                                   |
| `sets`    |                  | a signal                                                                                                                                           |
| `keep`    | true             | saved                                                                                                                                              |
| `back`    | false            | E takes the ink out again                                                                                                                          |
| `gaps`    |                  | `[{ at: [x, y], wide: 1, way: [0, 1], shut }]`: the ink runs out there, unless something as wide in squares lies in it, or the signal `shut` is on |
| `joins`   |                  | `[{ to: 'id', open }]`: the ink runs on into those outlines                                                                                        |
| `ink`     | `item:ink`       | `(w, it) => bool`                                                                                                                                  |
| `onReal`  |                  | `(it, w)`                                                                                                                                          |
| `dries`   | 8                | seconds until a blot is gone                                                                                                                       |

It cannot be a wall. For rock that comes from ink, use `sets` and [put](#put). `pour(it, w)` and `drain(it, w)` do the same without her. If ink comes from something else than the bottle, spread `outlined` into a kind of its own with another `prompt` and `use`. A shelf 40 px up can be reached with a jump from the floor (63 px), 64 px cannot.

## The handheld, tapes and tunes

### `handheld`

She finds it as a gift (`gift({ gear: 'handheld' })`, life). It works in lands only.

| She presses                 | What happens                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| E, short                    | plays the chosen cartridge, heard 260 px far                                                                                                                |
| E, held                     | the window: 80 by 72 px of [the old page](#the-old-page), real while she holds it. She walks at half speed and cannot jump; Jump uses what is in the window |
| E held, Up or Down          | another cartridge                                                                                                                                           |
| Down, then E held for 1.3 s | records the loudest sound within 190 px, and that is the chosen cartridge. If there is none, 2.6 s later: `silence`                                         |

A thing within reach takes E first. So put nothing with E where she should look, play or record. `w.hero.old` is true while she is on the old page, `w.gear.tools.handheld.sees(x, y)` whether the window covers a place, `.chosen()` the call it would play. Saved: `recorded:<name>`, one at a time in the list.

What can be recorded: [humming](#humming), any thing with `sound: 'name'`, any kind with `hum(it, w)`, and what was called out a moment ago with `w.call`.

### Tunes

`tunes.js`. The five cartridges are `evergreen`, `tide`, `ember`, `amethyst`, `starlight`; `lullaby`, `homeward`, `errand`, `nightwatch` are only on tapes and in things, `clockwork/tune` and `clockwork/tune-back` (the same from its end) come out of a barrel. Called out, a tune is `tune:<name>`, and lasts about 2.9 s. Parts take the bare name. Any other word (`bell`, `croak`) is a sound, not a tune. `homeward` calls loose squares. `callOf(name)`, `notesOf(call)`, `lengthOf(call)`, `colorOf(call)`.

### `tape`

`parts/tapes/tape.js`. A cartridge in the grass, taken by touching it. 12 by 14 px, on the ground. `tune` is the only option. Saved as `tape:<tune>` for the whole world, so each tune needs one tape only.

```js
at(84, 15, tape({ tune: 'tide' })),
```

### `listener`

`parts/tapes/listener.js`. Opens when it hears one sound to its end. Touched, it hums the first two notes, and leaves E to her handheld for 5 s.

```js
at(90, 15, listener({ id: 'flower', tune: 'tide', sets: 'bloomed' })),
```

| Option    | Default    |                                         |
| --------- | ---------- | --------------------------------------- |
| `tune`    |            | a tune, or any sound that is called out |
| `look`    | `'flower'` | below                                   |
| `sets`    |            | on once it is open                      |
| `keep`    | true       | stays open for good, needs an `id`      |
| `seconds` | 8          | seconds it is open without `keep`       |
| `faces`   | 1          | 1 or -1, for `horn`, `shell`, `cone`    |

Sizes in px, all on the ground: `flower` 22 x 44, `face` 44 x 50, `box` 24 x 16, `door` 20 x 48, `horn` 24 x 44, `shell` 28 x 32, `cone` 24 x 48. Only `door` is solid, 56 px high: put it in an opening three rows high. It never shuts on her. Within 260 px of her, or as far as the sound was called.

### `humming`

`parts/tapes/humming.js`. Something with a sound of its own that she can record. E hushes it for 3 s, which is the way to lose a recording: sit down first, then hold E.

```js
at(98, 15, humming({ sound: 'croak', look: 'frog', id: 'frog' })),
```

| Option    | Default    |                                                                                                                              |
| --------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------- |
| `sound`   |            | a tune or any word                                                                                                           |
| `look`    | `'engine'` | `engine` 34 x 32, `hive` 24 x 34 (hangs from the roof: put it in the highest open row), `gramophone` 30 x 40, `frog` 22 x 14 |
| `every`   | 2.4        | seconds                                                                                                                      |
| `carries` | 0          | px that listeners hear it by themselves; 0: only she does                                                                    |
| `when`    |            | it runs only while this holds                                                                                                |

### `chime`

`parts/tapes/chime.js`. A bell for E, or for whatever she throws at it. Always calls `bell`.

```js
at(104, 15, chime({ id: 'bell', note: 2, sets: 'rung', seconds: 6 })),
```

| Option    | Default  |                                                                   |
| --------- | -------- | ----------------------------------------------------------------- |
| `look`    | `'bell'` | `bell` 26 x 44, `gong` 44 x 46, `triangle` 24 x 36, on the ground |
| `note`    | 0        | 0 to 4                                                            |
| `range`   | 260      | px                                                                |
| `sets`    |          | on for so many `seconds`                                          |
| `seconds` | 2        |                                                                   |
| `heed`    | `[]`     | calls that ring it too, such as `['bell']`                        |

### `echo`

`parts/tapes/echo.js`. A shell that says again what it heard, `delay` (1.4) s later and `range` (420) px far. Shells pass a sound on and never back. E brings back the last one. 34 by 40 px, on the ground. With it a tune reaches a listener farther than 260 px.

```js
at(110, 15, echo({ id: 'shell' })),
```

### `sings`

`parts/tapes/sings.js`. Several voices in a row; E sounds the nearest one. The right order sets a signal.

```js
at(116, 15, sings({ id: 'glasses', order: [0, 2, 4], songs: { sung: [4, 2, 0] }, keep: true })),
```

| Option    | Default     |                                                                                |
| --------- | ----------- | ------------------------------------------------------------------------------ |
| `order`   |             | the note of each voice from left to right, 0 to 4. `[]`: others sing, see `to` |
| `songs`   |             | `{ signal: [notes] }`                                                          |
| `look`    | `'glasses'` | `glasses` 20 px apart, `pipes` 18, `lamps` 24                                  |
| `gap`     | by look     | px between voices                                                              |
| `keep`    | false       | the signal is on for good                                                      |
| `seconds` |             | seconds until it is off                                                        |
| `to`      |             | a call whose `note` counts, for voices that stand elsewhere                    |
| `ears`    | 700         | px it hears that call from                                                     |
| `pause`   | 3           | seconds of silence after which it answers                                      |
| `does`    |             | `(name, it, w)`, name null for a wrong one                                     |

Its square is the middle of the row. How many notes were right is counted by `judge(songs, sung)` in the same file, for a part of your own. It answers 0.8 s after as many notes as the song has, and shows with small lights how many were in their place.

### `bygone`

`parts/tapes/bygone.js`. Somebody who lived here, on the old page only. 16 by 38 px, on the ground of the old page.

```js
at(150, 15, bygone({ walk: 50, does: 'sweep', coat: 1 })),
```

`walk` (60) px to each side, `does` (`'stroll'`, `sweep`, `carry`), `coat` (0) 0 to 3, `notices` (false): stands and looks at her, and is closer the next time. One in a land at most.

## Effects on the picture

From `screen/effects.js`. They change what is seen, never what is there. Three places to use them:

```js
at(305, 15, zone({ w: 160, h: 96, effects: [ripple({ reach: 2 })] })),
```

- [`zone`](#zone), a thing, for a part of a room.
- `look.screen = (scene) => [...]` for a whole land. `scene` has `land`, `w`, `g`. Give `area` to keep it to a room.
- `screen: (it, w) => [...]` on a kind.

Every effect takes `area` (`{ left, top, right, bottom }` or `{ x, y, radius }` in world pixels), `strength` (0 to 1) and `id` (only if one owner lists the same effect twice). Coming, going and every change of `strength` take 0.55 s by themselves. The list may be made new every frame.

She is drawn on a sheet of her own and is never touched, except that [late](#late) and [trails](#trails) show her too.

[mosaic](#mosaic), [snow](#snow), [smear](#smear) and [tear](#tear) are large: if they cover more than a quarter of the picture only one of them shows, and the next waits until it has gone. One effect at a time is enough for the eye too. `snow`, `tones`, `missing` and `swapped` go through the graphics chip together, so several of them cost little more than one. Without a chip they are rougher, tints and ready-made noise, and take a third of the time; fog and mosaic take about 3 ms.

"Calm" below is reduced motion (`w.reduced`), and `--calm` in `tools/lands/shoot.mjs`.

### `zone`

`screen/zone.js`. A thing without a picture: effects in an area `w` (96) wide and `h` (96) high over its foot. `round: true`: a circle as wide as `w`. `when`: it comes and goes with a signal.

### `tear`

Rows slide sideways. `reach` (12) px, `band` (16) px high, `share` (0.4) of the bands, `crawl` (5) px/s. Up to `reach` 6 a room can still be played in; above that it is for a moment or for the edge. Calm: the bands stand still, moved aside.

### `ripple`

The picture sways as under water. `reach` (3) px, `wave` (46) px, `speed` (1.1). 2 for a place she stays in. Calm: bent, but still.

### `smear`

Columns run down like wet paint. `reach` (44) px, `share` (0.5). Not over ground she has to judge: it hides ledges. Calm: still.

### `mirror`

Below `at` (a height in the world; without it the middle of the area) everything shows what is above. `dim` (0.22). Nothing to stand on may lie in the lower half. Calm: the same, still.

### `shuffled`

Rows in the wrong order. `band` (16) px, `every` (1.6) s two change places. She cannot read ground in it: walls and pictures only. Calm: one order that stays.

### `rush`

The whole picture runs past sideways like a tape, for the moment in which the place changes. `by` px so far, to the right, and `speed` in px/s: from 480 on it is drawn as streaks. End with `by: 0`, and everything is where it belongs. Calm: do without it and let the picture fade, as `src/lands/road/winding.js` does.

### `trails`

What moves leaves `count` (3) pictures behind, `every` (0.13) s apart. Fits any room. Calm: one faint copy of her that stands where she was a step ago.

### `late`

This part shows what was there `by` (0.5) s ago, with her in it. For mirrors, windows and screens in a room, not for ground. Calm: it shows what is there now.

### `elsewhere`

Shows the part of the picture whose middle foot is at `from: { x, y }`. That place has to be on the screen; when it is not, the last picture stays. For a place that is far take [`small`](look-and-sound.md#small).

### `mosaic`

Coarse blocks that lamps make sharp.

| Option     | Default  |                                                     |
| ---------- | -------- | --------------------------------------------------- |
| `coarsest` | 16       | px of a block in the dark, 32 at most               |
| `her`      | 36       | px she sees by herself; 0: not at all               |
| `shift`    | `[0, 0]` | moves the grid                                      |
| `clear`    | `[]`     | things that stay sharp                              |
| `grain`    |          | `(x, y, w) => 1 to 32` decides instead of the lamps |

`grain(w, x, y, options)` from `screen/mosaic.js` answers how coarse a place is, for rules. At 16 a floor can be read, a ledge of one row cannot; at 32 only rooms whose ground is made of blocks of two squares. Calm: the same, it does not move.

### `snow`

A dead channel: everything painted brighter than `cut` is noise that stays, the rest is noise that drifts. Ground can only be seen by that.

| Option                  | Default  |                                                                                                                    |
| ----------------------- | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `cut`                   | 0.3      | 0 to 1                                                                                                             |
| `drift`                 | 11       | px/s down, or `[across, down]`                                                                                     |
| `grain`                 | 2        | px, or `[wide, high]`                                                                                              |
| `hush`                  | 0        | 0 to 1: so much of the ground is gone from the picture. Only what lives stays to be seen. `w.quiet` is made for it |
| `clear`                 | `[]`     | up to 12 circles `{ x, y, r }` and 16 plots `{ left, top, right, bottom }` without snow                            |
| `fray`                  | 0        | px by which the edge of a plot is frayed                                                                           |
| `shade`                 | 0        | 0 to 1: light and shade of the picture as more or fewer light grains; from `bright` on it comes out plain          |
| `stays`                 | 0        | 0 to 1: how much of that is left in the air while the ground is hushed                                             |
| `written`               | 1        | 0 to 1: a new picture is written from top to bottom                                                                |
| `tones`                 | `living` | the two colours of what lives                                                                                      |
| `air`, `ground`, `life` | blues    | colours                                                                                                            |

The land has to be painted for it: ground lighter than the wall, with a bright edge on every open side (`chalk` in `benches/screen.js`). With the usual dark earth only the edges of the ground are left. Living things are painted with `alive(w, h, paint)` from `screen/alive.js`, which gives `(ctx, x, y, dir)`. Calm: nothing drifts, ground and life are flat and lighter, and `hush` has no use.

### `fogfield`

Fog she sees `sight` squares through. Lamps open it.

| Option           | Default |                                                                                                      |
| ---------------- | ------- | ---------------------------------------------------------------------------------------------------- |
| `sight`          | 9       | squares that are clear                                                                               |
| `full`           | 17      | squares from which there is nothing but fog                                                          |
| `surface`        |         | world height, or `(x) => y`: above it the air is clear                                               |
| `clear`          | `[]`    | `{ x, y, r }` places without fog, or `(w) => [...]`                                                  |
| `edge`           | 0       | px in which it begins at the sides of its area; 0 is a wall of fog                                   |
| `ground`, `foot` | none, 0 | `(x) => y` the ground it lies on: it ends within `foot` px below that line and leaves the rock alone |
| `thick`          | 0.96    | 0 to 1                                                                                               |
| `drift`          | 5       | px/s                                                                                                 |
| `tones`          | blues   | three colours                                                                                        |

Not under `sight` 4: she runs 12 squares a second. A leap into it needs a lamp on the other side. Calm: it lies still.

### `tones`

The picture in a few inks. `inks` darkest first, up to eight, `dots` (1) how much is dotted between them, `lift` (0.62). Ready ones: `fourTones()` the green of the handheld, `blueprint()` white on blue, `paper()` black and white. For a whole land, or a window. With `paper` thin ledges get lost among the dots; look at it. Calm: the same.

### `missing`

One family of colours is gone: `hue` (`'warm'`), `green`, `blue`, `violet`. Harmless at any strength, but never let a colour be the only sign of danger there. Calm: the same.

### `swapped`

Red, green and blue in another order: `order` (`'bgr'`), `grb`, `gbr`, `brg`, `rbg`. Water becomes orange, thorns may look like grass. Calm: the same.

## Recipes

Each is one room of 40 by 20 squares. Only the rows that matter are written: the walls of the first line go on up to the roof, below the last line all is rock, and that last line is row 16, the floor, unless `last` says otherwise. In your land write all twenty rows. `land: {...}` belongs into the definition of the land. The rooms lie in the second row of rooms of their land, so `col(3) + 20, 33` is square 20, 13 of the fourth room. Behind most of them lies a `find`, so that there is something to go for.

### 1. A hidden corner

She walks into the wall on the right.

```js
const hidden = {
  map: `
#..............................#########
#..............................?,,,,,###
#..............................?,,,,,###
#..............................?,,,s,###
########################################
`,
  things: { s: find({ id: 'button', look: 'button', way: 'take', name: 'a coat button' }) },
}
```

### 2. A bridge that was there once

She holds E and walks over. If she lets go she falls into the thorns and is wound back. Needs the handheld.

```js
const bridge = {
  last: 18,
  map: `
#...n.................................s#
#############..............#############
#############..............#############
#############^^^^^^^^^^^^^^#############
`,
  then: [{ at: [13, 16], map: '--------------' }],
  things: { n: bygone({ walk: 40 }), s: find({ id: 'shell', way: 'take', name: 'a shell' }) },
}
```

### 3. A lever that turns the room to another page

The ground on the right rises two squares, with her, the crate and a lamp that is only there then. From it the ledge can be reached. The lever stands outside what rises, or it would be buried.

```js
const rising = {
  map: `
#......................................#
#......................................#
#............................###########
#............................###########
#...............m............###########
#............................###########
#....l.............c.........###########
########################################
`,
  pages: { up: [{ at: [12, 14], map: '#################\n#################' }] },
  things: {
    l: lever({ id: 'raise', sets: 'up' }),
    c: crate({ id: 'box' }),
    m: { ...lamp({ look: 'mushroom' }), id: 'glow', page: 'up' },
  },
  land: {
    ground: (land) => (land.state.up = false),
    page: (x, y, w, land) => (land.state.up ? 'up' : 'now'),
    step(land, w) {
      const up = !!w.on(land, 'up')
      if (up !== land.state.up) w.change(land, { up }, { if: 'lift', up: 32 })
    },
  },
}
```

### 4. A wall that opens for good

The fork sets a kept signal, and one function opens the wall in `ground` after loading and in `step` when it happens.

```js
function crack(land, w) {
  if (!w.on(land, 'cracked') || land.state.cracked) return
  land.state.cracked = w.plane.put(land, { at: [col(3) + 20, 33], map: '....\n....\n....' })
}

const cracked = {
  map: `
#...................####...............#
#...................####...............#
#..................r####..............s#
########################################
`,
  things: {
    r: rings({ id: 'hums', of: 'wall', sets: 'cracked', keep: true, dx: 12 }),
    s: find({ id: 'bolt', way: 'take', name: 'a bolt' }),
  },
  land: { ground: crack, step: crack },
}
```

### 5. A square that belongs into the wall

She sits, it comes, she walks to the wall, it leaps in and the gate opens. The hole is four rows over her feet: near enough for a leap.

```js
const missing = {
  map: `
#.........................##...........#
#........................h##...........#
#.........................##...........#
#......................................#
#......................................#
#.......q..................g..........s#
########################################
`,
  things: {
    q: square({ id: 'brick', from: 'brick', home: 'notch' }),
    h: hole({ id: 'notch', keep: 'mended', dx: 16 }),
    g: gate({ id: 'mended-gate', when: 'mended' }),
    s: find({ id: 'spoon', way: 'take', name: 'a spoon' }),
  },
}
```

### 6. A step in ink

From the floor the ledge is five squares up. The step is two.

```js
const drawn = {
  map: `
#..............................s.......#
#..........................#############
#..........................#############
#..........................#############
#..........................#############
#........................o.#############
########################################
`,
  things: {
    o: outline({
      id: 'step',
      lines: [
        [
          [-24, 0],
          [-24, -32],
          [24, -32],
          [24, 0],
        ],
      ],
      ring: [-24, -16],
      solid: [[-24, 24, -32]],
    }),
    s: find({ id: 'stamp', way: 'take', name: 'a stamp' }),
  },
}
```

### 7. Lamp, lens and something that waits for light

The ring looks up first; E turns it. The eye is a kind of your own, eight lines.

```js
const eye = {
  hear(it, w, { name }) {
    if (name === 'beam') w.set(it.land, it.sets, true, true)
  },
  paint(it, b, w) {
    b.d(ink, it.x - 7, it.y - 40, 14, 40)
    b.disk(w.on(it.land, it.sets) ? '#ffcc87' : '#555073', it.x, it.y - 32, 5)
  },
}

const beamed = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#.....l.r..............e....g.........s#
########################################
`,
  things: {
    l: lamp({ look: 'storm' }),
    r: lensRing({ id: 'glass', turns: ['up', 'right'] }),
    e: { kind: eye, id: 'eye', w: 14, h: 40, sets: 'seen' },
    g: gate({ id: 'seen-gate', when: 'seen' }),
    s: find({ id: 'marble', way: 'take', name: 'a marble' }),
  },
}
```

### 8. A gate on a spring

Five seconds for 24 squares, she needs two. The lever behind it holds the gate for good, so that she can never be shut in. Always give a timed gate one.

```js
const wound = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#....k......................g..l.......#
########################################
`,
  things: {
    k: keyhole({ id: 'winder', sets: 'wound', seconds: 5 }),
    g: gate({ id: 'wound-gate', when: (w, it) => w.on(it.land, 'wound') || w.on(it.land, 'stays') }),
    l: lever({ id: 'stay-open', sets: 'stays', keep: true }),
  },
}
```

### 9. A door that wants to hear a frog

She sits by the frog, holds E, walks to the door and taps E. Needs the handheld. A door within reach takes the E for itself and only hums, so she plays from a few squares away.

```js
const croaked = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#.......f...................d.........s#
########################################
`,
  things: {
    f: humming({ sound: 'croak', look: 'frog', id: 'toad' }),
    d: listener({ id: 'ear', tune: 'croak', look: 'door' }),
    s: find({ id: 'whistle', look: 'bell', way: 'take', name: 'a small bell' }),
  },
}
```

### 10. A tune from the grass

The tape lies on the way to the flower that wants it. Needs the handheld.

```js
const bloomed = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#......t.............f......g.........s#
########################################
`,
  things: {
    t: tape({ tune: 'lullaby' }),
    f: listener({ id: 'lily', tune: 'lullaby', sets: 'open' }),
    g: gate({ id: 'open-gate', when: 'open' }),
    s: find({ id: 'feather', way: 'take', name: 'a feather' }),
  },
}
```

### 11. Three notes in the right order

High, low, middle. She has to learn the order somewhere: on a page to read, or in a picture on a wall. After a full round small lights say how many notes were in their place, so it can also be found by trying.

```js
const chord = {
  map: `
#...........................#..........#
#...........................#..........#
#...........................#..........#
#...........................#..........#
#......................................#
#......................................#
#........c..................g.........s#
########################################
`,
  things: {
    c: sings({ id: 'pipes', look: 'pipes', order: [0, 2, 4], songs: { chord: [4, 0, 2] }, keep: true }),
    g: gate({ id: 'chord-gate', when: 'chord' }),
    s: find({ id: 'thimble', way: 'take', name: 'a thimble' }),
  },
}
```

### 12. A doorway that is only sharp in light

Without a lamp near it, the small opening is lost in the coarse picture and is rock. She carries the lantern there. `w.change` with the usual `wait` lets her through if the light goes while she is inside.

```js
const blurred = {
  map: `
#...................####...............#
#...................####...............#
#...................####...............#
#......................................#
#......................................#
#.....l...............................s#
########################################
`,
  pages: { coarse: [{ at: [20, 13], map: '####\n####\n####' }] },
  things: { l: lantern({ id: 'light' }), s: find({ id: 'tooth', way: 'take', name: 'a tooth' }) },
  land: {
    ground: (land) => (land.state.sharp = false),
    page: (x, y, w, land) => (land.state.sharp ? 'now' : 'coarse'),
    step(land, w) {
      const sharp = w.lit(land.left + 16 * (col(11) + 20), land.top + 16 * 35) > 0.2
      if (sharp !== land.state.sharp) w.change(land, { sharp })
    },
    screen: () => [mosaic({ coarsest: 16, area: roomOf(11) })],
  },
}
```

### 13. A great square of your own

It flies with her into the window. The `hole` lies where its `home` is, and the piece closes it. `left` and `top` are the corner of the land in the world.

```js
const flown = {
  map: `
#..................................h...#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#......b...............................#
########################################
`,
  things: {
    h: hole({ id: 'window', size: 80, dy: 32 }),
    b: big({
      id: 'pane',
      face: (b, w, h) => b.d('#8d5270', 0, 0, w, h),
      gap: [4, 0],
      to: [[left + 16 * (col(12) + 20), top + 16 * 24]],
      home: { x: left + 16 * (col(12) + 35) + 8, y: top + 16 * 26 + 32 },
      sets: 'pane-home',
    }),
  },
}
```

### 14. Fog that sinks

The fan draws the fog down eight squares in about three seconds, and it comes back when she turns it off.

```js
const fogged = {
  map: `
#......................................#
#......................................#
#......................................#
#......................................#
#......................................#
#....v......p............p............s#
########################################
`,
  things: {
    v: lever({ id: 'fan', sets: 'fan' }),
    p: lamp({ look: 'storm' }),
    s: find({ id: 'coin', way: 'take', name: 'a coin' }),
  },
  land: {
    ground: (land) => (land.state.sunk = 0),
    step(land, w, dt) {
      const way = w.on(land, 'fan') ? 1 : -1
      land.state.sunk = Math.max(0, Math.min(128, land.state.sunk + way * 40 * dt))
    },
    screen: ({ land }) => [
      fogfield({ sight: 4, full: 9, surface: top + 16 * 28 + land.state.sunk, area: roomOf(13) }),
    ],
  },
}
```

### 15. A dead channel

While she sits still the ground goes out of the picture, and only what lives is left: so she finds the beetle. The ground is still there to stand on. The beetle is made of the two colours of life.

```js
const beetle = alive(14, 8, ({ d }) => {
  d('#000', 2, 2, 10, 4)
  d('#000', 0, 4, 3, 2)
  for (const x of [3, 6, 9]) d('#000', x, 6, 1, 2)
})

const snowed = {
  map: `
#......................................#
#......................................#
#......................................#
#......................................#
#.................----.................#
#......................................#
#.........k...........................s#
########################################
`,
  things: {
    k: { kind: { paint: (it, { ctx }) => beetle(ctx, it.x, it.y, 1) }, id: 'beetle', w: 14, h: 8 },
    s: find({ id: 'star', way: 'take', name: 'a star' }),
  },
  land: { screen: ({ w }) => [snow({ hush: w.quiet, area: roomOf(14) })] },
}
```

### 16. A hall without an end

Three stretches of eighty squares that look the same, and a fourth room behind them. She is always in the middle one, until a lever is thrown. It stands in all three. The pillars hide the edge in the wall where one stretch ends.

```js
const stretch = {
  map: `
##............................................................................##
................................................................................
................................................................................
.........................................l......................................
################################################################################
`,
  things: { l: lever({ sets: 'awake', keep: true }) },
}
```

The land has `repeats: 1280` in its look and calls `again(land, w)` from [shift](#shift) in its `step`.
