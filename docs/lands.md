# The lands

The lands are places cut from squares, with solid ground in every direction. Where no land has a room, the old road and its side trails lie. All of it shares one plane, one body, one camera, one light and one save.

This is the book of rules: how a land is written, what her body can do, how things work and what everybody agreed on. Read it once completely. Then look in `docs/parts.md`, one line for every ready part, and go from there to the chapter that explains it. Build nothing before you have looked there. `docs/code.md` says where every file lies. `tests/lands/book.test.mjs` holds this book against the code: her numbers are played with keys, and a hook or a call that is missing here fails.

## A land

```
src/lands/<land>/
  index.js        the definition, exported as default; nothing else
  rooms.js        maps and things, or rooms/ with one file for each part of the land
  look.js         its art, or look/
  parts/ puzzles/ kinds only this land has; puzzles, one file each, set down with at(col, row, ...)
  people.js finds.js passages.js behind.js furniture.js ...   as needed
  texts.js        every word somebody reads or hears; written by the writer, never by you
tests/lands/<land>*.test.mjs
```

```js
export default { id: 'burrows', at: [-3280, 644], rooms, look, things }
```

Everything a definition may hold. Only `id`, `at`, `rooms` and `look` are needed.

| field                                               | what it does                                                                                                                   |
| --------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------ |
| `at: [x, y]`                                        | upper left corner in the world, on the grid; without rooms `bounds: [left, top, right, bottom]`                                |
| `things: [...]`                                     | things without a letter in a map; lists may lie in lists                                                                       |
| `texts`                                             | the object that names in `line:` of people are looked up in                                                                    |
| `ground(land, w)`                                   | before anything stands there, also after loading: put first values and changed squares back                                    |
| `start(land, w)`                                    | after all things have started, when the land is raised and when a game is loaded                                               |
| `step(land, w, dt)`                                 | every step while the land is loaded, before its things, also when she is far away                                              |
| `beat(w, land)`                                     | once when the clock strikes 4:04                                                                                               |
| `fresh: { name: value }`                            | what `land.kept` begins with: numbers, short texts, booleans or lists of them, kept in the save; stay under 200 characters     |
| `page(x, y, w, land)`                               | name of the page that shows there; nothing means `'now'`                                                                       |
| `behind(name, w, land)`                             | page the handheld shows over that page; left out it is `then`                                                                  |
| `dark`                                              | 0 to 1 or `(w, h) => 0..1`, for rooms that say nothing themselves                                                              |
| `sinks: true`                                       | for a land in the sky: its rocks go on below the lowest row, where clouds hide them, and `check.mjs` does not call them adrift |
| `natural: new Set([1, 4, 5])`                       | materials whose steps are smoothed into slopes                                                                                 |
| `grip(x, y, w, land)`                               | how the ground holds, 0 (ice) to 1, or `{ grip, slide }` with px/s down a slope; nothing is 1                                  |
| `sky(w, land)`                                      | null, or what is different here: `{ hour, night, fog, rain, snow, wind, stars }`                                               |
| `music`                                             | list of tunes and moods or `(w, land) => list`; see the chapter look-and-sound                                                 |
| `sound: { like, air, steps }`                       | how the place sounds; `steps` by number of material                                                                            |
| `steps: true`                                       | her feet are called out for creatures: `step` every 44 px, `land` after a fall, nothing when she crawls                        |
| `hears: { speed, wet, rings, deaf(x, y, w, land) }` | here a sound needs time to arrive                                                                                              |
| `withBackdrop(def, { layers, actors, front })`      | not a field but a wrapping of the whole definition, for far places that move (`kit/behind/`)                                   |

### Rooms

One square is 16 px. A room is 40 by 20 squares, one screen, or a multiple of it. Column lines lie at `x = 16k`, row lines at `y = 16k + 4`. Squares no room mentions are solid and not painted.

```js
{
  at: [0, 1],                    // column and row of rooms, not of squares
  name: 'The Pantry',            // optional like everything below
  map: `...`,                    // rows of 40, 80, 120 signs; 20, 40 rows
  things: { a: lever({ sets: 'gate' }), b: [spec, spec], c: (n) => spec }, // n counts the letters c
  then: [{ at: [4, 6], map: `...` }],              // the old page: only what differs, a space changes nothing
  pages: { night: [{ at: [4, 6], map: `...` }] },  // any number of others; no letters on any of them
  back: 'pantry', dark: 0.85, music: ['...'],      // a wall from look.backs, darkness, tunes
  fine: ['pit 12,18'],           // what tools/lands/check.mjs complains about and is meant so
}
```

