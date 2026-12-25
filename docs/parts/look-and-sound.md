# Look and sound

How a land gets its own face and voice: its rock, its walls, what hangs and stands there, what one hears. How maps are written stands in [the lands](../lands.md). Lamps, the dark, the hour and water stand in [water, light, sky](water-light-sky.md), who lives in the distance in [life](life.md#behind-and-in-front), pages, tapes and effects on the picture in [strange](strange.md).

Everything shown here stands in `tests/lands/benches/guide-look-and-sound.js`, a land called the dye works that is not in the game. Paths in the examples are as seen from `src/lands/<land>/`.

| you want                                           | take                                                                                                                                            |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| another rock or wall                               | [`earth`](#earth), [`masonry`](#masonry), [`timber`](#timber), [`plate`](#plate), [`backing`](#backing), or [your own](#a-material-of-your-own) |
| boards, ropes, ladders, thorns to be seen at all   | [`fittings`](#fittings)                                                                                                                         |
| grass, spikes and stones along natural rock        | [`growth`](#growth)                                                                                                                             |
| something repeated along the ground                | [a pass of your own](#a-pass-of-your-own)                                                                                                       |
| one piece of furniture                             | [`decor`](#decor)                                                                                                                               |
| a picture of a place: a map, a model, a television | [`small`](#small)                                                                                                                               |
| a painted detail inside `life` or a kind           | [`still`](#still)                                                                                                                               |
| somewhere to sit, a voice behind a wall, a drip    | [places](#places-that-are-something-by-themselves)                                                                                              |
| something nearer than she is                       | `near` of a thing, or [`look.front`](#looklife-and-lookfront)                                                                                   |
| a thing that makes a noise when something happens  | [`w.noise`](#wnoise)                                                                                                                            |
| … that creatures and listening things must hear    | [`w.call`](#wcall)                                                                                                                              |
| … with a pitch that belongs to a riddle            | [`w.play`](#wplay)                                                                                                                              |
| … that goes on as long as it runs                  | [`w.hold`](#whold)                                                                                                                              |
| … again and again by itself                        | [`source`](#source)                                                                                                                             |

## The order of a picture

From the back to the front:

1. `look.backdrop`, only seen through `:` squares
2. the ground: `look.back`, the rock, all `passes`. Painted once in cells of 256 px and kept. A cell is made in many short sittings, ahead of her; one that is in sight before it is done shows in plain squares of its colours until then
3. `look.life`
4. `paint` of all things, by `layer`, low first; 0 if it says nothing
5. water, then `over` of all things
6. what covers corners nobody has found, dust and sparks, then the `dark` of the room with holes where `emit` shone
7. she
8. `near` of all things, then `look.front`
9. rings, the E, words

What follows from it:

- Nothing drawn in `paint` can ever be before her, whatever its `layer`. For that there is `near`.
- She is never darkened. What `near` and `front` draw is not either, so that signs and words over her head stay readable. A thing that belongs to the room says `shaded: true` on its kind (or `shaded: (it) => …`), and its `near` lies in the same dark with the same holes. In `front` it is `scene.shade((ctx) => …)`: what is drawn on that `ctx` is darkened. Whatever passes in the `front` of `withBackdrop` is.
- `emit` in `near` glows, but cuts no hole into the dark behind her. Emit in `paint`.
- Light goes through rock. A lamp close to a wall lights the room behind it as well.

## `look`

What `<land>/look.js` exports and the land names as `look`.

| key                         | default |                                                                                                                                                                                                                                                                                                                                                                                                                                                        |
| --------------------------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `materials`                 | needed  | `{ 1: …, 2: … }` up to 6. One that is missing looks like 1                                                                                                                                                                                                                                                                                                                                                                                             |
| `back`                      | needed  | the wall behind `.`                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `backs`                     | none    | walls by name, for rooms with `back: 'name'`                                                                                                                                                                                                                                                                                                                                                                                                           |
| `passes`                    | `[]`    | what is painted into the ground, in this order                                                                                                                                                                                                                                                                                                                                                                                                         |
| `country`                   | `false` | `true`: the woods and hills of the old road stay behind the open air of the land                                                                                                                                                                                                                                                                                                                                                                       |
| `repeats`                   | none    | every so many px ground and wall look the same again, see [shift](strange.md#shift)                                                                                                                                                                                                                                                                                                                                                                    |
| `backdrop`, `front`, `life` | none    | `(ctx, scene) => void`, every frame                                                                                                                                                                                                                                                                                                                                                                                                                    |
| `former`                    | none    | `(b, view) => void`: the distance behind the open air of the old page, in the window of the handheld. `view` has `x`, `y`, `w`, `h` of the window in world px, `world`, `land` and `t`. Any colour is sorted into the four `tones` of `paint/oldpage.js`; whoever paints with those gets exactly them. Without it there are only clouds                                                                                                                |
| `beyond`                    | none    | `{ left, top, right, bottom }`: the backdrop goes on so many pixels past the land. Without it the land and the woods of the old road mingle in patches there, 330 px deep at its sides, as far as it stands over the ground of the road. With it they mingle at its outer edge, unless `fades: true` says that the land fades out there by itself. With `rock: true` it is the rock of its edge that goes on, each side with the page that shows there |
| `fringe`                    | none    | `[{ at, size, frays: 'left top' }]`: single pieces of the land's rock past its edge, in its squares, where the old road or a neighbour leaves no room for `beyond`. They crumble away on the sides that `frays` names. One that goes up to the bottom of another land says so, `joins: 'waterworks'`, and goes over raggedly into it                                                                                                                   |
| `air`                       | `true`  | `false`: no beams, mist and motes of the old road's woods                                                                                                                                                                                                                                                                                                                                                                                              |
| `reach`                     | 32      | how many pixels deep the light on edges goes into the rock, so that covers hide all of it                                                                                                                                                                                                                                                                                                                                                              |
| `pages`                     | none    | `{ night: { materials, back, backs, passes } }`, only what differs                                                                                                                                                                                                                                                                                                                                                                                     |
| `water`                     | blue    | see [water](water-light-sky.md#still-water)                                                                                                                                                                                                                                                                                                                                                                                                            |
| `dark`                      | black   | what the [dark](water-light-sky.md#dark) is made of, `'#rrggbb'`: a blue night, brown dust                                                                                                                                                                                                                                                                                                                                                             |
| `wave`, `screen`            | none    | see [strange](strange.md#effects-on-the-picture)                                                                                                                                                                                                                                                                                                                                                                                                       |

Signs in the map and their material: `#` 1, `=` 2, `%` 3, `&` 4, `@` 5, `+` 6. 1, 4 and 5 are natural and roll, 2, 3 and 6 keep their corners. That is a matter of the sign, not of the paint: `masonry` on `#` gives rolling bricks.

- Give all materials of a land the same `deep`. Where two meet inside the rock, two different ones show as a hard edge.
- Where two rooms with different `back` meet, the line between the walls wanders a little. A door or a pillar there hides it.
- `.` beside `:` is a hard edge in steps of 16 px. It needs a frame ([recipe 3](#3-a-window)) or rock between them.
- Six are not enough for a large land: a room may name its own for the same signs, `materials: { 4: … }` beside its `map`. They hold for the squares of that room, and what it does not name it takes from the look. A [piece](moving.md#piece) keeps those of the look.
- The woods of the old road are never seen behind the open air of a land. Where it has no `backdrop` the sky of the world shows.
- A page of the look cannot change `backdrop`, `life`, `front` or `water`. Ask `w.plane.pageAt` in them instead.

### A complete look

`look.js` of the dye works: warm earth, wet green tiles, wood, moss, salt, copper plates, two walls, washing under the roof, and a second page for the room whose dye has run.

```js
import { ink, peach, cream } from '../../art/brush.js'
import { earth, masonry, timber, plate, backing } from '../kit/paint/matter.js'
import { fittings, growth } from '../kit/paint/fittings.js'
import { drift, speck, tint } from '../kit/paint/raster.js'

// A ground of one's own: `up`, `down`, `across` are the pixels to the open above, below and beside.
const salt = {
  soft: true,
  deep: '#1c2440',
  tone(x, y, up, down, across) {
    if (up < 3) return tint(up ? '#d5dcec' : '#fff3bb')
    if (Math.min(up, down, across) > 26) return tint(salt.deep)
    return tint(
      speck(x, y, 5) > 0.97 ? '#8d86a8' : drift(x * 0.04, y * 0.3) > 0.5 ? '#414a72' : '#333b60',
    )
  },
}

// Fired tiles before a wall: `wall` is what `backing` made, `tone(x, y, gap)` the colour of one pixel.
const tiled = (wall, joint) => ({
  tone(x, y, gap) {
    const row = Math.floor((y - 4) / 12)
    const v = y - 4 - row * 12
    const u = (((x + (row % 2) * 10) % 20) + 20) % 20
    return gap > 6 && (v === 0 || u === 0) ? tint(joint) : wall.tone(x, y, gap)
  },
})

// Strips of cloth hung up to dry under a natural roof, one in seven squares.
function washing(b, s, k) {
  if (!s.matter().soft) return
  if (!(s.flags & k.solid) || !s.open(0, 1) || !s.open(0, 2) || !s.open(0, 3)) return
  if (s.is(0, 1, k.air | k.water) || s.chance() > 0.15) return
  const top = s.roof(8) - 2
  const long = 20 + Math.round(s.chance() * 14)
  const [dark, light] = s.chance() < 0.5 ? ['#6d3945', '#a45658'] : ['#26505c', '#3f8a8a']
  b.d(ink, s.x - 6, top, 12, 3)
  b.d(ink, s.x - 5, top + 2, 10, long + 1)
  b.d(dark, s.x - 4, top + 3, 8, long - 1)
  b.d(light, s.x - 4, top + 3, 3, long - 1)
}
washing.along = 4
washing.across = 1

export const look = {
  materials: {
    1: earth({ floor: ['#ffcc87', '#c98446', '#7a4a4e', '#46324a'], deep: '#17142b' }),
    2: masonry({
      face: '#2b4a58',
      light: '#3b6d72',
      rim: '#5fa89c',
      mortar: '#14233a',
      worn: '#243d4d',
      cap: ['#d5f2dc', '#6fb0a5'],
      deep: '#111c33',
    }),
    3: timber(),
    4: earth({ floor: ['#d5f2dc', '#6fb0a5', '#3f5f72', '#2c3f5a'], deep: '#17142b' }),
    5: salt,
    6: plate({ face: '#6d4148', light: '#a5643c', rim: '#ffcc87', seam: '#2a1c33', dark: '#54344a' }),
  },
  back: backing({ tones: ['#17152f', '#1d1a38', '#251f41', '#2d254a'] }),
  backs: {
    tiles: tiled(
      backing({ tones: ['#16203a', '#1a2844', '#1f314e', '#253b58'], grain: 0.5 }),
      '#141c35',
    ),
  },
  passes: [
    fittings(),
    growth({ roots: 0.12, floor: (b, s) => s.chance() < 0.3 && b.tuft(s.x, s.floor(8), 4) }),
    washing,
  ],
  // The same rooms after the dye has run out: only what is named here is different.
  pages: { dyed: { back: backing({ tones: ['#2b1733', '#3a1c3c', '#4b2445', '#5c2f4b'] }) } },
}
```

## Ground and walls

All from `../kit/paint/matter.js`. They return a material for `look.materials`, `backing` a wall for `look.back`. Colours are `'#rrggbb'`. They set and keep nothing.

### `earth`

Natural ground with a light rim to walk on, worn edges and stones inside. For `#`, `&`, `@`.

| option               | default                                           |                                   |
| -------------------- | ------------------------------------------------- | --------------------------------- |
| `floor`              | `['#ffcc87', '#bf7161', '#555073', '#3a3656']`    | from the rim inwards              |
| `floorDepths`        | `[2, 4, 10, 17]`                                  | px where each ends                |
| `roof`, `roofDepths` | `['#a25e56', '#533951', '#302743']`, `[2, 7, 15]` | the underside                     |
| `side`, `sideDepths` | `['#654257', '#3a3455', '#262746']`, `[2, 7, 12]` |                                   |
| `deep`, `joint`      | `'#11172f'`, `'#3a3656'`                          | the inside, and the lines into it |
| `every`              | `12`                                              | px from one joint to the next     |
| `fleck`              | `'#fff3bb'`                                       | single bright pixels on the rim   |
| `stones`             | four tones                                        |                                   |

```js
4: earth({ floor: ['#d5f2dc', '#6fb0a5', '#3f5f72', '#2c3f5a'], deep: '#17142b' }) // moss
```

The first colour of `floor` is what a player follows with their eyes. Keep it the lightest thing in the room besides lamps.

Where two grounds are the same rock, one lit and one in the dark, write `{ ...earth({…}), mingles: true }` for both: then the border between them wanders. Where one lies over the other, take [`seams`](#torn-and-seams).

### `masonry`

Bricks with a pale coping where one walks. For `=`.

| option                  | default                               |                                                                  |
| ----------------------- | ------------------------------------- | ---------------------------------------------------------------- |
| `face`, `light`, `worn` | `'#463148'`, `'#714052'`, `'#30243c'` | bricks                                                           |
| `rim`, `mortar`         | `'#ad6059'`, `'#191934'`              |                                                                  |
| `cap`                   | `['#ffcc87', '#bf7161']`              | the edge she walks on                                            |
| `course`, `brick`       | `8`, `16`                             | px high, px long. 16 is one square, so take 8 or 16 for `course` |
| `fade`, `deep`          | `34`, `'#151532'`                     | after so many px it is only `deep`                               |

### `timber`

Planks lying flat, with nails. For `%`. Options: `face: '#6d3945'`, `light: '#9f514b'`, `rim: '#ffcc87'`, `gap: '#2a1c33'`, `dark: '#4b2a3d'`, `nail: '#ffcc87'`, `deep: '#1b1730'`, `board: 8` px high, `fade: 60` px.

### `plate`

Riveted metal. For `+`. Options: `face: '#3c4a66'`, `light: '#5b7590'`, `rim: '#a9d3d8'`, `seam: '#1a2140'`, `dark: '#2c3654'`, `deep: '#151c38'`, `across: 32` px from seam to seam, `fade: 48` px.

### `backing`

The wall behind `.`: a few close tones in soft shapes, darker near the rock.

| option  | default                                        |                                                       |
| ------- | ---------------------------------------------- | ----------------------------------------------------- |
| `tones` | `['#141a36', '#191f3e', '#202a4c', '#253458']` | dark to light                                         |
| `reach` | `34`                                           | px from the rock until it is at its lightest          |
| `grain` | `1`                                            | how much the shapes stand out; 0.5 is calmer, 0 plain |

Neighbouring tones should differ by 5 to 10 of 255 in each part. More, and the wall looks like a landscape that one could walk into. The lightest tone decides what can be read before it, see [what reads](#what-reads-and-what-vanishes).

### A material of your own

An object `{ soft, deep, stones, tone(x, y, up, down, across) }`. `x`, `y` are world pixels, the other three the pixels to the open above, below and beside, 60 at most. It returns a colour from `tint('#rrggbb')`. `soft: true` gives worn edges and lets `growth` in. A wall is `{ tone(x, y, gap) }`, `gap` the pixels to the nearest rock, 120 at most.

From `../kit/paint/raster.js`: `speck(x, y, salt)` is a number from 0 to 1 for each pixel, `drift(x, y, salt)` soft noise with one hill for every whole number, so multiply `x` and `y` by 0.02 to 0.3. `salt` in [the look](#a-complete-look) is a material, `tiled` a wall that lays joints over a `backing`.

`tone` runs for every pixel of a cell. No `Math.random()`, no new arrays, no `w`: the picture is kept, and has to be the same when it is painted again.

## Fittings and growth

From `../kit/paint/fittings.js`, for `look.passes`. Fittings first, or grass lies under the boards.

### `fittings`

Draws the squares `-` `_` boards, `|` `!` ropes, `$` ladders and `^` thorns. **Without it they are there and cannot be seen.** Boards beside a wall get brackets, others hang from ropes, or stand on posts if the floor is at most 9 squares below and clearly nearer than the roof.

| option   | default                             |                                                           |
| -------- | ----------------------------------- | --------------------------------------------------------- |
| `plank`  | `['#c57351', '#9f514b', '#6d3945']` | light to dark                                             |
| `rim`    | `'#ffcc87'`                         | the edge she stands on                                    |
| `cord`   | `'#d48a59'`                         | ropes, ladders                                            |
| `prop`   | `['#694459', '#bf7161']`            | the posts and brackets that carry the boards              |
| `vine`   | none                                | `(b, s, k) => void`, draws `\|` and `!` instead of a rope |
| `thorns` | `['#2b1b33', '#7a3a4c', '#ffb27e']` | inside, middle, tips                                      |

A ladder through boards: write `$` in the row of the boards too, and leave three open rows above it. With two her head touches the roof 2 px before her feet are up, and she hangs there. `clockChain` from `../kit/paint/links.js` is a `vine`: the chain of the clockwork, for whoever lies below it. `sling(b, x, from, to, tone)` from the same file draws a rope from one height to another in a pass of your own.

### `growth`

Spikes, roots and stones on natural rock. Only on materials that are `soft`; stones also in others that have `stones`.

| option            | default                          |                                                              |
| ----------------- | -------------------------------- | ------------------------------------------------------------ |
| `floor`, `roof`   | none                             | `(b, s, k, scene)`, called for every square of floor or roof |
| `spikes`, `spike` | `0.55`, `['#191930', '#414568']` | share of the roof squares, colours                           |
| `roots`           | `0.3`                            | share of the roof squares                                    |
| `stones`          | `0.24`                           | share of the squares inside the rock                         |

```js
growth({ roots: 0.12, floor: (b, s) => s.chance() < 0.3 && b.tuft(s.x, s.floor(8), 4) })
```

Spikes and roots end over her head, 38 px above the floor; where the passage is lower than that they are 6 px stubs. If something of your own hangs from the roof as well, take `roots: 0.12` or less.

### `torn` and `seams`

From `../kit/paint/edges.js`, for `look.passes` before the fittings: nothing ends along the squares any more.

`torn({ edge, most, straight })` lets the wall behind `.` break off unevenly in the `:` squares beside it. `edge` is the colour of the line along the break (`null` for none), `most` how far it reaches into the open, up to 15 px. `straight(s)` says whether it ends in a frame at this square instead.

`seams({ over, edge, most })` lays one ground unevenly over the other. `over(a, z)` says whether material `a` covers the edge of `z`, up to 15 px far and only where the two squares touch. For a wider border mix the two in the `tone` of a material of your own.

```js
passes: [torn({ edge: '#0a0e20' }), seams({ over: (a, z) => a > 3 && z === 1 }), fittings(), growth()]
```

### `layered` and `buried`

From `../kit/paint/sunk.js`. Solid ground is a third of most pictures; these fill it with something that belongs to the land.

`layered(stone, { seam, bed, thick })` is a material: `stone` as it was, and where the light of its edges ends it lies in wavy layers `thick` (37) px high. `seam` (`'#1b2449'`) is the line between them, `bed` (`'#161e40'`) every third layer.

`buried({ things, often, tones, stuff })` is a pass that lays drawings into the rock, as large as the rock around allows, up to 64 px; never at an edge and never two over each other.

| option   | default                             |                                                                                                                                                      |
| -------- | ----------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| `things` | needed                              | a list of `(b, { x, y, size, turn, tones }) => void`, drawn around `x`, `y`, no farther than `size / 2` away. `turn` is 0 to 1, for a lean or a kind |
| `often`  | `0.7`                               | share of the places that have something in them                                                                                                      |
| `tones`  | `['#1b2449', '#161d3e', '#2a3666']` | what they are drawn with                                                                                                                             |
| `stuff`  | `[1]`                               | the materials they lie in, by number                                                                                                                 |

Keep all of it a little lighter than `deep` and no more, or somebody takes it for a way. An example is [recipe 14](#14-things-in-the-rock).

### A pass of your own

The ground is painted in cells of 256 px, and `b.rnd` begins anew in each: a drawing that reaches over the edge of a cell and asks `b.rnd` for its shape breaks there. Take `s.chance()` of its own square, or `speck` and `drift` of the place in the world (`kit/paint/raster.js`), which are the same from both sides.

`(b, spot, kinds, scene) => void`, run for every square near a cell. It draws once, so nothing in it moves and nothing in it shines.

| of `spot`                         |                                                                                                               |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `x`, `y`                          | middle and top of the square in world px                                                                      |
| `col`, `row`, `flags`, `stuff`    | the square; `flags & kinds.solid`; its material 1 to 6                                                        |
| `matter(dc = 0, dr = 0)`          | the material itself, of this square or a neighbour, with that of its room: `s.matter().soft`                  |
| `chance()`                        | a number from 0 to 1, another for each call, the same whenever it is painted again                            |
| `open(dc, dr)`, `is(dc, dr, bit)` | about a neighbour                                                                                             |
| `floor(u)`, `roof(u)`             | the height of the painted line, `u` px from the left of the square. Never take `y` for that on natural ground |

`kinds`: `solid air ledge climb thorn water veil hidden`. `scene`: `{ old, cover, land, page }`. Set `pass.along` (rows, default 6) and `pass.across` (columns, default 5) to how far a drawing reaches beyond its square, or it is cut off at the edge of a cell. Small numbers paint faster.

`washing` in [the look](#a-complete-look) is such a pass. Three things it has to ask, and yours too: is the material `soft` (else it hangs in gateways), are the squares below really open, and is there air or water behind it.

The brush `b` (`src/art/brush.js`) has `d(color, x, y, w = 1, h = 1)`, `line(color, x0, y0, x1, y1, width)`, `disk(color, x, y, r)`, `pine`, `rock`, `tuft`, `hanging`, `post`, `rnd`, `between`, and `ctx`. The file also exports the inks of the world:

|          |           |         |           |
| -------- | --------- | ------- | --------- |
| `ink`    | `#11172f` | `red`   | `#a45658` |
| `plum`   | `#3a3656` | `rose`  | `#bf7161` |
| `violet` | `#555073` | `peach` | `#ffcc87` |
|          |           | `cream` | `#fff3bb` |

## Where two lands meet

A land has nothing to do for it. Where its squares touch those of another, rock and walls of the one reach up to 44 px into the other along a ragged line, with crumbs of each beyond it, and their backdrops go over into each other in flat banks of haze, 180 px to each side. Only the colours change: a square stays rock or air, floors and edges stay where they are, and what the passes draw (grass, roots, boards) still ends with its own land. So keep large things buried in the rock four squares away from the end of a land, or they are cut off there.

What two lands need beyond that stands in `src/lands/borders.js`, one line for a pair:

| field    | default | what it does                                                                                            |
| -------- | ------- | ------------------------------------------------------------------------------------------------------- |
| `wide`   | 44      | how far rock and walls reach over, 0 for a straight line behind a mast or a gate                        |
| `sky`    | 180     | how far the backdrops do                                                                                |
| `middle` | 0       | where the middle of that lies, in pixels to the right of the line or below it                           |
| `torn`   | 0       | a sheet of paper that ends: one torn line through everything, its light edge so many pixels wide        |
| `hem`    | none    | under rock that ends over open air: `'crowns'` of trees with their trunks, or a bank of `'cloud'`       |
| `tones`  | none    | colours of the hem, the farthest first and the light last, or `[{ tones, shows(w) }]` for several hours |

Look at it from both sides with `node tools/lands/borders.mjs <folder> <land>`. The painting is in `kit/paint/`: `borders.js` (who touches whom, and which of the two a place looks like), `joint.js` (rock and walls of the neighbour), `skies.js`, `hems.js`.

## Things that stand and move

### `decor`

`import { decor } from '../kit/paint/decor.js'`

Something that only stands there: furniture, a machine without a task, a tree. It returns a **kind**, not a thing: write `{ kind: table, w: 56, h: 26 }`. She walks past in front of it.

Its square is where the middle of its foot stands. `w`, `h` are pixels; the drawing has its zero at the upper left. On a rolling floor take something narrower than 48 px, or one end hovers. `hang: true` on the thing puts the foot at the roof, then `dy: h` lets it down to its full length.

| option   | default |                                                                                                                                                         |
| -------- | ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `w`, `h` | needed  | px                                                                                                                                                      |
| `paint`  | needed  | `(b, w, h) => void`, once                                                                                                                               |
| `layer`  | `-2`    | below 0 is behind levers and people                                                                                                                     |
| `light`  | none    | `{ x: 0, y, radius, color, power, hot }` from its foot, `y` negative. Shines and counts for `w.lit`. `color` is a number (`0x67e6cf`), warm if left out |
| `live`   | none    | `(it, b, w, t)`, every frame on top                                                                                                                     |
| `seed`   | `71`    | for `b.rnd`                                                                                                                                             |

```js
const post = decor({
  w: 8,
  h: 40,
  paint({ d }, w, h) {
    d(ink, 0, 0, w, h)
    d('#9f514b', 1, 1, 3, h - 2)
    d(peach, 0, 0, w, 1)
  },
})
// things: { p: { kind: post, w: 8, h: 40 } }, p stands in the lowest open row
```

It is no floor, no wall, no weight, and does not wait for a signal. For a table she can stand on write a kind with a `box` ([recipe 8](#8-floors-that-sound)).

### `toy`

`import { toy } from '../kit/parts/toy.js'`

Something small that answers when she presses E and is what it was before. Nothing is kept and nothing hangs on it: for everything in a room that looks as if it would answer. Whatever matters goes before it when both are in reach.

| option             | default    |                                                                                                                                                                                                                          |
| ------------------ | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `w`, `h`           | needed     | px                                                                                                                                                                                                                       |
| `paint`            | needed     | `(b, x, y, u, it, t)`, every frame, `x`, `y` its foot. `u` goes from 0 to 1 while it answers and is 0 otherwise; with reduced motion it is 0.5 for as long as that lasts. `it.times` counts, for whatever has two states |
| `does(it, w, h)`   | none       | once with E: a sound, a call, dust, `w.glance`                                                                                                                                                                           |
| `word`             | `'Touch'`  | on the button, one of `prompts` in `words.js`                                                                                                                                                                            |
| `lasts`, `busy`    | `1`, `0.6` | seconds, and the part of them in which it cannot be touched again                                                                                                                                                        |
| `lives(it, w, dt)` | none       | every step                                                                                                                                                                                                               |

```js
const drawer = still(20, 16, (b, w, h) => b.d('#9f514b', 0, 0, w, h))
at(12, 35, toy({
  w: 20,
  h: 16,
  word: 'Open',
  does: (it, w) => void w.noise('till', it.x, it.y),
  paint(b, x, y, u) {
    drawer(b.ctx, x, y)
    b.d('#fff3bb', x - 7, y - 9, 14, 3 + Math.round(5 * Math.sin(u * Math.PI)))
  },
})),
```

### `still`

`import { still } from '../kit/paint/decor.js'`

A drawing that is made once and copied afterwards. `still(w, h, paint, seed = 71)` gives `(ctx, x, y) => void` that puts the middle of its foot at `x`, `y`. Take it in a kind of your own whenever more than about ten strokes stay the same. Make it once in the file, never inside `paint`.

```js
const pegs = still(60, 14, ({ d }) => {
  d('#9f514b', 0, 2, 60, 2)
  for (let x = 4; x < 60; x += 12) d(peach, x, 0, 3, 8)
})
// in life(ctx) or in paint of a kind
pegs(ctx, x, y)
```

### `small`

`import { small } from '../kit/parts/views/small.js'`

A small picture of a place **as it is now**: a map on the wall, a model on a table, a window into another land. Gates that have opened, pieces that were moved, another page and she herself are on it. It is painted from the squares, so it shows rock, water, boards, ropes and thorns, but no things.

| option        | default            |                                                                                                                                  |
| ------------- | ------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `at`          | `[0, 0, 40, 20]`   | the part it shows: column, row, columns, rows, in squares from the corner of its land                                            |
| `scale`       | `1`                | pixels a square: `0.5`, `1`, `2` or `4`. A room at 1 is 40 by 20 px, she is a dot of 2 px on it; from 4 on a room can be planned |
| `land`, `map` | its own            | the id of another land; while that is not loaded it shows `map`, written like the map of a room, or only its frame               |
| `page`        | the one that shows | always this page of the land                                                                                                     |
| `frame`       | `'wood'`           | `none wood glass brass`                                                                                                          |
| `mount`       | `'post'`           | `post` stands, `lift` (16) px above the ground; `wall`; `cord` hangs, `cord` (24) px long                                        |
| `marks(w)`    | none               | more dots: `[{ x, y, color }]`, places in the world                                                                              |
| `shows`       | `true`             | `false` leaves her out                                                                                                           |
| `inks`        | dusk colours       | `{ sky, wall, rock, edge, boards, water, thorn, rope, her }`                                                                     |

```js
at(20, 16, small({ at: [0, 0, 80, 40], scale: 1, frame: 'brass', mount: 'wall', dy: -24 })),
```

Its square is the middle of its foot; with `wall` and `cord` that is the lower edge of the frame. It looks again every 20 steps, so a third of a second passes before a change is on it. `at` is the option for the part: to set it down by square use the function `at(col, row, …)` around it, as here.

### `look.life` and `look.front`

Drawn every frame for the whole land: `life(ctx, scene)` on the wall and the rock but behind all things, `front(ctx, scene)` before her. Both draw in world pixels. `scene` has `ox`, `oy`, `W`, `H` (what is in sight), `t`, `land`, `w`, and in `front` also `shade` ([the dark](#the-order-of-a-picture)). Leave out what is not in sight yourself. For one object a thing with `near` is simpler ([recipe 13](#13-cloth-before-her)).

What moves nearer to the eye than the land, with its own shift: leaves, a bough, legs, a beast. They go into `front` of [`withBackdrop`](life.md#withbackdrop). `withBackdrop` keeps your `look.front` and replaces your `look.backdrop`.

Rules for everything before her:

- nearly black or thin, and `shaded` where the room is dark. A lit thing in front looks like a thing she can use
- never over a jump, a lever or something that hurts. A beast covers her for about 2 s
- if it is wider than she is, let it thin while she is behind it

### Light in a picture

A light has two halves, `emit` for the eye and `light` for the rules, see [a light of your own](water-light-sky.md#a-light-of-your-own). `decor({ light })` does both. For the picture:

- One light in a room says where to go. Five say nothing.
- Colours are numbers: warm `0xff9a51`, gold `0xffd986`, cool `0x57e6ea`, moon `0x93beff`. Warm for people, cool for what is strange or wet.
- A warm light with a radius of 70 or more throws small sparks. Take 60 for a lamp that should be calm.
- Draw the glowing thing itself in cream or peach as well. `emit` only lights what is around it.
- What moves by `t` stands still with `w.reduced`: ask for it in every `paint` that swings or blinks.

## What reads and what vanishes

Contrast of a colour against the lightest tone of a wall. 2 and more is read at once. From 1.5 to 2 only with a rim of peach or cream on top. Below 1.5 it is gone, whatever its shape.

| colour                | default wall `#253458` | violet wall `#2d254a` | tiles `#253b58` | distance `airs.dusk.far` | `airs.high.far` |
| --------------------- | ---------------------- | --------------------- | --------------- | ------------------------ | --------------- |
| ink `#11172f`         | 1.4                    | 1.2                   | 1.6             | 1.6                      | **3.0**         |
| dark wood `#6d3945`   | 1.4                    | 1.6                   | 1.3             | 1.2                      | 1.5             |
| steel `#3c4a66`       | 1.4                    | 1.6                   | 1.3             | 1.3                      | 1.5             |
| dark teal `#26505c`   | 1.4                    | 1.6                   | 1.3             | 1.3                      | 1.5             |
| violet `#555073`      | 1.6                    | 1.9                   | 1.5             | 1.5                      | 1.3             |
| rust `#8a4d4c`        | 1.9                    | **2.2**               | 1.8             | 1.7                      | 1.1             |
| wood `#9f514b`        | **2.2**                | **2.5**               | **2.0**         | 2.0                      | 1.1             |
| red `#a45658`         | **2.4**                | **2.8**               | **2.2**         | **2.1**                  | 1.2             |
| light steel `#5b7590` | **2.6**                | **3.0**               | **2.4**         | **2.3**                  | 1.3             |
| copper `#a5643c`      | **2.6**                | **3.0**               | **2.4**         | **2.4**                  | 1.3             |
| light teal `#3f8a8a`  | **3.1**                | **3.5**               | **2.8**         | **2.8**                  | 1.5             |
| rose `#bf7161`        | **3.4**                | **3.9**               | **3.1**         | **3.0**                  | 1.6             |
| peach `#ffcc87`       | **8.3**                | **9.7**               | **7.7**         | **7.5**                  | **4.1**         |
| cream `#fff3bb`       | **11**                 | **13**                | **10**          | **10**                   | **5.4**         |

What the pictures of the bench showed:

- The ink line around a thing does not separate it from a dark wall. It separates its parts from each other. What separates it from the wall is one row of peach along its upper edge.
- Before the pale sky of `airs.high` it is the other way round: warm middle tones vanish and ink shapes stand out.
- Contrast of brightness is not all. Teal jars before blue tiles had 2.8 and were still overlooked. Take the other side of the circle: amber before blue, teal before violet or rose.
- The eye goes first to lamps, then to the rim of the floor, then to whatever glows. A vat with a glowing top is looked at before the lever beside it.
- A hill of one square between two lamps in `dark: 0.85` is barely to be guessed. A step of two or a gap needs its own light.
- A loud wall (the rose page of [recipe 11](#11-a-dyed-wall)) is fine for one room; with it, small things need a cream or brass part.
- Under a roof of four open rows spikes, roots and washing together are a hedge. One of the three is enough.
- In the distance `hollow`, `fog`, `cavern` and `hills` are calm. `shelves`, the windows of a `city`, `clockwork` and `works` draw the eye and swallow small things in front. Use them where the room is empty.
- `sea` alone is black above the horizon: put a `hollow` behind it. `viaduct` shows only its rail unless its `y` lies about 130 px above the floor.
- A view through a window reads as a window only with a frame. Without one it is a hole in the picture.

## What a room needs

- one light rim to follow from door to door, without a break that is not meant
- the thing to reach in sight from where she comes in, or a light that tells of it
- three open rows wherever she walks, five where something hangs
- an empty quarter. Furniture at the walls, the middle for walking and jumping
- decor that cannot be taken for a way: no light line on it at the height of a jump, 32 to 60 px above the floor, if she cannot stand there
- things with a use in warm, light tones, things without in darker ones
- everything held by something: feet on the floor, a bracket, a cord to the roof
- one thing of its own that tells it from the next room: another wall, a lamp, a hole into the air

Look at it with `node tools/lands/shoot.mjs out.png --land <land> --at=x,y`, and again with `--size 390x844` for a phone and with `--hour 23` if there is sky. Turned small, the way must still be visible.

## Places that are something by themselves

They stand in `parts/places/` and draw little or nothing: the land paints what one sees there.

### `seat`

Somewhere to sit. With E she sits on it and stays, any key gets her up. The world grows quiet round her as when she sits on the ground, so whatever waits for that works here too.

| option                       | default          | meaning                                                                                                              |
| ---------------------------- | ---------------- | -------------------------------------------------------------------------------------------------------------------- |
| `high`                       | 10               | pixels from the ground to the seat                                                                                   |
| `face`                       | the way she came | -1 or 1, the way she looks from there                                                                                |
| `on`, `at`                   | none             | the `id` of another thing and where on it, `[dx, dy]` or `(host) => [dx, dy]`: the seat goes along, and she with it  |
| `draw(b, x, y, w, t)`        | nothing          | paints it, `x`, `y` being the ground under its middle; by itself it lies over a bench or a wall the land has painted |
| `during(it, w, seconds, dt)` | none             | in every step she sits there                                                                                         |
| `creaks`                     | `'creak'`        | the sound of sitting down                                                                                            |

```js
at(20, 15, seat({ high: 11, face: -1 }))
```

She does not sit down with something on her head. To make her lie, or to take her along a line, build a ride.

### `reached`

A place that is an answer in itself. Once she has stood there it is found for good, with the ring that every finished thing sends out. It draws nothing, so something else has to say why one goes there.

| option         | default | meaning                                                                |
| -------------- | ------- | ---------------------------------------------------------------------- |
| `id`           | needed  | its name in the save                                                   |
| `sets`         | none    | a signal, kept                                                         |
| `wide`, `tall` | 3, 3    | squares; its own is the middle of the lowest row                       |
| `sits`         | 0       | she has to sit there for so many seconds, on the ground or on a `seat` |

```js
at(30, 6, reached({ id: 'roof', sets: 'was-up-there' }))
```

It wants her feet on the ground, or a seat. A place on the old page needs `era: 'then'`; any other does not count while she looks through the handheld.

### `overheard`

Voices from the other side of a wall, from under a floor, out of a pipe. Whoever stays near hears one line after another. Let a crack, a lit chink or a pipe show where they come from.

| option           | default     | meaning                                                      |
| ---------------- | ----------- | ------------------------------------------------------------ |
| `says`           | needed      | a line or a list, out of the texts of the land               |
| `near`           | `[100, 70]` | pixels to the side, and up or down, in which it is heard     |
| `first`, `every` | 1, 24       | seconds before the first line, and from one line to the next |
| `once`           | false       | the list is said to its end and not again                    |

```js
at(14, 8, overheard({ says: ['He is late again.', 'He always is.'], near: [120, 60] }))
```

It waits while somebody else is speaking.

### `drip`

Water that drips from the roof over its square, onto the ground or whatever solid thing stands under it: a crate, a lift, a stone.

| option              | default         | meaning                                                                       |
| ------------------- | --------------- | ----------------------------------------------------------------------------- |
| `every`, `after`    | 2.6, half of it | seconds from drop to drop, and before the first, so that two do not keep step |
| `puddle`            | true            | a small puddle under it; false over water, a bucket or grass                  |
| `onDrop(it, w, on)` | none            | whenever one arrives; `on` is the thing it fell on, or null                   |
| `tones`             | water           | the colour of the drop, and of the light on it                                |

```js
at(9, 15, drip({ every: 3, when: 'rain-tank' }))
```

With `when` it is dry until the signal is on. For the sound alone there is [air](#air).

## Sound of a land

`sound` in the definition of the land. Without it one of the nineteen lands has the music written for its id; any other gets that of `between`.

```js
sound: { like: 'waterworks', air: 'works', steps: { 1: 'dirt', 2: 'stone', 4: 'mud', 6: 'metal' } },
```

### `sound`

| key                                                          | default                                                                                    |                                                                                                                                                                                                |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `like`                                                       | the id                                                                                     | whose music to start from: `burrows waterworks undercroft mines clockwork canopy marsh harbour edge sleeper overflow unfinished samehill still underside deadair thumbnail seam blank between` |
| `air`                                                        | from `like`                                                                                | a name from [the airs](#air), or one of your own                                                                                                                                               |
| `steps`                                                      | `{ 1: 'dirt', 2: 'stone', 3: 'wood', 4: 'grass', 5: 'stone', 6: 'metal', boards: 'wood' }` | see [steps](#steps)                                                                                                                                                                            |
| `tune`                                                       | from `like`                                                                                | a list of phrases, two bars each: 0 to 7 of the old song, `own(…)`, `null` for a rest                                                                                                          |
| `lead`, `second`                                             | from `like`                                                                                | who plays: players from `sound/players.js`                                                                                                                                                     |
| `floor`                                                      | from `like`                                                                                | `'bass'`, `'drone'`, `'pluck'`, `'waltz'`, `'strings'` or `null`                                                                                                                               |
| `bar`, `rate`                                                | `8`, `1`                                                                                   | eighths in a bar (6 is a waltz), pace                                                                                                                                                          |
| `beat`, `run`, `mix`, `gaps`, `cut`, `limp`, `plain`, `wind` | from `like`                                                                                | described at the top of `sound/places.js`                                                                                                                                                      |

Take `like` and change one or two things. All lands play the same song, so that she knows it again; that is why a land should not bring a whole tune of its own.

### Air

The small sounds that are always there: drips, ticks, somebody snoring far off. `air: 'den'` on the land or on a room; the room wins.

|              |                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| under ground | `warren` lived in, `den` small and warm, `cave` drips and stones, `mine` knocking and carts, `below` very deep                   |
| water        | `cistern`, `pipes`, `reeds` a marsh, `fog`                                                                                       |
| people       | `street`, `parlour`, `works` machines, `carriage` on a train, `station`                                                          |
| outside      | `open`, `treetops`, `rigging` a harbour, `cliff`                                                                                 |
| strange      | `heap`, `drawing` paper, `halt` time stands still, `dead` a set without a programme, `coarse`, `between`, `white` nearly nothing |
| silence      | `hush`: no air and **no music**                                                                                                  |

An unknown name gives `cave`; [`check.mjs`](../tools.md#is-it-in-order) names it.

Take the nearest one and add [`source`](#source)s. If none is near, bring an air of your own instead of a name, written like those in `src/lands/sound/airs.js`:

```js
// Under the roof: a little wind, and now and then something settles. The last word says when.
const loft = {
  breath: [700, 1, 0.03],
  small: [
    ['creak', 9, 0.4],
    ['pigeon', 14, 0.5, 'day'],
    ['behind:clock', 41, 0.5],
  ],
  music: 0.8,
}
```

`breath` is moving air (pitch, narrowness, level), `hum` a held note (key, level), `small` what is heard now and then (voice, seconds between, level, and `'day'`, `'night'` or `'rain'`), `music` how much of the music is left. None of them has to be there.

Where a room has several, write `air: (w, land) => …`, asked every frame, and give back a name or one of a few lists that stay the same: a new list begins its small sounds again.

Birds and crickets keep to their hour by themselves. A room without its own `air` has that of the land, also when it lies outdoors: give it `air: 'open'`.

The last word may also be `'wind'` for an exposed gust. `after: 'behind:steps'` gives the room a visitor heard only after 9–18 seconds of uninterrupted listening. Getting up restarts the wait. Its next visit takes 38–80 seconds. Keep clues on visible things. The air never calls a listener or draws a ring.

### Music by place

`music` on a land or a room: a list, or `(w, land) => list`, asked every frame. The room wins over the land.

| key     | default  |                                                                          |
| ------- | -------- | ------------------------------------------------------------------------ |
| `mix`   | all 1    | `{ lead, second, floor, beat, run }`, each 0 to 1, or one number for all |
| `room`  | `'near'` | heard through: `'hall'`, `'far'`, `'wall'`, `'speaker'`                  |
| `rate`  | `1`      | 0.5 to 1.25                                                              |
| `shift` | `0`      | steps of the scale                                                       |
| `tune`  | none     | phrases as above, or the name of [a tune](strange.md#tunes)              |
| `whole` | `0`      | 1 brings back what `gaps` and `limp` left out                            |
| `swap`  | `0`      | 1 lets the bass have the tune                                            |
| `stays` | `0`      | how much stays while she sits; as a rule nearly all of it goes           |

Levels glide within a second, `rate`, `shift` and `tune` wait for the next bar. So the function only says what should be, never how it gets there. It must not set anything.

```js
music: { room: 'wall', mix: { beat: 0, run: 0 } },
music: (w, land) => ({ mix: { beat: w.on(land, 'drum') ? 1 : 0 } }),
music: { tune: [own({ 0: 0, 4: 2, 8: 4, 12: 2 }, 50, 47), changed(phrases[0], { 4: null })] },
```

Phrases come from `../sound/phrases.js`: `own({ 0: 0, 4: 2, 8: 4 }, 50, 47)` puts steps of the scale on eighths 0 to 15 (`own({ eighth: step }, key, key)`), then says the key under each of the two bars (50 and 47 fit most). `changed(phrases[0], { 4: null, 6: 3 })` takes away or adds single notes. Darkness above 0.55 thins the music by itself, above 0.8 only the first note of each bar is left. `w.bar` runs from 0 to 1 through every bar and `w.barLong` is its length in seconds: take them for whatever should move with the music.

### Steps

`dirt grass stone wood metal mud sand snow ice paper square water`, by material in `sound.steps`. A thing with a `box` is wood, unless its kind or the thing says `steps: 'metal'`. `steps: { 1: 'grass', pages: { coarse: { 1: 'square' } } }` says what the same ground is on another [page](strange.md#pages). Natural ground under the open sky turns to `snow` and, if it was dirt or grass, to `mud` with the weather.

Ground can change with the page. For instance `steps: { 1: 'grass', pages: { coarse: { 1: 'square' } } }` keeps the grass everywhere else.

The game follows her travel, speed, direction, fall, hands and load. To time a contact to a particular movement, ask once in its simulation step, never from paint.

```js
w.noise('grip', h.x, h.y, { material: 'rope' })
w.noise('drop', h.x, h.y, { material: 'wood', weight: 2 })
```

With `material`, the acts are `step start turn stop jump land crawl slide wade swim grip lift drop throw`, plus `sit slip slideDown dive drips handheld catch`. Use `slideDown` for a rope or pole and `catch` for a load settling on her head. Take any floor above, `rope` or `ladder`. Weight 0.5 is light, 1 her own, 2 heavy. A nearby marked contact replaces the inferred one that frame. Keep the original `w.call` or `w.play` and visible answer for a puzzle.

### Listening levels

The road and lands share the same output. Leave a walking scene around −26 to −21 dBFS RMS and a close effect around −18 to −9 dBFS peak. The browser gives quiet samples about 14 dB of gain and rounds peaks below −2 dBFS. The desktop uses lower gain, short overlapping notes for held sounds, a lowpass for noise and two repeats for a cave. Check with `listen.mjs` and the browser test in `tests/lands/kit/mix.test.mjs`. Do not raise a quiet room just to meet a number.

Let a high pitched strike decay early. The voiced part over 640 Hz lasts at most 180 ms before distance effects. A bare high call can carry a lower octave. Keep the given pitch and spacing of puzzle notes. Test the whole run, especially where the highest note repeats.

## Voices

Nearly 300 names, all in `src/lands/sound/voices/`. A name that contains a known word takes that voice. **Any other gives two soft notes**, and `check.mjs` names it. Listen to yours once with [`listen.mjs`](#listenmjs).

|                |                                                                                                                                                                                                                                                                                                                               |
| -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| stuff          | `thud crack rustle pop wood hollow stone slab rubble iron clank brass chain coin glass cloth flap paper rope twang snap scrape spring creak clack settle knock muffled loosen shut heave porcelain spoon cards chalk pencil scissors bough hull halyard wires thread needle glass-slide slide-seat cloak envelope thud-above` |
| hands          | `headphones pads umbrella fold-up operate lift drop throw stack light camp gear found secret square mend read leaf ride locked plug unplug`                                                                                                                                                                                   |
| machines       | `door gate lever switch button crank cord plate gears ratchet tick tock steam pump motor wheels brake horn train far-train engine spark fuse slide open close joint kettle puff typewriter stamp punch sewing flaps`                                                                                                          |
| water, weather | `splash water drip plip pour bubble swim lapping rain fire flare fizzle wind gust whoosh thunder ice ice-creak freeze thaw level canopy turn-over sand hours`                                                                                                                                                                 |
| animals        | `mouse mole bird crow owl gull heron wings frog cricket bee bat moth cat fox goat fish crab roar growl giant scuttle dig chew lick slither puffin goose duck dog starling swallow pigeon lark cuckoo whale hooves turtle otter newt purr snail heron-step`                                                                    |
| people         | `talk voice snore hum giggle sigh hiccup steps footfall whistle jump land great-breath hush inhale applause clap sneeze cough kiss sip`                                                                                                                                                                                       |
| with a pitch   | `bell chime crystal pluck organ clock phone gong great-bell triangle handbell glass-note doubt music-box fiddle right wrong opened fade drum`                                                                                                                                                                                 |
| her tools      | `key-ratchet key-spring key-click key-tick key-tock key-knock fork-hum glass-tap stone-tap wire-tap glass-chime glass-scrape lens-click lens-tap lens-ratchet beam-chime ink-pour ink-bubble ink-drip ink-thud line-twang` and others                                                                                         |
| the page       | `static glitch tear hop roll copy radio-far tuning great-lift great-slide great-home gold-creak gold-drop`                                                                                                                                                                                                                    |

`'tune:tide'` plays a tune. `'behind:knock'` is the same voice from far away: it carries 1100 px and no wall muffles it, so take it for the distance, never for something she should find.

Which of the five ways to make a sound:

|           | she hears                  | creatures, `hear`, `sings` | ring while she is quiet | note shown |
| --------- | -------------------------- | -------------------------- | ----------------------- | ---------- |
| `w.noise` | yes                        | no                         | no                      | no         |
| `w.call`  | yes                        | yes                        | yes                     | no         |
| `w.play`  | yes                        | yes                        | no                      | yes        |
| `w.hold`  | as long as it is asked for | no                         | no                      | no         |
| `source`  | again and again            | no                         | only with `hidden`      | no         |

Rock between her and the place dulls all of them. What `use` returns has a sound too. The matching voice takes precedence. `operate` and `play` also keep quiet when something close has answered.

### `w.noise`

`w.noise(name, x, y, options)`: a sound for her ears only.

| option          | default |                                                 |
| --------------- | ------- | ----------------------------------------------- |
| `range`         | `460`   | px until it is gone                             |
| `volume`        | `1`     |                                                 |
| `note`          | `0`     | steps of the scale, for voices with a pitch     |
| `pitch`, `size` | `1`     | 2 is an octave higher; a larger `size` is lower |
| `soft`          | `false` | half as loud                                    |
| `duration`      | its own | seconds                                         |

```js
w.noise('steam', it.x, it.y - 40, { volume: 0.5 })
```

Of all that begin in one frame only the five loudest are heard. Do not call it in every step: that is what `w.hold` is for.

### `w.call`

`w.call(name, x, y, by = null, range = 260, options)`: called out into the room. Every `hear(it, w, { name, x, y, by })` within `range` gets it, animals start or come, and she sees a ring while she is quiet. `by` is who calls, so that he does not answer himself. Options: `note`; `sound`, the voice if it is not the name; `after`, the call this one answers, so that two that repeat each other do not go on for ever.

```js
const flapping = {
  prompt: () => 'Shake',
  use(it, w) {
    // Whoever has `hear` within 300 px gets it. She hears it too, and while she is quiet a ring shows.
    it.call = w.call('flap', it.x, it.y - 20, it, 300)
    return 'operate'
  },
  paint: (it, { d }) => d('#c98446', it.x - 9, it.y - 24, 18, 24),
}
```

`tune:` before a name makes it a tune that doors can wait for. More about hearing: [life](life.md), [`sings`](strange.md#sings), [`listener`](strange.md#listener).

### `w.play`

`w.play(it, note, options)`: a note that belongs to a riddle. It is a `w.call` with a pitch, and a note appears on five lines above the thing, so the riddle can be solved without sound. Notes 0 to 4 are one octave, 5 the first of the next.

| option                | default          |                                                                                   |
| --------------------- | ---------------- | --------------------------------------------------------------------------------- |
| `name`                | `'bell'`         | what is called out; the `to` of [`sings`](strange.md#sings)                       |
| `sound`               | the name         | the voice                                                                         |
| `up`, `over`, `aside` | `it.h`, `0`, `0` | where the note is drawn. `over: 34` if the thing has a prompt, or the E covers it |
| `range`               | `260`            |                                                                                   |
| `color`               | cream            |                                                                                   |

```js
w.play(it, note, { name: 'jar', sound: 'glass-note', over: 34 })
```

### `w.hold`

`w.hold(name, options)`: a tone that goes on as long as `step` asks for it, and fades within a tenth of a second when it does not. No stop is needed.

Names: `drone chord wire thread glass hum organ motor wind water sand rolling radio strain`. An unknown one is a `drone`, and `check.mjs` names it.

| option            |                                                          |
| ----------------- | -------------------------------------------------------- |
| `id`              | needed if there are several: one tone each. Take `it.id` |
| `pitch`           | steps, 0 is the middle. Glides                           |
| `gain`            | 0 to 1                                                   |
| `x`, `y`, `range` | where it is. Without them it is everywhere               |
| `at`              | for `chord`: 0 to 8, which chord                         |

```js
if (it.speed)
  w.hold('motor', { id: it.id, pitch: 7 * it.speed, gain: it.speed, x: it.x, y: it.y, range: 700 })
```

The six loudest are heard. The bass of the music lies as low as `motor` and `drone`; in a room where the machine matters take `music: { mix: { floor: 0.3 } }`. A thing asleep, more than 900 px beside or 620 px above or below her, does not step and is silent.

### `source`

`import { source } from '../sound/source.js'`

A place that sounds by itself, with nothing to see. It stands on the floor of its square; `dy` puts it into the pipe or the wall that drips, with `free: true` it stays exactly there.

| option                    | default         |                                                                   |
| ------------------------- | --------------- | ----------------------------------------------------------------- |
| `sound`                   | needed          | a voice                                                           |
| `every`                   | `2.5`           | seconds                                                           |
| `range`, `volume`, `note` | `420`, `1`, `0` |                                                                   |
| `hidden`                  | `false`         | only heard once she sits still, then with a ring that shows where |
| `when`                    | always          | signals                                                           |

```js
s: source({ sound: 'snore', every: 4, hidden: true, dy: 34, free: true }),
```

The [handheld](strange.md#handheld) can record it. Creatures do not hear it, for that let a kind of your own `w.call`. Behind rock a `hidden` one needs `range: 900`, or the wall swallows it.

### `listen.mjs`

Writes down what is heard, as a picture: time to the right, pitch upwards, brighter is louder, fifteen seconds to a row, the loudness below. It prints the names of what sounded, `peak` and `level`.

```
node tools/lands/listen.mjs out.png --voices glass-note,knock,steam
node tools/lands/listen.mjs out.png --land mines --at=16140,6996 --keys "use:20 :600 down:700" --wav out.wav
node tools/lands/listen.mjs out.png --bench guide-look-and-sound --at=18000,7316 --keys ":1800"
```

Also `--like`, `--hour`, `--gear`, `--found`, `--tail`. A bench must have its file name as its id, or name the land with `--land` too. The music begins after about three seconds, so listen for 1800 steps or more. A single voice has a `peak` of 0.015 to 0.06; a name with no line in the picture is out of `range`.

## Recipes

Each is a whole room, played in `tests/lands/guide-look-and-sound.test.mjs`. The maps show the lower part: fill up to 20 rows with rows of `#` on top. The colours are those of [the look](#a-complete-look). All of them need some of these:

```js
import { ink, peach, cream } from '../../art/brush.js'
import { decor } from '../kit/paint/decor.js'
import * as far from '../kit/behind/index.js'
import { lamp } from '../kit/parts/lamps/lamp.js'
import { lever } from '../kit/parts/switches/lever.js'
import { gate } from '../kit/parts/gates/gate.js'
import { sings } from '../kit/parts/tapes/sings.js'
import { source } from '../sound/source.js'
```

### 1. A room one can read

A mound, a ladder, long boards. Two materials would already be one too many here: the light rim leads over the hill to the ladder, the ladder to the boards.

```js
// A way along the floor, a way up, and one thing to reach.
const readable = `
########################################
########......############..........####
####................####.............###
###................................#####
##..........................------$-####
##................................$..###
##........-------.................$...##
##................................$...##
##......................###.......$...##
##.....................#####......$...##
##.......####.........#######.....$...##
########################################
########################################
########################################
`
```

### 2. A workroom

Built walls, another `back`, furniture along the walls, two lamps that hang above the ways in. `l` stands in the first open row under the roof, for these lamps hang. The vat shines green and is not hot.

```js
const table = decor({
  w: 56,
  h: 26,
  layer: -2,
  paint({ d }, w, h) {
    d(ink, 0, 4, w, 7)
    d('#9f514b', 1, 5, w - 2, 5)
    d(peach, 1, 5, w - 2, 1)
    for (const x of [5, w - 10]) {
      d(ink, x, 11, 6, h - 11)
      d('#6d3945', x + 1, 11, 3, h - 11)
    }
    // Two folded cloths on it, the light one in front of the dark wall.
    d(ink, 13, 0, 18, 4)
    d('#c98446', 14, 1, 16, 3)
    d(cream, 14, 1, 16, 1)
  },
})
const vat = decor({
  w: 48,
  h: 34,
  paint({ d }, w, h) {
    d(ink, 0, 2, w, h - 2)
    d('#54344a', 1, 3, w - 2, h - 4)
    d('#8a4d4c', 1, 3, 14, h - 4)
    d(peach, 0, 2, w, 1)
    for (const y of [10, 25]) d(ink, 0, y, w, 2)
    d('#97f5e7', 4, 0, w - 8, 3)
  },
  // Only what is warm (`hot`) lights a wick; `color` is a number, as for `emit`.
  light: { y: -36, radius: 58, color: 0x67e6cf, power: 0.8 },
  live(it, b, w, t) {
    const n = w.reduced ? 1 : Math.floor(t * 2 + it.homeX) % 3
    b.d('#e9fffb', it.x - 12 + n * 10, it.y - 35, 3, 1)
  },
})
const workroom = {
  back: 'tiles',
  map: `
========================================
========================================
=..............l.................l.....=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
........................................
........................................
......t................v.....v..........
========================================
========================================
========================================
`,
  things: {
    t: { kind: table, w: 56, h: 26 },
    v: { kind: vat, w: 48, h: 34 },
    l: { ...lamp({ look: 'bulb', cord: 34 }) },
  },
}
```

### 3. A window

Squares of `:` in a built wall, a frame over their edge. The layers behind it come from `country` in recipe 5.

```js
// The frame covers the hard edge between `.` and `:`. It is as large as the hole and 6 px more on each side.
const frame = (cols, rows) => {
  const [wide, tall] = [cols * 16 + 12, rows * 16 + 12]
  return {
    w: wide,
    h: tall,
    kind: decor({
      w: wide,
      h: tall,
      layer: -3,
      paint({ d }, w, h) {
        const bar = (x, y, u, v) => {
          d(ink, x, y, u, v)
          d('#8a4d4c', x + 1, y + 1, u - 2, v - 2)
          d(peach, x + 1, y + 1, u - 2, 1)
        }
        for (const x of [0, w / 2 - 3, w - 7]) bar(x, 0, 7, h)
        bar(0, 0, w, 7)
        bar(0, h - 8, w, 8)
      },
    }),
  }
}
const window = {
  back: 'tiles',
  map: `
========================================
========================================
=......................................=
=......................................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=............::::::::::................=
=......................................=
........................................
........................................
.................w......................
========================================
========================================
========================================
`,
  // The hole is five squares high; its lower edge lies three squares above the foot of the letter's square.
  things: { w: { ...frame(10, 5), dx: 8, dy: -58 } },
}
```

For another hole: the letter stands in the lowest open row below the middle of the hole; `dx: 8` if the hole is an even number of squares wide; `dy` is minus 16 for each row between the letter and the hole, less 6 for the frame, and a little for the line of the floor. Take a picture.

### 4. A cellar

Dark, with two circles of light that touch the ways in. The fire is `hot`: it keeps moths and lights wicks.

```js
const furnace = decor({
  w: 40,
  h: 44,
  paint({ d }, w, h) {
    d(ink, 0, 4, w, h - 4)
    d('#54344a', 1, 5, w - 2, h - 6)
    d(peach, 1, 5, w - 2, 1)
    d(ink, 10, 18, 20, 18)
    d('#c5553f', 11, 19, 18, 16)
    d('#ff994c', 13, 25, 14, 10)
    d(cream, 16, 30, 8, 5)
  },
  light: { y: -16, radius: 84, hot: true },
})
const cellar = {
  dark: 0.85,
  map: `
########################################
########################################
###......#####............######......##
##........................######...l...#
##.....................................#
##.....................................#
........................................
...........................####.........
.....f........###.........######........
########################################
########################################
########################################
`,
  things: { f: { kind: furnace, w: 40, h: 44 }, l: lamp({ look: 'lantern', cord: 16 }) },
}
```

### 5. A gallery

A long room open to the distance, boards before it, a bough and leaves nearer than she is. Boards in the air are `_`; `-` would put wall behind them.

```js
const gallery = `
########################################
####::::::::::::::::::::::::::::::######
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
#:::::::::::::::::::::::::::::::::::::##
::::::::::::::::::::::::::::::::::::::##
::::::::::::::______________::::::::::##
:::::::::::::::::::::::::::::::::::::::#
::::::::::::::::::::::::::::::::::::::::
########################################
########################################
########################################
`
/** What lies behind the window and the gallery, and who passes before the gallery. */
const country = ({ window, gallery }) => ({
  layers: [
    ...[window, gallery].flatMap(({ name, floor }) => [
      // The far ones are lifted, or their ground hides behind the nearer ones.
      {
        name: name + ' air',
        rooms: name,
        depth: 0.88,
        y: floor - 60,
        art: far.hollow({ air: far.airs.dusk.far }),
      },
      {
        name: name + ' hills',
        rooms: name,
        depth: 0.72,
        y: floor - 80,
        art: far.hills({ air: far.airs.dusk.far, high: 34 }),
      },
    ]),
    {
      name: 'arches',
      rooms: gallery.name,
      depth: 0.5,
      y: gallery.floor - 24,
      art: far.ruins({ air: far.airs.dusk.mid }),
    },
  ],
  front: [
    far.bough({ x: gallery.left + 96, y: gallery.floor - 236 }),
    far.leaves({ rooms: gallery.name, comes: { after: 2, rest: 20 } }),
  ],
})
```

```js
export default far.withBackdrop(
  land,
  country({ window: { name, floor }, gallery: { name, left, floor } }),
)
```

`name` is the `name` of the room, `left` and `floor` world pixels.

### 6. An engine

It speeds up when the lever is pulled, its tone rises with it, it puffs once a turn, and runs down again.

```js
const engine = {
  start(it) {
    it.speed = it.turn = 0
  },
  step(it, w, dt) {
    const goal = w.meets(it) ? 1 : 0
    it.speed += Math.max(-dt / 2, Math.min(dt / 2, goal - it.speed))
    if (!it.speed) return
    // Asked for in every step; it falls silent by itself when nobody asks any more.
    w.hold('motor', {
      id: it.id,
      pitch: 7 * it.speed,
      gain: it.speed,
      x: it.x,
      y: it.y - 20,
      range: 700,
    })
    it.turn += it.speed * dt
    if (it.turn < 1) return
    it.turn -= 1
    w.noise('steam', it.x, it.y - 40, { volume: 0.5 })
    w.puff({ x: it.x + 16, y: it.y - 46, count: 3, colors: ['#8d86a8'], gravity: -30, life: 0.8 })
  },
  paint(it, { d, disk }, w) {
    const [x, y] = [it.x, it.y]
    d(ink, x - 26, y - 14, 52, 14)
    d('#54344a', x - 25, y - 13, 50, 12)
    d(peach, x - 25, y - 13, 50, 1)
    d(ink, x + 13, y - 44, 8, 31)
    d('#8a4d4c', x + 14, y - 43, 3, 30)
    disk(ink, x - 5, y - 25, 16)
    disk('#6d4148', x - 5, y - 25, 14)
    disk('#2a1c33', x - 5, y - 25, 9)
    const a = w.reduced ? 0.6 : it.turn * 2 * Math.PI
    disk(peach, x - 5 + 11 * Math.cos(a), y - 25 + 11 * Math.sin(a), 2)
  },
}
const engines = {
  map: `
########################################
####...................#################
##.........................#############
##...................................###
##....................................##
##....................................##
##....................................##
........................................
........................................
.......l..................e.............
++++++++++++++++++++++++++++++++++++++++
########################################
########################################
`,
  things: {
    l: lever({ sets: 'steam' }),
    e: { kind: engine, when: 'steam', w: 52, h: 46 },
  },
}
```

It keeps nothing: `steam` is off after loading, unless the lever has `keep`.

### 7. A den

The music comes through the wall, the air is close, and under the floor somebody snores for whoever sits still. `table` is from recipe 2.

```js
const den = {
  dark: 0.35,
  // `air` is a name from sound/airs.js. The music of the land comes through the wall and has no beat here.
  air: 'den',
  music: { room: 'wall', mix: { beat: 0, run: 0 } },
  map: `
########################################
########################################
########################################
##########......l..........#############
########.....................###########
########.....................###########
########....................############
........................................
........................................
.................t.....s................
########################################
########################################
########################################
`,
  things: {
    l: lamp({ look: 'paper', cord: 20 }),
    t: { kind: table, w: 56, h: 26 },
    // Under the floor somebody snores. Only who sits still hears it, and sees where.
    s: source({ sound: 'snore', every: 4, hidden: true, dy: 34, free: true }),
  },
}
```

### 8. Floors that sound

Earth, planks, metal, moss, and a bridge of metal that is a thing.

```js
const bridge = {
  // Whatever has a `box` is wood under her feet unless it says something else.
  steps: 'metal',
  box: (it) => ({ left: it.x - it.w / 2, right: it.x + it.w / 2, top: it.y - it.h, bottom: it.y }),
  paint(it, { d }) {
    d(ink, it.x - it.w / 2, it.y - it.h, it.w, it.h)
    d('#5b7590', it.x - it.w / 2, it.y - it.h, it.w, 3)
    d('#a9d3d8', it.x - it.w / 2, it.y - it.h, it.w, 1)
    for (let u = 4; u < it.w; u += 8) d('#2c3654', it.x - it.w / 2 + u, it.y - it.h + 4, 3, it.h - 5)
  },
}
const floors = {
  map: `
########################################
########################################
####................................####
##....................................##
##....................................##
##....................................##
##....................................##
........................................
........................................
........................................
..........................b.............
########%%%%%%%%++++++++...&&&&&&&&&&&&&
########################...&&&&&&&&&&&&&
########################################
`,
  // The bridge spans three squares and lies with its top level with the floor.
  things: { b: { kind: bridge, w: 48, h: 9, dy: 9, free: true } },
}
```

### 9. Three jars

Three notes in the right order, low, middle, high, open the gate. The larger the jar, the lower it sounds: that is the hint. The notes are shown as well.

```js
const jar = (note) => ({
  kind: {
    prompt: () => 'Tap',
    use(it, w) {
      it.at = w.time
      // It is heard, called out for whoever listens, and shown at its height, all at once.
      w.play(it, note, { name: 'jar', sound: 'glass-note', over: 34 })
      return 'operate'
    },
    paint(it, { d }, w) {
      const lit = w.time - (it.at ?? -9) < 0.5
      const tall = 26 - note * 4
      d(ink, it.x - 8, it.y - tall, 16, tall)
      // Amber before blue tiles. In the green of the tiles nobody would find them.
      d('#a5643c', it.x - 7, it.y - tall + 1, 14, tall - 2)
      d(lit ? cream : '#ffb978', it.x - 6, it.y - tall + 5, 4, tall - 8)
      d(peach, it.x - 7, it.y - tall, 14, 1)
    },
  },
  w: 16,
  h: 26 - note * 4,
})
const jars = {
  back: 'tiles',
  map: `
========================================
========================================
=...............................========
=...............................========
=...............................========
=...............................========
=...............................========
=.......................................
........................................
........a.....b..s..c............g......
========================================
========================================
========================================
`,
  things: {
    a: jar(4),
    b: jar(0),
    c: jar(2),
    // Unseen: it listens for `jar` and sets the name of the song it heard.
    s: sings({ id: 'jars', order: [], to: 'jar', songs: { open: [0, 2, 4] }, keep: true }),
    g: gate({ when: 'open', tall: 3 }),
  },
}
```

With `keep: true` the gate stays open in the save, and `sings` then needs an `id`. More in [`sings`](strange.md#sings).

### 10. A knock behind the wall

She sits, hears it, sees the ring inside the rock and walks in through the two columns of `?`.

```js
const knocking = {
  map: `
########################################
########################################
####.....................###############
##.........................#############
##..........................############
##..........................??,,,,######
##..........................??,,,,,#####
............................??,,,,,,####
............................??,,,,,,####
............................??,,k,,,####
########################################
########################################
########################################
`,
  // The sound comes through rock only to somebody who listens: 900 pixels are for that.
  things: { k: source({ sound: 'knock', every: 2.2, hidden: true, range: 900 }) },
}
```

The `,` have to touch the `?`. From outside nothing of it is painted, neither rim nor floor. A lamp in it shines only once she has been there.

### 11. A dyed wall

A lever turns only the look of one room. The page has an empty map and its colours stand in `look.pages`.

```js
const dyed = {
  map: `
########################################
######...............###################
####....................################
###.........................############
##...................................###
##....................................##
##....................................##
........................................
........................................
.................l......................
########################################
########################################
########################################
`,
  // A page needs a map, and a blank one changes nothing: here only the look is another.
  pages: { dyed: [{ at: [0, 0], map: ' ' }] },
  things: { l: lever({ sets: 'dye', style: 'brass' }) },
}
/** Which page shows where: goes into the definition of the land, with `fresh: { dyed: 0 }`. */
const pageOf = ({ left, right, top, bottom }) => ({
  fresh: { dyed: 0 },
  page: (x, y, w, { kept }) =>
    kept.dyed && x >= left && x < right && y >= top && y < bottom ? 'dyed' : 'now',
  step(land, w) {
    const wanted = Number(w.on(land, 'dye'))
    if (land.kept.dyed !== wanted) w.change(land, { dyed: wanted })
  },
})
```

`pageOf(…)` is spread into the land. If the squares should differ as well, see [pages](strange.md#pages).

### 12. The band comes back

Two levers bring the second voice and the drums. A pendulum keeps the time of the music.

```js
const pendulum = {
  layer: -2,
  paint(it, { d, disk, line }, w) {
    // `w.bar` runs from 0 to 1 through every bar of the music, so this never has a pace of its own.
    const u = w.reduced ? 0 : Math.round(16 * Math.sin(w.bar * 2 * Math.PI))
    const top = it.y - it.h
    d(ink, it.x - 14, top, 28, 6)
    d('#8a4d4c', it.x - 13, top + 1, 26, 4)
    d(peach, it.x - 13, top + 1, 26, 1)
    line(ink, it.x - 1, top + 6, it.x + u - 1, it.y - 14, 3)
    line('#c98446', it.x, top + 6, it.x + u, it.y - 14, 1)
    disk(ink, it.x + u, it.y - 9, 9)
    disk('#a5643c', it.x + u, it.y - 9, 8)
    disk(peach, it.x + u - 2, it.y - 11, 3)
  },
}
const band = {
  // A function is asked once a frame. Levels glide by themselves, so 0 and 1 are enough.
  music: (w, land) => ({
    mix: { second: w.on(land, 'strings') ? 1 : 0, beat: w.on(land, 'drum') ? 1 : 0 },
  }),
  map: `
########################################
########################################
####................................####
##................p...................##
##....................................##
##....................................##
##....................................##
##....................................##
........................................
........................................
.........a.................b............
########################################
########################################
########################################
`,
  things: {
    a: lever({ sets: 'strings', style: 'wood' }),
    b: lever({ sets: 'drum', style: 'wood' }),
    // Bolted to the roof: `hang` puts its foot there, `dy` lets it down to its full length.
    p: { kind: pendulum, w: 40, h: 84, hang: true, dy: 84 },
  },
}
```

For parts that should stay, add `keep: true` to the levers.

### 13. Cloth before her

It hangs nearer than she is and thins while she stands behind it.

```js
const curtain = {
  // Its room may be dark, and then so is the cloth.
  shaded: true,
  start(it) {
    it.solid = 1
  },
  step(it, w, dt) {
    // Whoever stands behind it is seen through it.
    const behind = Math.abs(w.hero.x - it.x) < it.w / 2 + 10 && w.hero.y > it.y - 60
    const goal = behind ? 0.35 : 1
    it.solid += Math.max(-dt * 3, Math.min(dt * 3, goal - it.solid))
  },
  near(it, b) {
    const { d } = b
    const [left, top] = [it.x - it.w / 2, it.y - it.h]
    d(ink, left - 6, top - 2, it.w + 12, 5)
    d('#8a4d4c', left - 5, top - 1, it.w + 10, 2)
    for (const x of [left - 6, left + it.w + 2]) d(ink, x, top, 4, it.h)
    const before = b.ctx.globalAlpha
    b.ctx.globalAlpha = before * it.solid
    d('#26505c', left, top + 3, it.w, it.h - 16)
    for (let u = 3; u < it.w; u += 11) d('#1b3a4c', left + u, top + 3, 3, it.h - 16)
    d('#3f8a8a', left, top + 3, it.w, 2)
    b.ctx.globalAlpha = before
  },
}
const drying = {
  // The air of its own that stands under Air above.
  air: loft,
  map: `
########################################
########################################
####...............................#####
##....................................##
##....................................##
##....................................##
........................................
........................................
.............c...........c..............
########################################
########################################
########################################
`,
  things: { c: { kind: curtain, w: 60, h: 62 } },
}
```

It is thinned with `globalAlpha`, and set back to what it was, not to 1.

### 14. Things in the rock

A way through deep ground that has swallowed a workshop. The room has a material of its own for `&`, in layers, and `heap` stands in the `passes` of the look.

```js
// Each draws itself around `x`, `y`, no farther than half of `size` away. `tones` are body, shade, light.
const hoop = (b, { x, y, size, tones: [body, shade, light] }) => {
  b.disk(body, x, y, size / 2)
  b.disk(shade, x, y, size / 2 - 3)
  b.d(light, x - 4, y - Math.round(size / 2) + 1, 8, 1)
  for (const [w, h] of [
    [size - 6, 2],
    [2, size - 6],
  ])
    b.d(body, x - w / 2, y - h / 2, w, h)
}
const crate = (b, { x, y, size, turn, tones: [body, shade, light] }) => {
  const [w, h] = [Math.round(size * 0.8), Math.round(size * (0.4 + 0.3 * turn))]
  b.d(body, x - w / 2, y - h / 2, w, h)
  for (let v = 5; v < h; v += 6) b.d(shade, x - w / 2, y - h / 2 + v, w, 1)
  b.d(light, x - w / 2, y - h / 2, w, 1)
}
const jug = (b, { x, y, size, turn, tones: [body, shade, light] }) => {
  const [w, h] = [Math.round(size * 0.6), Math.round(size * 0.9)]
  const leans = turn < 0.5 ? -1 : 1
  for (let v = 0; v < h; v++) {
    const u = x - w / 2 + Math.round((leans * (v - h / 2)) / 4)
    b.d(v % 9 === 4 ? shade : body, u, y - h / 2 + v, w, 1)
    b.d(light, u, y - h / 2 + v, 1, 1)
  }
}
export const heap = buried({
  things: [hoop, crate, jug],
  often: 0.8,
  stuff: [4],
  tones: ['#241f40', '#1c1833', '#332b52'],
})

const below = {
  materials: { 4: layered(earth({ deep: '#17142b' }), { seam: '#241f40', bed: '#1c1833' }) },
  map: `
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&.....l........&&&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&..................&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&&
`,
  things: { l: lamp() },
}
```

The drawings are large and simple on purpose: at two tones above the dark nobody sees more than an outline.

## What surprises

- Boards, ropes, ladders and thorns are invisible without `fittings`.
- `hang: true` searches the roof only 12 px around its square. The letter belongs in the first open row under it. Lamps that hang do so by themselves.
- `decor` is a kind, `lamp`, `lever`, `source` are things. Both are written differently in `things`.
- A `color` for paint is a string, for light a number.
- Squares no room mentions are rock, but not painted. In a land with a backdrop the distance shows there. Fill the map with `#` as far as one can see, about 180 px above and below the way.
- `withBackdrop` paints its own stars. Without any backdrop `:` shows the sky of the world.
- A page of the look without a page in a room does nothing: `pages: { dyed: [{ at: [0, 0], map: ' ' }] }` is the least.
- Unknown voices, airs and tones of `w.hold` are replaced without a word while she plays; `check.mjs` finds them. Unknown rooms and layers of the distance throw.
- `air: 'hush'` takes the music away too.
