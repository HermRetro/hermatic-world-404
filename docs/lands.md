# The lands

The lands are places cut from squares, with solid ground in every direction. Where no land has a room, the old road and its side trails lie. All of it shares one plane, one body, one camera, one light and one save.

This is the book of rules: how a land is written, what her body can do, how things work and what everybody agreed on. Read it once completely. Then look in [every ready part](parts.md), one line for each, and go from there to the chapter that explains it. Build nothing before you have looked there. `docs/code.md` says where every file lies, and [trying things out](tools.md) which tool says whether a land is in order: `node tools/lands/check.mjs <land>` after every change is the least. `tests/lands/book.test.mjs` holds this book against the code: her numbers are played with keys, and a hook or a call that is missing here fails.

## A land

```
src/lands/<land>/
  index.js        the definition, exported as default; nothing else
  rooms.js        maps and things, or rooms/ with one file for each part of the land
  look.js         its art, or look/
  parts/ puzzles/ kinds only this land has; puzzles, one file each, set down with at(col, row, ...)
  people.js finds.js passages.js behind.js furniture.js ...   as needed
  texts.js        every word somebody reads or hears; written by the writer, never by you
  drawings.js     what is drawn beside the papers of texts.js, by the same names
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
  materials: { 4: earth({}) },                     // other materials for the same signs, only in this room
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
| `;`         | climb boards air             | the same ladder in open air                                                          |
| `~`         | water                        | still water, its skin 3 px below the top of the row                                  |
| `^`         | thorn                        | winds her back                                                                       |
| `*`         | solid nothing                | nothing of this land: whoever lies below answers, another land, the old road or rock |

Letters and digits are things from the room's `things`. Their square is open and takes water, air or a hidden corner from its neighbours, water never from below.

`at(col, row, ...things)` from `kit/place.js` sets things down without a letter. Squares are counted from the land's upper left corner across all rooms, and a thing stands there as on a letter: on a floor whose first solid row is 30 it is at row 29. So a puzzle lies in one file and leaves the maps alone. `tools/lands/read.mjs` prints both ways of counting. A thing without `at` or letter has world `x` and `y`. `turned(map, quarters)` from `kit/tiles.js` turns a map.

### Look

`look` holds `materials: { 1: earth({}), 2: masonry({}), 3: timber({}) }`, `back: backing({})` and `backs` for the walls, `passes: [fittings(), growth({})]` (needed, painted into the ground once), `water`, `air: false` for no beams, mist and motes of the old road's woods, `backdrop(ctx, scene)` behind open air, `country: true` for the old road's woods there, `life(ctx, scene)` on the ground, `front(ctx, scene)` before her, `stands: [[12, 18], ...]` for the squares of the land where painted stands carry ground, so that `check.mjs` does not call it adrift, `screen(scene)` for effects, `wave(call, w)` for the colour of rings and `pages: { night: { ... } }` for what differs on a page. `burrows/look.js` is a short example; the chapter look-and-sound explains each of them, the brush and the lamps.

### Switched on, loaded, left

- An empty definition is there for every land, and `src/stream/` can fetch it. Its place, name, colour and the far ends of its rides are in `src/lands/places.js`. A land comes into the game when its name stands in `built` there. Do that as soon as the first room holds.
- Its fires go into `src/lands/fires.js`, its stops into `src/lands/stops/`, its loose squares into `src/lands/squares/list.js`. What it owes other lands stands in `tools/lands/agreed.mjs`. When it is finished it is written down in `tests/lands/whole.test.mjs`.
- It is loaded when she comes within 1500 px at the side or 1000 px above or below, or while its name is in `w.wanted`. It stays loaded until the game ends.
- Things are awake within 900 by 620 px of her. Whatever is `always` never sleeps. A thing that `returns` goes home after two seconds of sleep, on the old road after three minutes, unless `w.kept(it)`: when she comes near it again, or, if she had lifted it, as soon as she cannot see its home. That counts on while the whole land is out of reach.
- A load taken into another land goes home as soon as she leaves that land, unless something holds it. Loads stay where she left them on lifts, plates and water.
- **Saved** are `w.found` (every kept name), `land.kept`, rooms seen, visits and where she rested. A save only writes what has changed on this page since it last looked, name by name and value by value, so two tabs with the same game and an older page with a newer save lose nothing. **Not saved** are `land.state`, signals set without `keep`, and where things lie. After loading, `land.state` is `{}`, `ground` runs, every thing starts at home, then `start` runs. Winding back never changes what is saved. Neither that nor a cut may ever take away a square, a page or a tool.

### What options are called

One name means one thing in every part, and a part that is given an old name says the new one. `speed` and `pace` are pixels a second, `pace` for whatever walks or follows her. `period` is the seconds of one whole move: a swing to and fro, a turn, a snake one square on, water from one level to the next. `brisk` is a factor on the usual speed. `seconds` is how long something stays on, `wait` how long it stands at an end, `after` how long until it begins. `back` is what brings it home, of a room or a piece the wall behind; `reverse` the signal at which it runs the other way. `up` is pixels over the floor, `rise` and `sink` are squares. `style` is what it is made of (`'wood'`, `'iron'`, `'stone'`, `'brass'`), `look` which of its shapes it has, `tone` its colour.

### Pages, and ground that changes

`page` is asked for every column of pixels and every row, so it has to be quick and may read only `land.state`, `land.kept` and `w.time`. A thing with `page: 'night'` is only there where that page shows, one with `era: 'then'` only in the handheld, one with `era: 'now'` only outside it. While things are painted into its window `w.inHandheld` is true, for whatever looks different in there. In the same way `only: 'ripe'`, a signal or several as in `when`, lets any thing, ready part or load be there only as long as they hold; the parts that know `when` use it for what they do. In her hands a load lasts, whatever becomes of its page or signal. What becomes of a thing when its page or signal goes is told in [strange](parts/strange.md#pages).

- `w.change(land, { channel: 2 }, { if: 'lift' })` changes what `page` reads. Never write such a value yourself while she is there, or somebody ends in rock.
- `w.plane.put(land, { at: [col, row], map, page, if })` changes squares for good. The land has to keep a value for it and put the squares again in `ground`.

`if` says what happens to whoever would be inside rock: `wait` (as a rule; the change leaves out their place, `put` waits as a whole), `lift` (straight up as far as `up: 16` px, only then `aside: 4` px as well, then `or`), `refuse`, `let`, or a function of the body. Both answer true once it holds everywhere, so ask again each step; with `check: true` they only answer. Many squares that change often want a page. `tests/lands/benches/pages.js` shows all of it.

Three things that surprise everybody once:

- A load belongs to the land it lies in. Carried into another one it is no longer in `land.things`, so `land.things.find(…)` of its home gives nothing: keep the thing itself from `start` on, or be ready for `undefined`.
- A thing is painted only while its own place, `it.x` and `it.y`, is near the picture. Whatever it draws far from there, and whatever it takes far away, disappears with it: move the thing, or make a thing of its own there.
- A floor that moves sideways hangs level with the ground beside it or three pixels and more above. In between she steps from it onto the ground.

## Her body

`h.x`, `h.y` is the middle of her feet. She is 16 px wide and 34 tall, 20 when she crawls; below the knees she narrows, so slopes carry her. On her knees she gets up a step of one square as well, only slower, where the roof before the step lies three squares over the lower ground. All of this was played with keys.

| her numbers                               |          |
| ----------------------------------------- | -------- |
| run                                       | 196 px/s |
| run with a crate on her head              | 196 px/s |
| run with a stone on her head              | 196 px/s |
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

| the far side is | empty hands  | a crate      | a stone      |
| --------------- | ------------ | ------------ | ------------ |
| 3 up            | 6 / 7 / 7    | 6 / 7 / 7    | 4 / 5 / 6    |
| 2 up            | 7 / 8 / 8    | 7 / 8 / 8    | 6 / 7 / 7    |
| 1 up            | 7 / 9 / 9    | 7 / 9 / 9    | 6 / 8 / 8    |
| level           | 8 / 9 / 10   | 8 / 9 / 10   | 7 / 8 / 9    |
| 2 down          | 9 / 10 / 11  | 9 / 10 / 11  | 8 / 9 / 10   |
| 4 down          | 10 / 11 / 12 | 10 / 11 / 12 | 9 / 10 / 11  |
| 8 down          | 11 / 12 / 13 | 11 / 12 / 13 | 11 / 12 / 12 |

| limits                                             | works | does not |
| -------------------------------------------------- | ----- | -------- |
| a step she walks up, also crawling or with a load  | 1     | 2        |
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
- **Ground.** She walks up and down slopes of 45 degrees at full speed, on `/`, `[` and on stairs of `#`. A step of one square of the map she walks up and down by herself, one of two has to be jumped; a thing of that height stops her. She runs over a hole one square wide and falls through when she stands still on it.
- **Down** makes her crawl while she goes and sit when she stands and it is held for 0.2 s. Tapped on boards it drops her through; with Jump at once.
- **Water.** From two squares deep she swims, her feet 19 px under the skin. Out of it she jumps onto a ledge up to 2 squares above its surface, for more she needs steps, a slope or a rope that reaches into the water. A crate carries her. With a stone she walks on the bottom and cannot come out except by a slope or by dropping it.
- **Ropes.** She takes one within 8 px of its middle, with Up from the ground if it ends no higher than one square above, else out of a jump. She jumps off it 7 squares wide and 50 px high, and to a rope 12 columns away if she may land 8 rows lower. `|` leaves her hanging at its end, `$` lets her stand on top: let a rope reach two rows over the floor it leads to, or use `$`. Where only two rows are open above, she comes up on her knees. She does not climb with a load.
- **Umbrella** (`gear:umbrella`). Up held on the ground opens it. In a jump it opens at once when she lets go of Jump and presses it again near the top; only held, it opens when she already falls fast, which is too late for a gap. Leaps of 13 squares are easy on the level, 11 to one square up, 9 to two up; to three up 8 is hard. Falling she goes 2.3 squares to the side for each one down. Above her feet it needs 5 open rows. Not with a load.
- **Cable** (`gear:cable`): 144 px long, nine squares. **Handheld** (`gear:handheld`): shows the page `then`, and she goes on it while she looks. **E** takes the nearest thing within 14 px, and of two in one place the load. With Down held it lays down what is in her hands. On a rope she can pull and press, but not lift or wind.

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
| `leave(it, w)`               | its page went; what it still holds for that moment ends here. `beat(it, w)`: the held beat of 4:04 is over                 |
| `use(it, w, h)`              | E; answers an event for her gesture and the sound (`operate` if nothing)                                                   |
| `prompt(it, w)`              | the word on the button, best one of `prompts` in `src/lands/words.js`, or null when it does not answer now                 |
| `wants(it, w, load)`         | the word instead of `prompt` while she carries something; without it `prompt` answers then too, except on loads and `both` |
| `first(it, w)`               | px by which it is preferred when several are in reach                                                                      |
| `passing`                    | true for a small thing nothing depends on: whoever goes on holding E after it has answered opens her handheld              |
| `touch(it, w, h)`            | every step in which she overlaps it, after she has moved                                                                   |
| `hear(it, w, call)`          | something was called near it: `{ name, x, y, by, range, note, voice, sound, after, from, through }`                        |
| `box(it, w)`                 | `{ left, top, right, bottom, ledge? }` or a list: solid, collected before the step                                         |
| `floor(it, x, w)`            | height of its curved ground there or null; `floorAt` adds `{ slip, side, firm, others }`                                   |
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
| `summon(it, w, y)`           | somebody calls a lift; `admit(it, w, person)` lets a person on or through; `it.guest` is whom a door has let in            |
| `given(it, w)`               | somebody has taken it out of her hands for good, just before it is gone                                                    |
| `follows(it, w)`             | true if it goes with her over a `w.shift`; `shifted(it, w, dx)` moves what it remembers                                    |
| `paint(it, b, w, t)`         | in paint: behind her, in world pixels, sorted by `layer`                                                                   |
| `over(it, b, w, t)`          | in paint: after the water; `near(it, b, w, t)` before her, in the dark with `shaded`                                       |
| `atop(it, b, w, t)`          | in paint, on the old road: after everything the old trails have standing there, and behind her                             |
| `shade(it, lights, view)`    | in paint: takes light away; `screen(it, w)` answers effects over the picture                                               |
| `mark(it, w)`                | for the map: `'fire'`, `'stop'`, `'left'`, `'bar'` or null                                                                 |
| `hum(it, w)`                 | what the handheld records there, a name or `{ name, loud }`                                                                |

Flags: `always`, `returns`, `shaded`, `reach`, `layer`, `grip`, `steps`, `sign` (place of the E mark), `both` (needs both hands), `stands` (not from a rope), `runsOn` (a clock in it: it steps while its page is gone), `paintsWater`, `floats`, `animal`, `sound`, `name`. Only their own families of parts read `hole`, `net`, `plugs`, `ring`, `touchedBy`, `toolPoint`, `acceptsTool`, `stamp`, `tunes`, `winds`, `outline`, `shapes`, `tall`, `nest`, `breaks`, `shards`, `buried`, `rolls`, `pace`, `lifts`, `naps`, `place`, `square`.

Use `sign: { x, y }` to shift the E mark from its usual place above the thing. A wide thing can set `it.sign` as she moves along it. The mark stays over the visible part on a narrow screen. On a tall window or cord, `sign: { x, rise: 59 }` puts the mark 59 pixels above her feet as she swims up, with the bottom of the thing as the lowest starting point.

**One step** goes in this order: time, sky, sounds arriving (`hear`) · waking and sleeping, `pool` · `box`, `floor`, `rope` · held places let go · her hands, then E (`use`) · `light` · `step` of the lands · `step` of the things · `push`, her body, `landed` and `bumped` · `touch` · thorns · hidden corners, darkness. So a thing that moves solid ground uses `w.glide`; setting `it.x` alone counts one step later. While she is wound back everything after the held places rests, while she reads a paper everything rests. During `w.stopped` only she moves: no `step` and no `push` is called. A `w.call` out of a step is heard at once.

**One picture**: backdrop, ground, `life`, `paint` by layer, water, `over`, covers of hidden corners, `shade`, effects, darkness, she, `near`, `front`, rings, the E mark, words. Things are painted only while awake and near the picture. `t` stands still with reduced motion.

### The world, `w`

All of these may be called from hooks of the rules. **Those marked o only read and may be used in paint as well.** Nothing else may.

|     | **signals, things, saves**                                                                                                                                                                                                                                                                                                                                      |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| o   | `w.on(land, name)`: a signal; `'marsh/gate'` asks another land. `w.meets(it, when)`: all that a thing waits for                                                                                                                                                                                                                                                 |
|     | `w.set(land, name, value, keep)`: sets it, and `keep` saves it. A name with a colon only ever goes on                                                                                                                                                                                                                                                           |
|     | `w.keep(it)`: remembers a thing by its `id`. `w.save()`: writes the save now; it happens within a second anyway                                                                                                                                                                                                                                                 |
| o   | `w.kept(it)`, `w.found.has(name)`: remembered for good. `w.keptOf(id)`: what another land keeps. `w.visits(id)`: how often she came                                                                                                                                                                                                                             |
| o   | `w.here(it, old)`: whether it is there on the page that shows. `w.sideOf(it)`: `'now'`, `'then'`, `'both'` or null                                                                                                                                                                                                                                              |
| o   | `w.carts`, `w.seen`, `w.rest`: old cartridges found, rooms seen, where she rested                                                                                                                                                                                                                                                                               |
|     | `w.add(land, spec)` with `x`, `y` in the world, `w.remove(it)`: things that come and go. `w.begin(it)`: sends one home                                                                                                                                                                                                                                          |
|     | `w.wanted.add(id)`: loads a land from afar. `w.missing`: those still on their way                                                                                                                                                                                                                                                                               |
| o   | `w.awake`, `w.lands`, `w.landOf(x, y)`, `w.room(h)`: things near her, lands by name, whose place it is. `w.among.loose` are those near her that lie about, `w.rouse(it)` wakes one far away                                                                                                                                                                     |
| o   | `w.carried`, `w.lifted`, `w.company`: what is on her head, what she ever lifted, who walks with her                                                                                                                                                                                                                                                             |
|     | `w.target(h)`: what E would take. `w.operate(it)`: presses E on it. `w.handled`: `{ it, x, y }` of the last E, or `{ it, hers: true }` when a gift is in her hand; it moves her arm                                                                                                                                                                             |
| o   | `w.touching(it, body, margin)`: whether they overlap. `w.covered(it)`: whether a hidden corner still hides it                                                                                                                                                                                                                                                   |
| o   | `w.boxes`, `w.boxesOf(it)`, `w.floors`, `w.ropes`, `w.pools`, `w.poolsOf(it)`: what the hooks of all things near her answered                                                                                                                                                                                                                                   |
|     | **moving and ground**                                                                                                                                                                                                                                                                                                                                           |
|     | `w.glide(it, x, y)`, `w.glide([[a, x, y], ...])`: moves boxes with all that stands on them. False, and nothing moved, if somebody would be squeezed                                                                                                                                                                                                             |
|     | `w.could(it, dx, dy)`: whether it could go. `w.stuck`: what was in the way. `w.place(moves)`: sets down elsewhere at once, she does not come along                                                                                                                                                                                                              |
| o   | `w.load(it)`: weight on it, also from below; she is 1, a crate 1, a stone 2. `w.rests(other, it)`: whether one lies on the other                                                                                                                                                                                                                                |
|     | `w.turn(it, on, { room, y })`: turns her, a load or an animal over. With `room` she only turns where she fits; `y` puts her feet elsewhere                                                                                                                                                                                                                      |
| o   | `w.footing(h)`: what she stands on. `w.drop(h)`: how far down the ground is. `w.grip(h)`, `w.slide(h)`: how it holds and slides                                                                                                                                                                                                                                 |
|     | `w.change(land, values, options)`, `w.plane.put(land, options)`: ground that changes, see above                                                                                                                                                                                                                                                                 |
|     | `w.shift(dx, { also })`: moves her and all that is hers to a place that looks the same; only from the `step` of a land                                                                                                                                                                                                                                          |
| o   | `w.plane.filled(x, from, to, old)`, `w.plane.boards(x, y, old)`, `w.plane.wet(x, y, old)`, `w.plane.sharp(x, y, old)`, `w.plane.rope(x, y, old)`: the squares                                                                                                                                                                                                   |
| o   | `w.plane.landAt(x, y)`, `w.plane.pageAt(x, y, old)`, `w.plane.stuffAt(x, y, old)`, `w.plane.bitsAt(col, row)`: land, page, material, flags there                                                                                                                                                                                                                |
|     | **water, light, sky, sound, words**                                                                                                                                                                                                                                                                                                                             |
| o   | `w.levelAt(x, y)`: height of the water there or null; `w.skinBetween(x, from, to)`: the highest of a basin between two heights. `w.surface(h)`: of the water she is in                                                                                                                                                                                          |
| o   | `w.lit(x, y, hot)`: light there, 0 to 1; `w.lights` all of it. `w.dark`, `w.quiet`: how dark and how still it is round her. `w.starry(x, y)`: whether stars show                                                                                                                                                                                                |
| o   | `w.hour()`: 0 to 24. `w.weather()`: `clear rain storm fog snow wind stars`. `w.sheltered(x, y)`: whether rain keeps out                                                                                                                                                                                                                                         |
| o   | `w.sky.at(x)`: amounts of rain, wind, night. `w.sky.clock()`, `w.sky.day()`: the clock outside. `w.sky.struck`: the hour that strikes now. `w.sky.asked()`: a weather that was ordered                                                                                                                                                                          |
|     | `w.sky.setHour(hour)`, `w.sky.setWeather(kind, seconds)`: for whoever has a hand in them                                                                                                                                                                                                                                                                        |
|     | `w.call(name, x, y, by, range, { note, voice, sound, after, shown })`: creatures hear it (260 px), she sees a ring. `after` is the call it answers                                                                                                                                                                                                              |
|     | `w.play(it, note, { name, up, over, color, range })`: a note 0 to 4, shown at its height. Everything with a pitch goes this way                                                                                                                                                                                                                                 |
|     | `w.noise(name, x, y, more)`: a sound only. `w.hold(name, { id, pitch, gain, x, y })`: one that lasts while it is asked for each step                                                                                                                                                                                                                            |
| o   | `w.bar`: how far the bar of the music is, 0 to 1. `w.rings`: rings in sight. `w.line`, `w.paper`: what is being said and read                                                                                                                                                                                                                                   |
|     | `w.say(text, it, { murmur })`: speech over a thing. `w.read(paper)`: a paper she holds. `w.beside = { text, until }`: a line for whoever has the page read aloud                                                                                                                                                                                                |
|     | **effects, time, her**                                                                                                                                                                                                                                                                                                                                          |
|     | `w.puff({ x, y, vx, vy, spread, wide, tall, count, life, gravity, drag, size, floor, colors, glow })`: dust, sparks, drops; at the height `floor` they lie down                                                                                                                                                                                                 |
|     | `w.glance(x, y, seconds)`: the camera looks there, and what it shows is awake. It comes back early when she sets off anew. `w.shake = 0.2`: it trembles, never with reduced motion                                                                                                                                                                              |
|     | `w.hurt(h, why)`: winds her back to safe ground. `w.event ??= 'found'`: an event out of a `step` or `touch`                                                                                                                                                                                                                                                     |
| o   | `w.rewinding`: she is being wound back. `w.stopped`: seconds that time still stands at 4:04                                                                                                                                                                                                                                                                     |
| o   | `w.time`, `w.ticks`: seconds and steps played. `w.reduced`: reduced motion. `w.hero`: her. `w.shifted`: how far `w.shift` has moved her in all                                                                                                                                                                                                                  |
| o   | `w.gear.has('cable')`: what she owns. `w.gear.lights()`: her own light. `w.gear.tools`: `carry`, `stick`, `handheld`, `cable`, `umbrella`, `caplamp`, `pocket`                                                                                                                                                                                                            |
|     | `w.gear.give('cable')`: a tool for good. `w.gear.tools.carry.lift(it)`: a load on her head                                                                                                                                                                                                                                                                      |
| o   | Handed in from `src/lands/lists.js`, because the kit knows no land: `w.travel` with all `stops` and the `legs` between them, `w.squares` with the `loose` and the `great` ones, `w.rounds` of the postman, `w.agreed` signals. Only the people everybody meets in several lands live in the kit, in `parts/folk/`. `w.game` is only for journeys between places |

Finds, gifts, tapes, letters handed over and squares that come home say through `w.beside` what she has now. A thing of your own does it with `got(w, 'item:key')` or `aloud(w, text)` from `kit/text/gained.js`.

Of the tools, parts use `stick.left` seconds, `stick.lit`, `stick.take(seconds)`, `stick.douse()`, `handheld.sees(x, y)`, `handheld.drop(h)`, `cable.offer(it, h)`, `cable.plug(it, h)`, `cable.far(it)` the socket at the other end, `cable.hanging`, `cable.strain(it)` lets go when pulled too far, `cable.drop(h)`, `umbrella.covers(x, y)`, `umbrella.fill()` lets warm air open it.

### Her, `h`

`h.x h.y h.vx h.vy h.dir` where she is and goes · `h.ground` the thing under her, `{ kind: 'ground' }` for rock, or null · `h.low` crawls · `h.sit` seconds sitting, `h.settled = true` lets her sit down by herself until she moves · `h.downFor` seconds Down is held · `h.swimming` · `h.gliding` · `h.aloft` carried by air · `h.flung` thrown, keeps its speed · `h.sliding` · `h.shows` until when she looks at what she has just got · `h.looking` and `h.old` through the handheld · `h.recording` · `h.turned` upside down · `h.against` the thing she pushes · `h.impact` speed of the last landing · `h.lastFloor` height she left · `h.leapt` the thing she jumped from · `h.trail` her last places · `h.rewound` `{ at, why }` · `h.carry` how the load lies · `h.coyote`, `h.buffer`, `h.grip`, `h.landing`, `h.dropping` timers · `h.weight()`.

Rules may change `h.vx`, `h.vy`, `h.flung`, and take her over:

- `h.ride = { land, step(h, input, dt), stance, safe, prompt(), cover }` moves her completely; whoever set it ends it with null. Use `kit/parts/rides/ride.js` for anything on a line. `h.hold = { kind, step(h, input, dt), stance, weight, turn, prompt() }` while she hangs from something; `prompt` is the word on the button meanwhile.
- `stance`: `stand`, `sit` (on a seat), `rest` (flat on what carries her), `slide` (down something steep), `gift` (what she has just got sits on her head), `hang` (from a bar before her chin, 17 px over her feet; with `x` and `y` in `h.hold` from a rope that comes from there), `swing` (on the end of a rope straight above her, which has to reach down to those hands), `climb`, `haul` (what is tied behind her, its end 20 px over her feet), `fall`, `swim`, `glide`, `crank` (with `turn`, or with `hands(h)`: where both her hands are, the near one first), `lie`, `hold`. A kind with `use` says with `grip(it, h)` where her hand goes, as `[x, y]`; without it that is where the thing is nearest. `h.wears = 'cloak' | 'coat' | 'boots'` and `h.holds = 'stick' | 'carry' | 'look' | 'read'` dress her until she leaves the land.
- `act(h, 'nod' | 'tell' | 'tilt' | 'no' | 'startle')` from `kit/stance.js` is a gesture. `hands(h)` gives places of her hands, in paint only.
- `input` in `push`, `ride` and `hold`: `left right up down`, `held` (Jump), `holdUse` (E), `holdTool` (F) while pressed; `jump use tool upTap drop` only in the first step.

## What everybody agreed on

**Names.** With a colon they belong to the whole world and are asked for bare: `gear:` `item:` `tape:` `page:` `letter:` `sent:` `sky:` `odd:` `square:` `home:` `fire:` `lantern:` `girl:` `with:` `shelf:` `known:`. Everything else belongs to its land and is saved as `<land>/<id>`, a kept signal as `on:<land>/<name>`. No land sets a signal of another; what goes between lands is a name with a colon, listed in `tools/lands/agreed.mjs`. Never rename an `id` that was published.

**Calls** creatures know: `thud crack splash bell knock whistle creak roar rustle pop clank gust hoot croak step land done hush` and `tune:<name>`. `thud crack roar pop` startle. Every bell calls `bell` and says with `sound` how it rings.

**Events** of `use` and `w.event`: `operate lift drop throw light camp gear found secret square mend read leaf talk ride locked plug unplug play record rewind`. A puzzle that is solved ends with `done(w, it)` from `parts/finds/done.js`, once.

**What may never happen**

- No `Math.random`, no `Date`, no timers. Chance is `speck(x, y, n)` from `kit/paint/raster.js`, `luck(it)` for creatures, `spot.chance()` in passes. Time is `w.time` and `dt`. The same keys give the same game.
- Nothing that exists only in a browser in rules, and no canvas made while a file loads: the desktop player and the tests run the same files.
- Paint changes nothing: no `w.set`, no call, no sound, no dust, no field of a thing. Whole pixels, `fillRect` and `drawImage`; no gradients, blur, rotation or canvas text. What never changes is drawn once with `still` or `decor` from `kit/paint/decor.js`.
- Nothing floats without a support that can be seen. Stairs, steps, doors and cave mouths before ladders.
- She never dies and is never locked in. If rock closes round her all the same, she ducks, slips into a gap within 40 px (160 where she comes in, and only after the first step of the land), or is wound back to the last place that is open. So a test that sets her into rock finds her somewhere else. That is for accidents: every place has a way out without a tool she may not have, and every puzzle can be begun again.
- Nothing hangs on colour alone or on hearing alone. Nothing flashes more than three times a second. Everything works and can be understood with `w.reduced`. The words page, game, glitch, lost and deleted are never to be read in the world.
- One thing costs at most 0.1 ms a step. Look around in `w.awake` every twelfth step, not in each (`beat(it, w)` in `creatures/being.js`).

**A kind of your own.** Look in [every ready part](parts.md) first; an option for a ready part is better than a second part. If two lands need it, it belongs in the kit. Write a function that returns `{ kind, ...options }` and one kind for all of them. Helpers that are there already: `shove(w, it, dx, dy)` and `boxFits` in `kit/boxes.js`, walking, flying, swimming and seeing in `kit/steer.js`, `load({})` in `parts/loads/load.js`, `being(name, hooks)` in `parts/creatures/being.js`, `ride(art)` in `kit/parts/rides/ride.js`, `pack` and `unpack` for long lists in `land.kept` in `kit/world/pack.js`.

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
