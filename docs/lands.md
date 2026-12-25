# The lands

The lands are places: rooms cut from squares, with solid ground in every direction. Wherever no land has a room, the old road and its side trails lie. All of it shares one plane, one body, one camera, one light and one save.

```
src/lands/
  places.js            where every land lies (always loaded, keep it small)
  index.js             the rules the game calls: wake, near, explore, visit
  scene.js             paints every land in sight
  kit/                 knows nothing about any particular land
    tiles.js           squares, the letters rooms are written in, sheetOf()
    ground.js          turns steps of natural ground into rolling lines
    plane.js           all loaded lands as one surface to stand on, and which page of a land shows where
    world/changes.js   ground that changes while somebody is there
    body.js            walking, jumping, crawling, swimming, climbing, pushing
    world.js           things, signals, light, sound, secrets; one step of everything
    rewind.js          what happens instead of dying
    bits.js            dust, sparks, drops
    gear/              what her hands can do
    parts/             levers, gates, lifts, crates, lamps, creatures, people, rides
    paint/             ground, walls, water, darkness, decorations
  <land>/              index.js (the land), rooms.js (maps and things), look.js (art), its own parts
tools/lands/           pictures, checks and plans
```

## Squares

One square is 16 px. A room is 40 by 20 squares (640 by 320 px), which is one screen. Column and row lines lie at `x = 16k` and `y = 16k + 4`; every land's origin is on that grid. `kit/tiles.js` has `colOf, rowOf, leftOf, topOf`.

Rooms are text:

| sign            | meaning                                                                                                                     |
| --------------- | --------------------------------------------------------------------------------------------------------------------------- |
| `.`             | open, with this land's wall behind it                                                                                       |
| `:`             | open air: the backdrop (or the sky) shows through                                                                           |
| `#` `&` `@`     | solid, natural (material 1, 4, 5): steps of one square become rolling slopes                                                |
| `=` `%` `+`     | solid, built (material 2, 3, 6): keeps its corners                                                                          |
| `/` `\`         | a natural slope, up to the right and up to the left                                                                         |
| `[` `]`         | the same, built                                                                                                             |
| `-` `_`         | boards she can jump up through and drop down from (`_` in open air)                                                         |
| `\|` `!`        | rope or vine to climb (`!` in open air)                                                                                     |
| `$`             | ladder                                                                                                                      |
| `~`             | still water                                                                                                                 |
| `^`             | thorns: they wind her back                                                                                                  |
| `?`             | looks solid, but she can walk into it                                                                                       |
| `,`             | open, but covered until the `?` it touches has been entered                                                                 |
| `*`             | nothing of this land: whoever lies below answers, another land, the old road or rock                                        |
| letters, digits | things, named in the room's `things`; the square itself is open and takes water, air or a hidden corner from its neighbours |

Squares that no room mentions are solid and are not painted.

```js
export const rooms = [
  {
    at: [0, 1], // column and row of rooms; a map may be several rooms large
    name: 'The Pantry', // optional
    map: `...`, // rows of 40, 80, 120 … signs, 20, 40 … rows
    things: { a: lever({ sets: 'gate' }), b: [spec, spec], c: (n) => spec },
    then: [{ at: [4, 6], map: ` ... ` }], // the old page: only what differs, a space means unchanged
    pages: { night: [{ at: [4, 6], map: ` ... ` }] }, // any number of others, written the same way
    back: 'pantry', // optional, a wall from look.backs
    dark: 0.85, // optional, 0..1 or (w, h) => 0..1
  },
]
```

A land is `{ id, at: [x, y], rooms, look, natural?, dark?, things?, start?(land, w), step?(land, w, dt) }`, exported as default from `<land>/index.js`. A land without rooms gives `bounds: [left, top, right, bottom]`.

`things` is for everything without a letter in a map, as a list that may hold lists. `at(col, row, ...things)` from `kit/place.js` sets things down by square, counted from the land's upper left corner across all its rooms: they stand there as they would on a letter in that square. So a puzzle can lie in one file of its own and leave the maps alone. `read.mjs` prints both ways of counting. Anything else in the list has world `x` and `y`.

### Pages, and ground that changes

A land with several pages says which of them shows where: `page(x, y, w, land)` returns a name, `'now'` for the map itself, and `behind(name, w, land)` the page the handheld shows there (`then` if it is left out). It is asked for every pixel column and every row of squares, so it has to be quick and may only read what is kept in `land.state` or `land.kept`. Set the first values in `ground(land, w)`, which runs before anything stands on the land. A thing with `page: 'night'` is only there where that page shows. `look.pages.night` replaces parts of the look.

- `w.change(land, { channel: 2 }, { if: 'lift' })` changes what `page` reads. Never write such a value directly while she is there, or somebody may end in rock.
- `w.plane.put(land, { at: [col, row], map, page })` changes squares for good. The land does not save that: keep a value and put the squares again in `ground`.

Both return true once it is done everywhere. `if` says what happens to whoever would be inside rock: `wait` (the usual), `lift` or `refuse`. A page that is not in sight is painted ahead, squares that are put in sight are painted at once; for something large that changes often, take a page. `tests/lands/benches/pages.js` shows all of it.

## What she can do

Position is the middle of her feet. She is 16 px wide (she narrows to a point below the knees, so slopes carry her) and 34 tall, 20 when crawling.

- runs 196 px/s, jump rises 63 px (3 squares, not 4), crosses about 143 px on the level (8 squares safe, 9 is the limit), one jump lasts 0.73 s
- falls 540 px/s at most and is never hurt by falling
- needs 3 open rows to stand, 2 to crawl; steps of 1 square in natural ground are slopes, in built ground she jumps
- climbs ropes and ladders at 155 px/s, jumps off them sideways
- swims at 124 px/s, dives with Down, jumps out of water onto a ledge up to 2 squares above the surface
- crawls with Down held (70 px/s), sits when still with Down held; `w.quiet` rises to 1 in about a second and a half
- E uses the nearest thing in reach

Useful heights: a ledge 3 squares up is a normal jump, 4 needs help. A gap of 6 is comfortable, 8 is a leap, 10 needs a tool.

## Things

A thing is `{ kind, ...options }`. `x` is its middle, `y` its foot. It is set down on the painted ground under its letter, or on the roof above with `hang: true`, or exactly there with `free: true`. `dx`, `dy` move it, `w`, `h` give its size, `id` is needed for anything that is kept in a save, `when` names the signals it waits for (`'gate'`, `'!gate'`, `['a', 'b']` or `(w, it) => bool`).

A kind is an object with any of these:

| hook                              | called                                                                       |
| --------------------------------- | ---------------------------------------------------------------------------- |
| `start(it, w)`                    | when the land is raised, a game is loaded or the thing goes home             |
| `step(it, w, dt)`                 | 120 times a second while it is awake (within 900 by 620 px of her)           |
| `use(it, w, h)`                   | E; may return an event name for the sound and her gesture                    |
| `prompt(it, w)`                   | the word on the use button, or null when it does not answer                  |
| `touch(it, w, h)`                 | she overlaps it (`margin` widens it)                                         |
| `hear(it, w, { name, x, y, by })` | something called out near it                                                 |
| `box(it, w)`                      | `{ left, top, right, bottom, ledge? }` or a list: solid ground that can move |
| `push(it, w, h, input, dt)`       | change `h.vx`, `h.vy` before she moves: wind, belts, springs                 |
| `pool(it, w)`                     | `{ left, top, right, bottom }` of water                                      |
| `light(it, w)`                    | `{ x, y, radius, hot? }` or a list, for the rules; painting uses `emit`      |
| `paint(it, b, w, t)`              | in world coordinates, behind her, sorted by `layer`                          |
| `over(it, b, w, t)`               | after the water                                                              |
| `near(it, b, w, t)`               | before her                                                                   |

Flags on a kind: `always` (awake everywhere), `returns` (goes home after a while out of sight), `grip` (0..1, how well feet hold), `reach`, `layer`, `sign: { x, y }` for the E marker, `paintsWater`.

`w` is the world:

|                                                                    |                                                                       |
| ------------------------------------------------------------------ | --------------------------------------------------------------------- |
| `w.on(land, name)`, `w.set(land, name, value, keep)`               | signals; `'other/name'` reaches another land; `keep` saves it         |
| `w.meets(it)`                                                      | whether its `when` holds                                              |
| `w.keep(it)`, `w.kept(it)`, `w.found`                              | what is remembered for good, by name                                  |
| `w.glide(it, x, y)`                                                | moves a box and whoever stands on it; false if that would squeeze her |
| `w.add(land, spec)`, `w.remove(it)`                                | things that come and go                                               |
| `w.call(name, x, y, by, range)`                                    | a sound that creatures hear and she sees as a ring when quiet         |
| `w.noise(name, x, y, more)`                                        | a sound only                                                          |
| `w.quiet`, `w.dark`, `w.lit(x, y, hot?)`                           | how still she is, how dark it is, how much light falls somewhere      |
| `w.load(it)`                                                       | the weight resting on a thing; she is 1                               |
| `w.levelAt(x, y)`                                                  | the surface of the water there, or null                               |
| `w.hurt(h, why)`                                                   | winds her back to safe ground                                         |
| `w.puff({...})`                                                    | dust, sparks, drops                                                   |
| `w.glance(x, y, seconds)`                                          | lets the camera look at what just happened elsewhere                  |
| `w.say(text, it)`, `w.read(paper)`                                 | speech, and something to read                                         |
| `w.time`, `w.ticks`, `w.hero`, `w.reduced`, `w.sky`                | the clock, her, reduced motion, weather and hour                      |
| `w.change(land, values, options)`, `w.plane.put(land, {...})`      | ground that changes                                                   |
| `w.plane.pageAt(x, y, old)`                                        | the name of the page that shows there                                 |
| `w.plane.filled(x, y0, y1)`, `.boards`, `.wet`, `.rope`, `.landAt` | the ground itself                                                     |

`shove(w, it, dx, dy)` in `body.js` moves a box until something stops it. `h.ride = { land, step(h, input, dt) }` takes her over completely; `h.hold = { kind, step(h, input, dt) }` while she hangs from something; where a ride ends decides by itself whether she is in a land or on the old road.

### Words both sides must agree on

What `w.call` calls out, for creatures and listening things: `thud`, `crack`, `splash`, `bell`, `knock`, `whistle`, `creak`, `roar`, `rustle`, `pop`, and `tune:` with the name of a tune.

What a step or `use` may return, for her gesture, the sound and the save: `operate`, `lift`, `drop`, `throw`, `light`, `camp`, `gear`, `found`, `secret`, `square`, `mend`, `read`, `leaf`, `talk`, `ride`, `locked`, `plug`, `unplug`, `play`, `record`, `rewind`.

How she looks follows from what she does: crawling, sitting, pushing, carrying (`w.carried`), looking through the handheld (`h.looking`), climbing, swimming. A ride or a hold may say more with `stance`: `stand`, `sit`, `hang` (both hands above her), `climb`, `glide` (one hand above her), `crank` (working a handle), `lie`.

## Art

`look` of a land:

```js
export const look = {
  materials: { 1: earth({...}), 2: masonry({...}) }, // see kit/paint/matter.js
  back: backing({...}),                               // the wall behind `.` squares
  backs: { pantry: backing({...}) },                  // for rooms with `back: 'pantry'`
  passes: [fittings(), growth({...}), own],           // painted into the ground once
  backdrop(ctx, scene) {},                            // behind `:` squares, every frame
  life(ctx, scene) {},                                // on the ground, every frame
  front(ctx, scene) {},                               // before her, every frame
  water: {...},
}
```

A pass is `(b, spot, kinds, scene) => void` and runs for every square near a painted cell of 256 px. `spot` has `x` (middle), `y` (top), `flags`, `stuff`, `chance()` (the same every time), `open(dc, dr)`, `is(dc, dr, bit)`, `floor(u)` and `roof(u)`. Set `pass.along` and `pass.across` to how many squares it draws beyond its own.

`b` is the brush of the old trails (`src/art/brush.js`): `b.d(color, x, y, w, h)`, `line`, `disk`, `rock`, `pine`, `tuft`, `hanging`, `post`. `emit(ctx, x, y, radius, color, power)` from `src/lighting/lights.js` makes a light: call it where the lamp is drawn, every frame. In rooms with `dark`, only what is lit can be seen. `still(w, h, paint)` and `decor({...})` in `kit/paint/decor.js` keep a drawing that never changes.

Painting must be the same in every browser and cheap: whole pixels, `fillRect` and `drawImage`, no gradients, no blur, no rotation, no canvas text.

## Trying things out

The tools stand in `tools/lands`. All of them take the name of a land, or `--bench <name>` for a small land made only for tests, `tests/lands/benches/<name>.js`; the head of each file lists every option. They name a square by its room, column and row there, and in brackets as `at(column, row)` counts it.

| when                                  | tool                                   | needs a browser |
| ------------------------------------- | -------------------------------------- | --------------- |
| after every change to a map or a part | `check.mjs`                            | no              |
| to count squares, to begin a room     | `read.mjs`, `sketch.mjs`               | no              |
| to see how it hangs together          | `plan.mjs`                             | no              |
| when a way or a puzzle is done        | `explore.mjs`                          | no              |
| before a land is called finished      | `roam.mjs`, `whole.mjs`                | no              |
| to see and hear it                    | `shoot.mjs`, `album.mjs`, `listen.mjs` | yes             |

### Is it in order

```
node tools/lands/check.mjs burrows
node tools/lands/check.mjs burrows --quiet
```

`check.mjs` takes about a second and finds what can be seen without playing. Every line ends with a word in brackets. If something is meant to be like that, write the word into the room, alone or with a place: `fine: ['pit 12,18', 'gap']`.

- the text: `size`, `sign`, `letter`, `overlap`, `grid`, `place`, `matter` (a sign or wall that `look` has no material for), `page` (a page that is drawn wrong, shown by nobody or asked for and never drawn), `text` (too long for its place, or asked of `texts.js` by a name it does not have)
- the parts: `option` (no part and no thing knows it, with the file and line and what was perhaps meant), `kind`, `id` (used twice, or missing where something is kept), `raise` and `broken` (it cannot be set down or drawn, for example with a `style` that does not exist), `signal` (waited for and never set, or the other way round)
- where they stand: `float` (no ground, wall or roof that holds it), `rock` (a letter in the rock), `crowd` (two in one place), `piece` (its window, its chains, its beginning), `water` (a vessel that ends in the open), `ride` (an end in rock or over nothing)
- the ground: `edge` (rooms and lands that do not meet), `island`, `boards`, `low`, `gap`, `thorns`, `shut`, `pocket`, `pit`, `empty`

It looks at the land as it is in the beginning: a piece that runs into something on its way is for the next tools. An option that another part would know is found, a wrong value only if the part refuses it. Names that code puts together from pieces are not followed.

### Reading, drawing and planning

```
node tools/lands/read.mjs burrows 1,0
node tools/lands/read.mjs burrows 1,0 --page then
node tools/lands/read.mjs burrows 2,1 --frame
node tools/lands/plan.mjs plan.png burrows
node tools/lands/plan.mjs plan.png burrows --area 1,0,2,2 --scale 12 --page then
node tools/lands/plan.mjs world.png --world
```

`read.mjs` prints a room with rulers and says what every letter stands for; `--frame` gives an empty room that is open where its neighbours are. `sketch.mjs` carves round caves, halls and shafts into maps, to go on by hand.

`plan.mjs` draws a land small: things with their ids, a dotted line from what sets a signal to what waits for it, the blocks, bending floors, ropes and water that parts bring along, the way of every ride and lift, and dots where a piece with a `path` is in its next ten seconds. Seams between rooms are green where both sides are open and red where one is. Red corners are errors of `check.mjs`, yellow ones warnings. With `--page` the squares that differ have a light edge.

### Can she get there, and back

```
node tools/lands/explore.mjs burrows --gear umbrella
node tools/lands/explore.mjs burrows --from=-3000,850 --on gate,flood
node tools/lands/explore.mjs burrows --each --gear all --picture reached.png
```

`explore.mjs` lets her real body try every way, from the first campfire or from `--from`. She pulls levers, holds valves, takes rides, carries loads to what weighs or waits for them, walks on pieces in every place they have been in, on every page that has shown, on floors that bend, on ropes that things hang, in water that rises, and turned over. It says which rooms and things she reached and which she did not, where she is caught, by which edges and rides the land is left, and what she could only do by leaving things as they were.

- `--gear` is what she has: `handheld`, `cable`, `umbrella`, `key`, `fork`, `lens`, `ink`, `flag`, or `all`. Try a land with what she must have when she comes, not with everything.
- `--on` sets signals from the beginning, `--shut` leaves only those: so one sees what lies behind one door.
- `--each` goes on from a floor of every room she did not get to.
- `--seconds` is how long the computer may work on it, 100 if nothing is said. A large land takes one to two minutes and less than half a gigabyte. If the time ran out it says so, and then a room that was not reached means nothing: give it more time, or one part of the land with `--from`.

What it does not know it lists at the end, under "not tried": sounds and tunes, light, the hour, the weather, sitting still, throwing, people who go about. Open what waits for those with `--on`. Under "taken for granted" stands what it believed without having seen it. It does not know about time either: a gate that shuts after two seconds counts as open long enough, and is listed so. What it calls unreachable is nearly always so; whether something reachable is also pleasant only playing tells.

```
node tools/lands/roam.mjs burrows --gear all --seed 7
node tools/lands/whole.mjs burrows
```

`roam.mjs` plays with random keys, forty seconds in every room: she runs, leaps, taps Down to drop and holds it to sit or crawl, lifts, lays, throws, climbs her cable, opens the umbrella, turns the handheld. In the middle of each room the game is saved and loaded. It says what broke and with which keys, where she did not get away, which rooms are slow, and which things she never used: those nobody has tried. The same `--seed` plays the same way again. It exits with 1 only for errors.

`whole.mjs` holds finished lands against what they promised each other: loose squares and their holes, leaves, tools, letters, fires, stops, signals and the openings between them, each in its place. The promises stand in `tools/lands/agreed.mjs` and in the lists of the game named there. A finished land is written down in `tests/lands/whole.test.mjs` and keeps its word from then on.

### How it looks and sounds

```
node tools/lands/shoot.mjs out.png --bench ground --at=16100,6600 --keys "right:120"
node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys ":60 right:90 right+jump:40"
node tools/lands/shoot.mjs out.png --land burrows --at=-3000,850 --keys "right:240" --every 40
node tools/lands/shoot.mjs out.png --land burrows --sheet 0.5 --area=-3280,644,-2000,1284
node tools/lands/shoot.mjs out.png --bench pages --at=36100,6600 --change '{"channel":2}'
node tools/lands/album.mjs folder burrows --hours 12,23
node tools/lands/listen.mjs out.png --land burrows --at=-3000,850 --keys "right:240 down:600"
```

`shoot.mjs` takes one picture, a strip of them (`--every`) or a whole land small (`--sheet`). Keys are held for so many steps, 120 a second: `down:3` is a tap that drops her through boards, `down:90` sits her down, `down+use:2` lays a load at her feet. `album.mjs` takes every room of a land as she sees it, without the buttons, and lays them out nine to a sheet. Both know `--weather`, `--gear`, `--found`, `--on` (signals), `--change` (what `page` answers by), `--size 390x844` (a phone) and `--calm` (reduced motion). `listen.mjs` writes down what a walk sounds like and draws its pitches.

### In a test

`tests/helpers/land.mjs` puts her in a bench without a picture: `const { h, w, run, thing, events } = open(bench, { x, y, gear: ['cable'] })`, then `run('right+jump', 40)`. The tools can be asked as well: `check(def)` gives a list of problems, `explore(def, { from, gear })` what was reached. Compare things in a test with `===` or by name; a failing `assert.equal` on a thing or a land prints the whole world.