| sign        | square                       | meaning                                                                              |
| ----------- | ---------------------------- | ------------------------------------------------------------------------------------ |
| `.`         | open                         | open, with the land's wall behind it                                                 |
| `:`         | air                          | open air: the backdrop or the sky shows through                                      |
| `,`         | hidden                       | open, but covered until the `?` it touches has been entered                          |
| `?`         | veil hidden                  | looks solid, and she can walk into it                                                |
| `#` `&` `@` | solid 1 · solid 4 · solid 5  | natural ground in three materials: steps of one square become slopes                 |
| `=` `%` `+` | solid 2 · solid 3 · solid 6  | built, three materials: keeps its corners                                            |
| `/` `\`     | slope 1 right · slope 1 left | natural slope, up to the right and up to the left                                    |
| `[` `]`     | slope 2 right · slope 2 left | the same, built                                                                      |
| `-` `_`     | boards · boards air          | she jumps up through them and drops down from them; `_` in open air                  |
| `\|` `!`    | climb · climb air            | rope or vine; `!` in open air                                                        |
| `$`         | climb boards                 | ladder; its top carries her                                                          |
| `~`         | water                        | still water, its skin 3 px below the top of the row                                  |
| `^`         | thorn                        | winds her back                                                                       |
| `*`         | solid nothing                | nothing of this land: whoever lies below answers, another land, the old road or rock |

Letters and digits are things from the room's `things`. Their square is open and takes water, air or a hidden corner from its neighbours.

`at(col, row, ...things)` from `kit/place.js` sets things down without a letter. Squares are counted from the land's upper left corner across all rooms, and a thing stands there as on a letter: on a floor whose first solid row is 30 it is at row 29. So a puzzle lies in one file and leaves the maps alone. `tools/lands/read.mjs` prints both ways of counting. A thing without `at` or letter has world `x` and `y`. `turned(map, quarters)` from `kit/tiles.js` turns a map.

### Look

`look` holds `materials: { 1: earth({}), 2: masonry({}), 3: timber({}) }`, `back: backing({})` and `backs` for the walls, `passes: [fittings(), growth({})]` (needed, painted into the ground once), `water`, `air: false` for no beams, mist and motes of the old road's woods, `backdrop(ctx, scene)` behind open air, `life(ctx, scene)` on the ground, `front(ctx, scene)` before her, `screen(scene)` for effects, `wave(call, w)` for the colour of rings and `pages: { night: { ... } }` for what differs on a page. `burrows/look.js` is a short example; the chapter look-and-sound explains each of them, the brush and the lamps.

### Switched on, loaded, left

- An empty definition is there for every land, and `src/stream/` can fetch it. Its place, name, colour and the far ends of its rides are in `src/lands/places.js`. A land comes into the game when its name stands in `built` there. Do that as soon as the first room holds.
- Its fires go into `src/lands/fires.js`, its stops into `src/lands/stops/`, its loose squares into `kit/parts/squares/list.js`. What it owes other lands stands in `tools/lands/agreed.mjs`. When it is finished it is written down in `tests/lands/whole.test.mjs`.
- It is loaded when she comes within 1500 px at the side or 1000 px above or below, or while its name is in `w.wanted`. It stays loaded until the game ends.
- Things are awake within 900 by 620 px of her. Whatever is `always` never sleeps. A thing that `returns` goes home after two seconds of sleep, on the old road after three minutes, unless `w.kept(it)`.
- A load taken into another land goes home as soon as she leaves that land, unless something holds it. Loads stay where she left them on lifts, plates and water.
- **Saved** are `w.found` (every kept name), `land.kept`, rooms seen, visits and where she rested. **Not saved** are `land.state`, signals set without `keep`, and where things lie. After loading, `land.state` is `{}`, `ground` runs, every thing starts at home, then `start` runs. Winding back never changes what is saved. Neither that nor a cut may ever take away a square, a page or a tool.

### Pages, and ground that changes

`page` is asked for every column of pixels and every row, so it has to be quick and may read only `land.state`, `land.kept` and `w.time`. A thing with `page: 'night'` is only there where that page shows, one with `era: 'then'` only in the handheld, one with `era: 'now'` only outside it.

- `w.change(land, { channel: 2 }, { if: 'lift' })` changes what `page` reads. Never write such a value yourself while she is there, or somebody ends in rock.
- `w.plane.put(land, { at: [col, row], map, page, if })` changes squares for good. The land has to keep a value for it and put the squares again in `ground`.

`if` says what happens to whoever would be inside rock: `wait` (as a rule; the change leaves out their place, `put` waits as a whole), `lift` (up to `up: 16` and `aside: 4` px, then `or`), `refuse`, `let`, or a function of the body. Both answer true once it holds everywhere, so ask again each step; with `check: true` they only answer. Many squares that change often want a page. `tests/lands/benches/pages.js` shows all of it.

## Her body

`h.x`, `h.y` is the middle of her feet. She is 16 px wide and 34 tall, 20 when she crawls; below the knees she narrows, so slopes carry her. All of this was played with keys.

| her numbers                               |          |
| ----------------------------------------- | -------- |
| run                                       | 196 px/s |
| run with a crate on her head              | 172 px/s |
| run with a stone on her head              | 149 px/s |
| crawl, with or without a load             | 70 px/s  |
| walk while she looks through the handheld | 98 px/s  |
| wade, one square deep                     | 137 px/s |
| swim                                      | 124 px/s |
| dive with Down                            | 112 px/s |
| rise with Up or Jump                      | 142 px/s |
| climb a rope or a ladder                  | 155 px/s |
| fall, at most                             | 540 px/s |
| sink under the open umbrella              | 70 px/s  |
| drift under it                            | 160 px/s |
| paddle in the umbrella on the water       | 84 px/s  |
| jump, held; the same with a crate         | 62 px    |
| jump, tapped                              | 29 px    |
| jump with a stone                         | 50 px    |
| time of a held jump                       | 0.72 s   |
| until the world is quiet when she sits    | 1.3 s    |

She runs at full speed after 8 px and stops within 3. Jump still works 0.08 s after an edge and 0.11 s before she lands. She is never hurt by falling; 34 squares take 1.3 s.

**Gaps**, in squares between two edges. Each cell says easy / hard / last: she may press Jump anywhere in 36 px of her way or more, in 16 px or more, in a few pixels only. A way everybody has to take is easy, a secret may be hard, nothing is built on the last.

| the far side is | empty hands  | a crate      | a stone   |
| --------------- | ------------ | ------------ | --------- |
| 3 up            | 6 / 7 / 7    | 5 / 6 / 7    | 3 / 4 / 4 |
| 2 up            | 7 / 8 / 8    | 6 / 7 / 7    | 4 / 5 / 5 |
| 1 up            | 7 / 9 / 9    | 6 / 7 / 8    | 4 / 5 / 6 |
| level           | 8 / 9 / 10   | 7 / 8 / 9    | 5 / 6 / 7 |
| 2 down          | 9 / 10 / 11  | 8 / 9 / 9    | 6 / 7 / 7 |
| 4 down          | 10 / 11 / 12 | 8 / 10 / 10  | 6 / 7 / 8 |
| 8 down          | 11 / 12 / 13 | 10 / 11 / 12 | 7 / 9 / 9 |

| limits                                             | works | does not |
| -------------------------------------------------- | ----- | -------- |
| a wall she jumps up, in squares                    | 3     | 4        |
| the same with a stone on her head                  | 3     | 4        |
| boards overhead she jumps up through               | 3     | 4        |
| thorns on the floor she jumps over                 | 6     | 8        |
| a rope that ends so many squares over the floor    | 5     | 6        |
| from one rope to the next and no lower, in columns | 8     | 9        |
| out of the water onto a ledge above it             | 2     | 3        |
| open rows she walks through                        | 3     | 2        |
| open rows she crawls through                       | 2     | 1        |
| open rows in which the umbrella opens              | 5     | 4        |
| a leap with the umbrella, level                    | 15    | 17       |
| the same onto a ledge 2 squares higher             | 11    | 13       |

So **a step up is 3 squares, and a wall she must not climb is 4**: her jump rises nearly as far, but no corner helps her over the last pixels.

- **Low places.** She walks through 3 open rows, also with a load on her head. Through 2 rows she crawls with Down held; a stone fits, a crate falls off. Jumping under 3 rows lifts her 14 px, under 4 rows 30, under 5 rows 46.
- **Ground.** She walks up and down slopes of 45 degrees at full speed, on `/`, `[` and on stairs of `#`. A step of one square in built ground has to be jumped, one of two in natural ground as well. She runs over a hole one square wide and falls through when she stands still on it.
- **Down** makes her crawl while she goes and sit when she stands and it is held for 0.2 s. Tapped on boards it drops her through; with Jump at once.
- **Water.** From two squares deep she swims, her feet 19 px under the skin. Out of it she jumps onto a ledge up to 2 squares above its surface, for more she needs steps, a slope or a rope that reaches into the water. A crate carries her. With a stone she walks on the bottom and cannot come out except by a slope or by dropping it.
- **Ropes.** She takes one within 8 px of its middle, with Up from the ground if it ends no higher than one square above, else out of a jump. She jumps off it 7 squares wide and 50 px high, and to a rope 12 columns away if she may land 8 rows lower. `|` leaves her hanging at its end, `$` lets her stand on top: let a rope reach two rows over the floor it leads to, or use `$`. She does not climb with a load.
- **Umbrella** (`gear:umbrella`). Up held on the ground opens it. In a jump it opens at once when she lets go of Jump and presses it again near the top; only held, it opens when she already falls fast, which is too late for a gap. Leaps of 13 squares are easy on the level, 11 to one square up, 9 to two up; to three up 8 is hard. Falling she goes 2.3 squares to the side for each one down. Above her feet it needs 5 open rows. Not with a load.
- **Cable** (`gear:cable`): 144 px long, nine squares. **Handheld** (`gear:handheld`): shows the page `then`, and she goes on it while she looks. **E** takes the nearest thing within 14 px. With Down held it lays down what is in her hands.

## Things

A thing is `{ kind, ...options }`. Ready ones come from the kit as functions that return it. These options belong to every thing:

| option                            | what it does                                                                                        |
| --------------------------------- | --------------------------------------------------------------------------------------------------- |
| `id`                              | its name; needed for whatever is kept in a save or found by another part                            |
| `dx`, `dy`, `w`, `h`              | moved by so many pixels; its size (16 by 16)                                                        |
| `hang`, `free`                    | hangs from the roof above; stands exactly there instead of on the painted ground                    |
| `when`                            | the signals it waits for: `'gate'`, `'!gate'`, `['a', 'b']` or `(w, it) => bool`; ask `w.meets(it)` |
| `sets`, `keep`                    | the signal it sets, and whether that is saved                                                       |
| `page`, `era`                     | where and on which side of the handheld it is there                                                 |
| `margin`, `reach`, `layer`        | widens it for `touch`; how far E reaches; order of painting, higher is later                        |
| `keen`, `weight`, `grip`, `steps` | hears further by so many px; what it weighs; how it holds feet; how they sound on it                |

`it.x` is its middle, `it.y` its foot, `it.homeX`, `it.homeY` where it was set down, `it.land` its land, `it.id` is `'<land>/<name>'`, `it.name` the name alone. Own fields are set in `start`, never on the kind, which all of them share.

A kind is an object with any of these. **In paint** means it is called for the picture: it only reads.

| hook                         | when it is called, and what it answers                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `start(it, w)`               | raised, loaded, sent home or added: set every field of its own here                                                        |
| `step(it, w, dt)`            | 120 times a second while it is awake and on a page that shows                                                              |
| `use(it, w, h)`              | E; answers an event for her gesture and the sound (`operate` if nothing)                                                   |
| `prompt(it, w)`              | the word on the button, or null when it does not answer now                                                                |
| `wants(it, w, load)`         | the word instead of `prompt` while she carries something; without it `prompt` answers then too, except on loads and `both` |
| `first(it, w)`               | px by which it is preferred when several are in reach                                                                      |
| `touch(it, w, h)`            | every step in which she overlaps it, after she has moved                                                                   |
| `hear(it, w, call)`          | something was called near it: `{ name, x, y, by, range, note, voice, sound, after, from, through }`                        |
| `box(it, w)`                 | `{ left, top, right, bottom, ledge? }` or a list: solid, collected before the step                                         |
| `floor(it, x, w)`            | height of its curved ground there or null; `floorAt` adds `{ slip, side, firm }`                                           |
| `rope(it, w)`                | `[x, top, bottom]` to climb, or null                                                                                       |
| `pool(it, w)`                | `{ left, top, right, bottom, level?, under? }` of water, or a list                                                         |
| `push(it, w, h, input, dt)`  | before she moves: change `h.vx`, `h.vy`                                                                                    |
| `wind(it, x, y)`             | px/s of air there to the right, for smoke, sails and seeds                                                                 |
| `landed(it, w, body, speed)` | she or a load came down on it, from 30 px/s; `bumped(it, w, body, speed)` hit it from below                                |
| `onLand(it, w, speed)`       | for loads: it came down itself                                                                                             |
| `light(it, w)`               | `{ x, y, radius, hot? }` or a list, for the rules; the picture needs `emit` as well                                        |
| `kindle(it, w, x, y)`        | fire touched it, true if it caught; `cold(it, w)` true if it puts out flames near it; `bounds(it)` the box that can catch  |
| `rests(it, w)`               | true for a fire or a bed: sitting there with Up held lets hours pass                                                       |
| `seat(it, load)`             | `[x, y]` for a load it holds; `keeps` holds it for good, `fast` lets nobody take it                                        |
| `regard(it, w, x)`           | something near it was just mended, look there                                                                              |
| `summon(it, w, y)`           | somebody calls a lift; `admit(it, w, person)` lets a person on                                                             |
| `follows(it, w)`             | true if it goes with her over a `w.shift`; `shifted(it, w, dx)` moves what it remembers                                    |
| `paint(it, b, w, t)`         | in paint: behind her, in world pixels, sorted by `layer`                                                                   |
| `over(it, b, w, t)`          | in paint: after the water; `near(it, b, w, t)` before her                                                                  |
| `shade(it, lights, view)`    | in paint: takes light away; `screen(it, w)` answers effects over the picture                                               |
| `mark(it, w)`                | for the map: `'fire'`, `'stop'`, `'left'` or null                                                                          |
| `hum(it, w)`                 | what the handheld records there, a name or `{ name, loud }`                                                                |

Flags: `always`, `returns`, `reach`, `layer`, `grip`, `steps`, `sign: { x, y }` (place of the E mark), `both` (needs both hands), `paintsWater`, `floats`, `animal`, `sound`, `name`. Only their own families of parts read `hole`, `net`, `plugs`, `ring`, `shapes`, `tall`, `nest`, `breaks`, `shards`, `buried`, `rolls`, `pace`, `lifts`, `naps`, `place`, `square`.

**One step** goes in this order: time, sky, sounds arriving (`hear`) · waking and sleeping, `pool` · `box`, `floor`, `rope` · held places let go · her hands, then E (`use`) · `light` · `step` of the lands · `step` of the things · `push`, her body, `landed` and `bumped` · `touch` · thorns · hidden corners, darkness. So a thing that moves solid ground uses `w.glide`; setting `it.x` alone counts one step later. While she is wound back everything after the held places rests, while she reads a paper everything rests. A `w.call` out of a step is heard at once.

**One picture**: backdrop, ground, `life`, `paint` by layer, water, `over`, covers of hidden corners, `shade`, effects, darkness, she, `near`, `front`, rings, the E mark, words. Things are painted only while awake and near the picture. `t` stands still with reduced motion.

### The world, `w`

All of these may be called from hooks of the rules. **Those marked o only read and may be used in paint as well.** Nothing else may.

|     | **signals, things, saves**                                                                                                                                                             |
| --- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| o   | `w.on(land, name)`: a signal; `'marsh/gate'` asks another land. `w.meets(it, when)`: all that a thing waits for                                                                        |
|     | `w.set(land, name, value, keep)`: sets it, and `keep` saves it. A name with a colon only ever goes on                                                                                  |
|     | `w.keep(it)`: remembers a thing by its `id`. `w.save()`: writes the save now; it happens within a second anyway                                                                        |
| o   | `w.kept(it)`, `w.found.has(name)`: remembered for good. `w.keptOf(id)`: what another land keeps. `w.visits(id)`: how often she came                                                    |
| o   | `w.here(it, old)`: whether it is there on the page that shows. `w.sideOf(it)`: `'now'`, `'then'`, `'both'` or null                                                                     |
| o   | `w.carts`, `w.seen`, `w.rest`: old cartridges found, rooms seen, where she rested                                                                                                      |
|     | `w.add(land, spec)` with `x`, `y` in the world, `w.remove(it)`: things that come and go. `w.begin(it)`: sends one home                                                                 |
|     | `w.wanted.add(id)`: loads a land from afar. `w.missing`: those still on their way                                                                                                      |
| o   | `w.awake`, `w.lands`, `w.landOf(x, y)`, `w.room(h)`: things near her, lands by name, whose place it is                                                                                 |
| o   | `w.carried`, `w.lifted`, `w.company`: what is on her head, what she ever lifted, who walks with her                                                                                    |
|     | `w.target(h)`: what E would take. `w.operate(it)`: presses E on it                                                                                                                     |
| o   | `w.touching(it, body, margin)`: whether they overlap. `w.covered(it)`: whether a hidden corner still hides it                                                                          |
| o   | `w.boxes`, `w.boxesOf(it)`, `w.floors`, `w.ropes`, `w.pools`, `w.poolsOf(it)`: what the hooks of all things near her answered                                                          |
|     | **moving and ground**                                                                                                                                                                  |
|     | `w.glide(it, x, y)`, `w.glide([[a, x, y], ...])`: moves boxes with all that stands on them. False, and nothing moved, if somebody would be squeezed                                    |
|     | `w.could(it, dx, dy)`: whether it could go. `w.stuck`: what was in the way. `w.place(moves)`: sets down elsewhere at once, she does not come along                                     |
| o   | `w.load(it)`: weight on it; she is 1, a crate 1, a stone 2. `w.rests(other, it)`: whether one lies on the other                                                                        |
|     | `w.turn(it, on)`: turns a body or load over                                                                                                                                            |
| o   | `w.footing(h)`: what she stands on. `w.drop(h)`: how far down the ground is. `w.grip(h)`, `w.slide(h)`: how it holds and slides                                                        |
|     | `w.change(land, values, options)`, `w.plane.put(land, options)`: ground that changes, see above                                                                                        |
|     | `w.shift(dx, { also })`: moves her and all that is hers to a place that looks the same; only from the `step` of a land                                                                 |
| o   | `w.plane.filled(x, from, to, old)`, `w.plane.boards(x, y, old)`, `w.plane.wet(x, y, old)`, `w.plane.sharp(x, y, old)`, `w.plane.rope(x, y, old)`: the squares                          |
| o   | `w.plane.landAt(x, y)`, `w.plane.pageAt(x, y, old)`, `w.plane.stuffAt(x, y, old)`, `w.plane.bitsAt(col, row)`: land, page, material, flags there                                       |
|     | **water, light, sky, sound, words**                                                                                                                                                    |
| o   | `w.levelAt(x, y)`: height of the water there or null. `w.surface(h)`: of the water she is in                                                                                           |
| o   | `w.lit(x, y, hot)`: light there, 0 to 1; `w.lights` all of it. `w.dark`, `w.quiet`: how dark and how still it is round her. `w.starry(x, y)`: whether stars show                       |
| o   | `w.hour()`: 0 to 24. `w.weather()`: `clear rain storm fog snow wind stars`. `w.sheltered(x, y)`: whether rain keeps out                                                                |
| o   | `w.sky.at(x)`: amounts of rain, wind, night. `w.sky.clock()`, `w.sky.day()`: the clock outside. `w.sky.struck`: the hour that strikes now. `w.sky.asked()`: a weather that was ordered |
|     | `w.sky.setHour(hour)`, `w.sky.setWeather(kind, seconds)`: for whoever has a hand in them                                                                                               |
|     | `w.call(name, x, y, by, range, { note, voice, sound, after, shown })`: creatures hear it (260 px), she sees a ring. `after` is the call it answers                                     |
|     | `w.play(it, note, { name, up, over, color, range })`: a note 0 to 4, shown at its height. Everything with a pitch goes this way                                                        |
|     | `w.noise(name, x, y, more)`: a sound only. `w.hold(name, { id, pitch, gain, x, y })`: one that lasts while it is asked for each step                                                   |
| o   | `w.bar`: how far the bar of the music is, 0 to 1. `w.rings`: rings in sight. `w.line`, `w.paper`: what is being said and read                                                          |
|     | `w.say(text, it, { murmur })`: speech over a thing. `w.read(paper)`: a paper she holds. `w.beside = { text, until }`: a line for whoever has the page read aloud                       |
|     | **effects, time, her**                                                                                                                                                                 |
|     | `w.puff({ x, y, vx, vy, spread, wide, tall, count, life, gravity, drag, size, colors, glow })`: dust, sparks, drops                                                                    |
|     | `w.glance(x, y, seconds)`: the camera looks there. `w.shake = 0.2`: it trembles, never with reduced motion                                                                             |
|     | `w.hurt(h, why)`: winds her back to safe ground. `w.event ??= 'found'`: an event out of a `step` or `touch`                                                                            |
| o   | `w.rewinding`, `w.reeling`: she is being wound back. `w.stopped`: seconds that time still stands at 4:04                                                                               |
| o   | `w.time`, `w.ticks`: seconds and steps played. `w.reduced`: reduced motion. `w.hero`: her. `w.shifted`: how far `w.shift` has moved her in all                                         |
| o   | `w.gear.has('cable')`: what she owns. `w.gear.lights()`: her own light. `w.gear.tools`: `carry`, `stick`, `handheld`, `cable`, `umbrella`                                              |
|     | `w.gear.give('cable')`: a tool for good. `w.gear.tools.carry.lift(it)`: a load on her head                                                                                             |
| o   | `w.travel`: all `stops` and the `legs` between them, for `parts/travel/`. `w.game` is only for journeys between places                                                                 |

Of the tools, parts use `stick.left` seconds, `stick.lit`, `stick.take(seconds)`, `stick.douse()`, `handheld.sees(x, y)`, `handheld.drop(h)`, `cable.offer(it, h)`, `cable.plug(it, h)`, `cable.far(it)` the socket at the other end, `cable.hanging`, `cable.strain(it)` lets go when pulled too far, `cable.drop(h)`, `umbrella.covers(x, y)`, `umbrella.fill()` lets warm air open it.

### Her, `h`

`h.x h.y h.vx h.vy h.dir` where she is and goes · `h.ground` the thing under her, `{ kind: 'ground' }` for rock, or null · `h.low` crawls · `h.sit` seconds sitting · `h.downFor` seconds Down is held · `h.swimming` · `h.gliding` · `h.aloft` carried by air · `h.flung` thrown, keeps its speed · `h.sliding` · `h.looking` and `h.old` through the handheld · `h.recording` · `h.turned` upside down · `h.against` the thing she pushes · `h.impact` speed of the last landing · `h.lastFloor` height she left · `h.leapt` the thing she jumped from · `h.trail` her last places · `h.rewound` `{ at, why }` · `h.carry` how the load lies · `h.coyote`, `h.buffer`, `h.grip`, `h.landing`, `h.dropping` timers · `h.weight()`.

Rules may change `h.vx`, `h.vy`, `h.flung`, and take her over:

- `h.ride = { land, step(h, input, dt), stance, safe, prompt(), cover }` moves her completely; whoever set it ends it with null. Use `kit/ride.js` for anything on a line. `h.hold = { kind, step(h, input, dt), stance, weight, turn }` while she hangs from something.
- `stance`: `stand`, `sit`, `hang`, `climb`, `glide`, `crank` (with `turn`), `lie`, `hold`. `h.wears = 'cloak' | 'coat' | 'boots'` and `h.holds = 'stick' | 'carry' | 'look' | 'read'` dress her until she leaves the land.
- `act(h, 'nod' | 'tilt' | 'no' | 'startle')` from `src/lands/stance.js` is a gesture. `hands(h)` gives places of her hands, in paint only.
- `input` in `push`, `ride` and `hold`: `left right up down`, `held` (Jump), `holdUse` (E) while pressed; `jump use upTap drop` only in the first step.

## What everybody agreed on

**Names.** With a colon they belong to the whole world and are asked for bare: `gear:` `item:` `tape:` `page:` `letter:` `sent:` `sky:` `odd:` `square:` `home:` `fire:` `lantern:` `girl:` `with:` `shelf:`. Everything else belongs to its land and is saved as `<land>/<id>`, a kept signal as `on:<land>/<name>`. No land sets a signal of another; what goes between lands is a name with a colon, listed in `tools/lands/agreed.mjs`. Never rename an `id` that was published.

**Calls** creatures know: `thud crack splash bell knock whistle creak roar rustle pop clank gust hoot croak step land done hush` and `tune:<name>`. `thud crack roar pop` startle. Every bell calls `bell` and says with `sound` how it rings.

**Events** of `use` and `w.event`: `operate lift drop throw light camp gear found secret square mend read leaf talk ride locked plug unplug play record rewind`. A puzzle that is solved ends with `done(w, it)` from `parts/finds/done.js`, once.

**What may never happen**

- No `Math.random`, no `Date`, no timers. Chance is `speck(x, y, n)` from `kit/paint/raster.js`, `luck(it)` for creatures, `spot.chance()` in passes. Time is `w.time` and `dt`. The same keys give the same game.
- Nothing that exists only in a browser in rules, and no canvas made while a file loads: the desktop player and the tests run the same files.
- Paint changes nothing: no `w.set`, no call, no sound, no dust, no field of a thing. Whole pixels, `fillRect` and `drawImage`; no gradients, blur, rotation or canvas text. What never changes is drawn once with `still` or `decor` from `kit/paint/decor.js`.
- Nothing floats without a support that can be seen. Stairs, steps, doors and cave mouths before ladders.
- She never dies and is never locked in: every place has a way out without a tool she may not have, and every puzzle can be begun again.
- Nothing hangs on colour alone or on hearing alone. Nothing flashes more than three times a second. Everything works and can be understood with `w.reduced`. The words page, game, glitch, lost and deleted are never to be read in the world.
- One thing costs at most 0.1 ms a step. Look around in `w.awake` every twelfth step, not in each (`beat(it, w)` in `creatures/being.js`).

**A kind of your own.** Look in `docs/parts.md` first; an option for a ready part is better than a second part. If two lands need it, it belongs in the kit. Write a function that returns `{ kind, ...options }` and one kind for all of them. Helpers that are there already: `shove(w, it, dx, dy)` and `boxFits` in `kit/boxes.js`, walking, flying, swimming and seeing in `kit/steer.js`, `load({})` in `parts/loads/load.js`, `being(name, hooks)` in `parts/creatures/being.js`, `ride(art)` in `kit/ride.js`, `pack` and `unpack` for long lists in `land.kept` in `kit/world/pack.js`.

```js
const kind = {
  returns: true,
  start: (it, w) => (it.down = w.kept(it) ? 1 : 0),
  prompt: (it) => (it.down ? null : 'Press'),
  use(it, w) {
    it.down = 1
    w.set(it.land, it.sets, true, true)
    w.keep(it)
  },
  paint: (it, b) => b.d('#cfa467', it.x - 5, it.y - (it.down ? 2 : 6), 10, it.down ? 2 : 6),
}
export const knob = (options) => ({ kind, ...options })
```

**Its test** plays it with keys, `node --test tests/lands/<land>.test.mjs`: that it works, that it still holds after `w.restore`, and that it cannot be spoiled by leaving, by a load or by pressing twice. Compare things with `===` or by name, never with `assert.equal` on a thing, a land or her: printing the difference takes all the memory there is.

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

`shoot.mjs` takes one picture, a strip of them (`--every`) or a whole land small (`--sheet`). Keys are held for so many steps, 120 a second: `down:3` is a tap that drops her through boards, `down:90` sits her down, `down+use:2` lays a load at her feet. `album.mjs` takes every room of a land as she sees it, without the buttons, and lays them out nine to a sheet. Both know `--weather`, `--gear`, `--found`, `--on` (signals), `--kept` (what the land remembers, as JSON), `--change` (what changes in it now), `--size 390x844` (a phone) and `--calm` (reduced motion). `listen.mjs` writes down what a walk sounds like and draws its pitches.

### In a test

`tests/helpers/land.mjs` puts her in a bench without a picture: `const { h, w, run, thing, events } = open(bench, { x, y, gear: ['cable'] })`, then `run('right+jump', 40)`. The tools can be asked as well: `check(def)` gives a list of problems, `explore(def, { from, gear })` what was reached. Compare things in a test with `===` or by name; a failing `assert.equal` on a thing or a land prints the whole world.
