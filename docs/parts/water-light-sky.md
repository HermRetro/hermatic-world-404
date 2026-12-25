# Water, fire, light, hour and weather

What a room is written like stands in [lands.md](../lands.md). Everything here is set down with `at(col, row, …)` or by a letter of the map; a vessel and a mirror stand straight in the land's `things`, because they name their squares themselves.

- [Which water](#which-water): [`~`](#still-water), [`vessel`](#vessel), [two sides](#water-with-two-sides), [a ball](#a-ball-of-water), [a current](#a-current), [ice](#ice), [`basin`](#basin), [`pour`](#pour), [`mirror`](#mirror), [calls](#asking-about-water)
- [Fire](#fire): [`stick`](#stick), [`campfire`](#campfire), [`brazier`](#brazier), [`wick`](#wick), [`burnable`](#burnable), [your own](#something-of-your-own-that-burns)
- [Light](#light): [`dark`](#dark), [`lamp`](#lamp), [`glow`](#glow), [`window`](#window), [`lantern`](#lantern), [your own](#a-light-of-your-own)
- [Hour and weather](#hour-and-weather): [asking](#whour-and-wweather), [`sky`](#sky), [`w.sky`](#wsky), [`beat`](#beat), [waiting](#waiting-by-a-fire-or-a-bed), [what the hour changes](#what-the-hour-changes)
- [Reduced motion](#reduced-motion)
- [Recipes](#recipes)

Imports are written as from `src/lands/<land>/`. Every room shown here stands in `tests/lands/benches/guide-water-light-sky.js` under the name in its first line and is played by `tests/lands/guide-water-light-sky.test.mjs`.

Three things hold for all parts of this chapter:

- **A signal is not in the save** unless something keeps it. After loading, a lever without `keep` is back, and the water with it. Give the lever or the brazier `keep: true`, or let `level` or `when` read `land.kept`.
- **`when` is only read where the table of a part names it.** A brazier, a burnable, a wick, a vessel and a mirror ignore it without a word.
- **Anything with `keep` needs an `id`.** Without one it is saved under its square and forgets itself as soon as somebody moves it.

## Which water

| you want                                                                                                | take                                                              |
| ------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| water that never changes                                                                                | `~` in the map                                                    |
| one pit that fills and empties with a signal                                                            | [`basin`](#basin)                                                 |
| water in several rooms with one surface, a level somebody calculates, a current, ice, two sides, a ball | [`vessel`](#vessel)                                               |
| a jet to be seen, felt and heard                                                                        | [`pour`](#pour). It fills nothing: give the basin the same signal |
| a surface that shows what stands above it                                                               | [`mirror`](#mirror), on water that is there already               |

What she does in all of them: she floats with her head out, swims 124 px/s, dives with Down (112 px/s), rises with Up or Jump. She never drowns. She jumps out onto a ledge up to 2 squares above the surface. In water up to 16 px deep she wades at 70 percent of her pace: one square of water is for wading, from two squares on she swims. **Water never stops her, it only lifts her.** A way that must be shut needs a gate as well.

The surface always lies 3 px below the upper edge of the square it is level with.

### Still water

`~` in a map. No import. It stands for good, is as deep as it is drawn, and has the colours of the land: `look.water: { skin, glint, shallow, deep }`. A letter between `~` takes the water from its neighbours.

It has no sides: next to an open square it ends like a cut. Draw a rim at least as high as the surface. A body that is [turned over](#water-with-two-sides) stays turned in it; only a vessel sets it upright.

### `vessel`

`import { vessel } from '../kit/parts/water/vessel.js'`

One water in one or more rooms, whose level the land decides. She, crates, barrels and boats go up and down with it.

It has no square of its own. `parts` are rectangles `[first column, first row, last column, last row]` in squares **of the whole land**, both ends included, in one surface. They may cover rock, the water finds the open squares. Those must be open in the map (`.`), not `~`.

| option                   | default             |                                                                                                                            |
| ------------------------ | ------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| `id`                     |                     | needed if a mirror or a rule asks for it                                                                                   |
| `parts`                  |                     | the rectangles                                                                                                             |
| `level`                  | full                | the row the surface is level with, or `(w, land) => row`. A larger row is lower. Rooms whose floor lies above it are empty |
| `period`                 | `2.4`               | seconds from one level to the next, however far; 0 follows at once                                                         |
| `speed`                  | none                | px/s instead of `period`, so that a long way takes longer                                                                  |
| `tone`                   | the land's          | `'moss'`, `'rust'`, `'moon'`, `'tea'` or `{ skin, glint, shallow, deep }`                                                  |
| `wave`                   | `1`                 | 0 is a sheet of glass                                                                                                      |
| `marks`                  | none                | rows at which the wall keeps a wet edge                                                                                    |
| `flow`, `ends`           | none                | [a current](#a-current)                                                                                                    |
| `ice`, `freezes`, `grip` | none, `1.5`, `0.08` | [ice](#ice)                                                                                                                |
| `two`, `middle`          | `false`, halfway    | [two sides](#water-with-two-sides)                                                                                         |
| `ball`, `path`           | none                | [a ball](#a-ball-of-water)                                                                                                 |

It sets no signal and keeps nothing: after loading it stands at once where `level` says. `it.level` is the surface in world pixels, `it.part < 1` while it moves.

```js
vessel({ id: 'left', parts: [[6, 5, 18, 14]], level: (w, land) => (swapped(w, land) ? 12 : 5) }),
vessel({ id: 'right', parts: [[20, 5, 33, 14]], level: (w, land) => (swapped(w, land) ? 5 : 12) }),
```

It cannot be put on the old page: give it `era: 'now'` and draw the old water with `~` in `then`. `level` is asked every step, so only read kept values and signals in it. Two vessels may touch, and each keeps its own level there. Never lay two waters over the same square: the first one found wins.

### Water with two sides

`vessel({ …, two: true })`. Down is the middle of the water, seen from above and from below. Whoever gets past the middle is turned over and goes on with the head down: she stands on roofs, jumps downwards and falls upwards until she comes through such water again.

- Put it into a hole that goes right through the ground: the roof of the cave below is the lower edge of the last row. Three to five squares thick. With less there is hardly room to turn.
- Left and right stay what they are. Up and Jump always go to her own surface, Down always towards the middle. Held on, Down carries her through and out to the other side; let go and pressed again it brings her back. A short press does not take her across.
- A fall of five squares or more goes through by itself and comes out one square less high, eight at most. Jump or Up ends it.
- What floats stays on its side. What sinks lies on the middle as on a shelf. With a load heavier than 1 on her head she walks along the middle, and Down swings her round it.
- `middle` is the row of the middle if it shall not lie halfway.

```js
vessel({
  id: 'ponds',
  parts: [
    [10, 5, 14, 8],
    [25, 5, 29, 8],
  ],
  two: true,
})
```

On the other side the kit is only half furnished: levers, plates, fires and doors stand on floors. What she shall use while she is turned has to hang (`hang: true`) or be a square. What she may do and carry there stands in [strange](strange.md#turn) and in [moving](moving.md). Give every way down a way back: once turned, she cannot turn without water.

### A ball of water

`vessel({ ball: { x, y, r }, path })`. A round water that hangs in the air. `x`, `y` are its middle in squares of the land (halves allowed: 19.5 is the edge between two squares), `r` its radius in px; 80 is ten squares across. `path(it, w)` answers its middle **in world pixels** and moves it; whoever swims in it goes along. `level`, `flow`, `ends` and `ice` do nothing here. `two: true` gives it a lower skin as well; without it whoever dives out at the bottom falls.

```js
// room ball
vessel({
  id: 'drop',
  ball: { x: 19.5, y: 8, r: 80 },
  two: true,
  path: (it, w) => [it.land.left + 320 + 48 * Math.sin(w.time), it.land.top + 136],
})
```

Draw what it hangs from yourself (the chain in the bench `water`). Keep it at least a square away from rock on its whole way: the picture is cut at walls, but it does not push against them. A ledge to jump in from may be up to 8 squares from its edge.

### A current

`flow: [x, y]` in px/s, or `(w, land) => [x, y]`. It moves her, boats and loads on top of what they do themselves. She swims 124 px/s: 60 is felt, 100 is hard work, from 130 on she cannot get on against it, and it holds until somebody shuts it off. She can always jump out at the sides, so a race that shall stop her needs banks that are 3 squares high or higher.

`ends: (w, land) => ({ left, right, bottom })` in world pixels is where the water stands by itself in the open, with a skin on that side. Leave out what the rock holds.

### Ice

`ice: 'cold'` names a signal, or several as in `when`. While it is on, the surface freezes from both banks to the middle in `freezes` seconds and thaws the same way back. It is 8 px thick and lies level with the bank, 3 px above the water. Whoever swims there is lifted out, never caught below; a square stays open as long as somebody under a low roof is in it. `grip` 0.08: from a full run she slides about three squares. Loads slide as on stone.

A sound is heard, no signal is set. Ice does not carry the turned. Leave three open rows above the surface.

### `basin`

`import { basin } from '../kit/parts/currents/basin.js'`

A vessel of one room that fills and empties with signals, and all that floats with it. The simplest water that moves.

`w` and `h` in squares are the frame. Its square is the **middle of its lowest row**, the one left of the middle if `w` is even: a pit in columns 14 to 25 (`w: 12`) stands at column 19. The squares are open in the map (`.`), not `~`, and rock inside the frame is left out. It needs walls on both sides up to the highest level.

| option   | default    |                                                                                                                         |
| -------- | ---------- | ----------------------------------------------------------------------------------------------------------------------- |
| `w`, `h` |            | its frame. `h` is needed with `levels` as well                                                                          |
| `when`   | always     | full, `h` squares deep, while it holds; else `low`                                                                      |
| `levels` | none       | instead of `when`: `{ tap: 3, flood: 7 }`, depths in squares by signal. The deepest that is on counts, `low` if none is |
| `low`    | `0`        | squares deep when nothing holds; 0 is dry                                                                               |
| `speed`  | `30`       | px/s. Six squares take 4 s, three squares 2.5 s                                                                         |
| `sets`   | none       | on while it is as deep as it can be                                                                                     |
| `tone`   | the land's | as for a vessel, like everything else a vessel takes but `parts` and `level`: `wave`, `flow`, `ice`, `ends`             |

It keeps nothing. After loading it stands at once at the depth its signals ask for. Every depth it knows leaves a wet mark on the wall. If it moves out of sight the camera looks there once.

```js
at(17, 9, basin({ w: 12, h: 4, levels: { some: 1, more: 4 }, low: 4, sets: 'deep' }))
```

`low` is also the least there is: with `low: 4` the example never empties. A lever that shall empty a pit is `when: '!drained'`. If a depth has to be calculated, or two pits share one surface, take a [vessel](#vessel).

### `pour`

`import { pour } from '../kit/parts/currents/pour.js'`

Water that falls from a pipe or a cleft onto whatever is below: ground, water, a crate, her open umbrella.

`from: 'roof'`: any open square under a roof, the mouth finds the roof up to 14 squares above. `from: 'left'` or `'right'`: the open square beside the wall it comes out of. The jet falls in the middle of the square.

| option  | default       |                                                            |
| ------- | ------------- | ---------------------------------------------------------- |
| `when`  | always        | it runs while this holds                                   |
| `wide`  | `12`          | px                                                         |
| `tall`  | to the ground | squares it falls at most                                   |
| `from`  | `'roof'`      | `'left'`, `'right'`                                        |
| `style` | `'brass'`     | `'wood'`, `'iron'`, `'stone'` (from the side a small face) |

It calls `splash` once where it first lands. No signal, nothing kept.

What it does: it puts out her burning [stick](#stick), presses on whoever falls through it, and hard on whoever glides. Under the open umbrella she stays dry. What it does **not** do: fill anything, push loads or put out a brazier, a campfire or a lantern. Boards (`-`) do not stop it, a solid box does if its middle is within half its width of the jet.

```js
at(22, 1, pour({ when: 'tap', wide: 14 }))
```

### `mirror`

`import { mirror } from '../kit/parts/water/mirror.js'`

Lies on water that is there already and shows, upside down, what stands above it. What the water does not show is a lie.

`from` and `to` are its first and last column in the land. It goes into `things` as it is, without `at`.

| option                 | default                    |                                                                                                        |
| ---------------------- | -------------------------- | ------------------------------------------------------------------------------------------------------ |
| `y`                    |                            | the row of the surface (the first `~`), `(w, land) => row`, or the `id` of a vessel or basin to follow |
| `deep`                 | `10`                       | squares of reflection                                                                                  |
| `twin`                 | she is in it               | `(w, land) => bool`, whether she has a reflection                                                      |
| `shows`                | none                       | `(it, w) =>` true as it is, false nothing, or a painter `(it, b, w, t)` seen only in the water         |
| `dim`, `clear`, `tone` | `0.55`, `0.8`, `'#0d1c36'` | how dark, how strong, which colour                                                                     |

Any thing may say for itself how it is shown: `{ ...lever({ sets: 'a' }), twin: false }` has no reflection, a painter as `twin` has another one. A thing with an empty kind, `{ kind: {}, twin: painter }`, exists in the water only.

Splashes, loads and whoever swims break the picture for 1.5 s within 48 px; it is broken everywhere while `w.weather()` is rain or storm and nothing is above it. It sets and keeps nothing.

It cannot show what lies beyond the upper edge of the screen, nor what a kind paints in `over` or `near`. Ten squares of water below the surface show all of it, less cuts it off. Never have two mirrors in one picture: both move the `layer` of things with a `twin`. The effect [`mirror`](strange.md#mirror) of the screen and [`oldMirror`](strange.md#oldmirror) are other parts.

### Asking about water

|                     |                                                                    |
| ------------------- | ------------------------------------------------------------------ |
| `w.levelAt(x, y)`   | the surface of the water at a place in px, or null where it is dry |
| `w.surface(h)`      | the same at her feet, her own side of it                           |
| `w.poolsOf(it)`     | the rectangles of water of a thing, always a list                  |
| `w.sheltered(x, y)` | whether her umbrella, a box or a roof is above a place             |

A kind of your own is water with `pool(it, w)`: `{ left, top, right, bottom }` in world px, a list of them or null. The scene paints it, unless the kind has `paintsWater` and does so itself.

## Fire

A flame goes from thing to thing when it comes within a few pixels. She carries it on a [stick](#stick).

| can be lit                 | gives fire to her           | lights its neighbours     | goes out                     |
| -------------------------- | --------------------------- | ------------------------- | ---------------------------- |
| [`campfire`](#campfire)    | yes                         | yes, 5 px                 | while water stands over it   |
| [`brazier`](#brazier)      | yes                         | yes, 7 px                 | under water, after `seconds` |
| [`wick`](#wick)            | no                          | at its last corner, 14 px | when it has burnt down       |
| [`burnable`](#burnable)    | no                          | yes, 9 px                 | when it is gone              |
| [`lantern`](#lantern)      | no                          | no                        | under water                  |
| [`taper`](life.md#taper)   | no                          | yes, 4 px                 | by the wind of bats          |
| `lamp({ look: 'candle' })` | no, it cannot be lit either | no                        | by its signal                |

Water puts out a fire that it covers. One that was lit for good, a campfire or a brazier with `keep`, is only covered: it gives no flame, no light and no rest meanwhile, and burns again once the water has fallen. A fuse burns under water too.

Fire never hurts her. Rain, wind and falling water put out none of these.

### `stick`

`w.gear.tools.stick`. She needs no tool for it: E at a burning campfire or brazier ("Take fire") gives her one. It burns 12 s and gets shorter with the time; E at a fire makes it new once less than 9 s are left.

It lights whatever its tip (about 36 px above her feet, 13 px before her) or her feet pass within 6 px, simply by walking past. E reaches 18 px and says "Light" where something would catch. Otherwise E plants it in the ground, where it burns on and can be taken again. She can pull levers with it in her hand. In 12 s she runs 145 squares; a way with jumps and levers should be 60 at most.

It goes out when she swims (wading does no harm), in [falling water](#pour) without the umbrella, and when `douse()` is called. If she lifts a load it is planted. So she never carries both fire and a load; a [lantern](#lantern) can be lit on her head.

`.lit`, `.left` in seconds, `.take(seconds = 12)`, `.douse()`, `.plant(h)`. Nothing is kept.

### `campfire`

`import { campfire } from '../kit/parts/fire/campfire.js'`

Where she rests. It lights by itself when she comes near on foot, is hers from then on, and the game goes on from here. It is never lit twice.

24 by 24 px, on the ground, its square is the one it stands in; its stones follow a slope. Keep two open squares beside it to sit down.

| option | default |                                                                                                                          |
| ------ | ------- | ------------------------------------------------------------------------------------------------------------------------ |
| `n`    |         | its number in `src/lands/fires.js`. **Every fire of a land stands there**, with its place, and `whole.mjs` compares them |
| `cold` | `false` | waits for a flame somebody brings                                                                                        |
| `when` | always  | before that there is no fire, nor its wood                                                                               |

It is saved as `fire:<land>-<n>`, sets `w.rest`, returns the event `camp`, and stands on the map. `w.on(land, 'fire:marsh-2')` is true once it is lit.

```js
at(4, 5, campfire({ n: 1 }))
```

She [lets the hours go by](#waiting-by-a-fire-or-a-bed) here. Its light is hot and reaches 84 px. Under water she cannot rest at it, so do not put the only one where a level may rise. A cold campfire is no puzzle to be stuck at, for it is only a place to rest; a fire that opens something is a [brazier](#brazier).

### `brazier`

`import { brazier } from '../kit/parts/fire/brazier.js'`

Holds a fire and a signal. She lights it by walking past with a burning stick, or a wick does.

| `look`     | size in px | stands                                                               |
| ---------- | ---------- | -------------------------------------------------------------------- |
| `'basket'` | 22 by 26   | on the ground                                                        |
| `'bowl'`   | 28 by 22   | on the ground                                                        |
| `'torch'`  | 14 by 26   | on the wall, its foot at the lower edge of its square, exactly there |

Counted from the lowest open row, a torch in that row or up to two rows above is lit in passing. Up to five rows above she has to jump. Higher it wants a [wick](#wick).

| option    | default    |                                                                                            |
| --------- | ---------- | ------------------------------------------------------------------------------------------ |
| `sets`    | none       | on while it burns                                                                          |
| `lit`     | `false`    | burns from the start                                                                       |
| `seconds` | for ever   | burns so long, the flame sinks as it runs out. Passing by with a flame makes it full again |
| `keep`    | `false`    | lit once, its signal is on for good, and without `seconds` the fire too                    |
| `look`    | `'basket'` |                                                                                            |

```js
at(12, 5, brazier({ id: 'a', sets: 'a', keep: true })),
at(20, 5, brazier({ id: 'b', sets: 'b', keep: true, look: 'bowl' })),
at(28, 4, brazier({ id: 'c', sets: 'c', keep: true, look: 'torch' })),
```

It throws 96 px of hot light. Without `keep` it goes out again when she has been more than 900 px away for two seconds, and when a game is loaded. Give each its own signal: each one that goes out switches it off, although the other still burns. With `lit: true, seconds: 6` it burns out and then has to be lit by hand, until she has been away. With `keep` and `seconds` together the flame burns down and the signal stays, also after loading.

### `wick`

`import { wick } from '../kit/parts/fire/wick.js'`

A fuse. Wherever a flame comes near it, it burns both ways and lights what stands at its end.

`path` is a list of corners in squares, `[right, down]`, counted from its own square; up is negative and halves are allowed. `[0, 0]` is the ground under the middle of its square. Straight pieces only, along the back wall or the floor.

| option  | default |                                                |
| ------- | ------- | ---------------------------------------------- |
| `path`  |         | at least two corners                           |
| `sets`  | none    | on when the flame comes to the **last** corner |
| `speed` | `110`   | px/s. She runs 196                             |
| `keep`  | `false` | burnt for good, the signal too                 |

At the last corner it calls `pop` and lights everything within 14 px of a point 6 px above it. To light a torch, end the path at the upper edge of the torch's own square, as here: the torch at row 5, the path five squares above the floor row 10.

```js
at(12, 9, wick({ id: 'fuse', path: [[0, 0], [6, 0], [6, -5], [14, -5]], keep: true })),
at(26, 5, brazier({ id: 'high', look: 'torch', sets: 'high', keep: true })),
```

**It burns only once.** Without `keep` a new one hangs there, and its signal is off again, once she has been more than 900 px away for two seconds, or a game was loaded. While she stays it cannot be lit again, so what it lights needs `keep`, or be lit some other way as well. Water does not stop it. She must reach some part of it: at most two squares above a floor.

### `burnable`

`import { burnable } from '../kit/parts/fire/burnable.js'`

Something that catches fire where it is touched, burns away from there and is gone.

| `look`       | size without `w`, `h`        | in the way | burns           |
| ------------ | ---------------------------- | ---------- | --------------- |
| `'brambles'` | 32 by 48                     | yes        | 1.1 s, 60 px/s  |
| `'web'`      | 32 by 48                     | yes        | 0.45 s, 90 px/s |
| `'boards'`   | 32 by 48                     | yes        | 1.5 s, 34 px/s  |
| `'rope'`     | 8 by 64, hangs from the roof | no         | 0.7 s, 60 px/s  |
| `'paper'`    | 32 by 16, a heap             | no         | 0.8 s, 60 px/s  |

Its square is the middle of its foot; a rope has the open square under the roof. Fill the passage to the roof: 48 px wide covers three squares, an even number of squares needs `dx: 8`. The fire runs from where it was touched at so many px/s, and every patch burns so long: brambles of 48 by 48 px are gone after 2 s. What stands in the way lets her through after 60 percent of that.

| option   | default      |                                                                     |
| -------- | ------------ | ------------------------------------------------------------------- |
| `look`   | `'brambles'` |                                                                     |
| `w`, `h` | see above    | px                                                                  |
| `keep`   | `true`       | gone for good                                                       |
| `sets`   | none         | on once it is gone, kept if it is                                   |
| `wet`    | `false`      | only steams: `true`, or a signal that says so, such as `'!drained'` |

```js
at(24, 7, burnable({ id: 'thicket', w: 48, h: 48, wet: '!drained' }))
```

Water around it does not make it wet, only `wet` does: name the signal of the water there. The rope holds nothing by itself. What hangs on it waits for `sets`. It is no rope to climb. The [`web`](life.md#web) of the spider is another part, a trampoline.

### Something of your own that burns

`import { flame, spread, tinder } from '../kit/parts/fire/flames.js'`

| hook                  |                                                               |
| --------------------- | ------------------------------------------------------------- |
| `kindle(it, w, x, y)` | a flame is there. Catch fire and answer true, or false        |
| `cold(it, w)`         | whether it would catch, for the word on the button            |
| `bounds(it)`          | `{ left, right, top, bottom }` if it is not simply `w` by `h` |

`spread(w, x, y, reach = 8, by)` holds a flame to everything near a place, `by` is left out. `tinder(w, x, y, reach)` only asks. `flame(b, x, y, size, t)` paints one: 1 is a campfire, 0.2 a candle.

```js
// room lights
const hay = {
  kind: {
    start: (it) => (it.left = 0),
    cold: (it) => !it.left,
    kindle: (it) => !it.left && !!(it.left = 2),
    step: (it, w, dt) => {
      if (it.left && (it.left = Math.max(0, it.left - dt))) spread(w, it.x, it.y - 8, 10, it)
    },
```

To take fire from it as from a brazier, give it `prompt` and `use` with `w.gear.tools.stick.take()`.

## Light

There are two halves to every light. `emit(ctx, x, y, radius, color, power)` is what the eye sees; `light(it, w)` is what the rules know. The parts below do both.

`w.lit(x, y, hot = false)` answers from 0 (nothing) to 1 (at the lamp itself) how much lamp or fire falls on a place. The sun, the moon and the sky do not count. With `true` only fire counts: campfire, brazier, burnable, wick, stick, candle. Animals fear or seek light by it, see [life](life.md).

### `dark`

A number from 0 to 1 on a room, or on the land for all rooms that say nothing: `dark: 0.9`, or `(w, h) => 0.9`. She sees only what shines, and 40 px around herself faintly.

|     |                                                     |
| --- | --------------------------------------------------- |
| 0.3 | evening in a cellar                                 |
| 0.6 | lamps matter                                        |
| 0.9 | she needs a light, large shapes can just be guessed |
| 1   | black                                               |

It is asked for the room she stands in and holds for the whole picture, and it takes about a second to come or go. So two rooms beside each other should not be 0 and 1. The hour and the weather change nothing about it. `w.dark` is how dark it is around her right now. Darkness hides, it does not stop: she can walk through all of it, and thorns in the dark are a mean trick.

A room that gets brighter with a signal: `dark: (w) => (w.on(null, 'mines/lamp') ? 0.3 : 0.9)`. The function gets no land, so write the name of the signal in full. `look.dark` gives the dark another colour than black, `'#1a2350'` for a blue night over pale ground: half of it is then enough.

### `lamp`

`import { lamp } from '../kit/parts/lamps/lamp.js'`

Every lamp of the kit. It is there to be seen by; she can only bump into it, which makes a hanging one swing. A [`gust`](moving.md#gust), or whatever else has a `wind`, leans on it as well.

| `look`       | size in px | reach in px |                              |
| ------------ | ---------- | ----------- | ---------------------------- |
| `'paper'`    | 20 by 24   | 78          | hangs                        |
| `'bulb'`     | 12 by 16   | 74          | hangs                        |
| `'lantern'`  | 18 by 22   | 82          | hangs                        |
| `'jar'`      | 16 by 22   | 70          | hangs, a candle in a jam jar |
| `'storm'`    | 18 by 22   | 90          | stands                       |
| `'candle'`   | 16 by 14   | 56          | stands, hot                  |
| `'street'`   | 30 by 66   | 104         | stands                       |
| `'sign'`     | 48 by 62   | 84          | an arrow of tubes, two posts |
| `'mushroom'` | 34 by 32   | 66          | on the ground, green         |
| `'crystal'`  | 34 by 34   | 70          | on the ground, cool          |
| `'moss'`     | 40 by 12   | 48          | on the ground, green         |

Standing ones are at the middle of their foot. Hanging ones have the open square right under the roof and need a roof there: with the usual cord they end 50 px below it, so from 6 open rows on she passes below without a bump.

| option            | default           |                                                                                             |
| ----------------- | ----------------- | ------------------------------------------------------------------------------------------- |
| `look`            | `'lantern'`       |                                                                                             |
| `when`            | always            | shines while it holds, also `(w) => …` for an hour                                          |
| `radius`, `color` | by its look       | px, a number such as `0xff9a51`                                                             |
| `hang`, `cord`    | by its look, `26` | px of cord                                                                                  |
| `mood`            | none              | `'shy'` dims when she comes near, `'bold'` wakes then, `'calm'` shines while she sits still |
| `faulty`          | `false`           | two short gaps every 5 s                                                                    |
| `left`            | `false`           | turns the arrow of the sign                                                                 |

```js
at(8, 1, lamp({ look: 'paper', cord: 40, when: 'short' })),
at(12, 11, lamp({ look: 'storm', faulty: true })),
```

It sets and keeps nothing. No flame lights it, not even the candle: a light she has to kindle is a [brazier](#brazier) or a [taper](life.md#taper). It is no weight and no floor.

### `glow`

`import { glow } from '../kit/parts/lamps/glow.js'`

A lamp that is alive: the looks `'moss'`, `'mushroom'`, `'crystal'` and `'firefly'`, with `mood: 'shy'` unless you say otherwise. All options of [`lamp`](#lamp) go through.

A firefly flies: its square is where it is at home, in the air. `follow: 200` lets it come along behind her shoulder as long as she is within that many px of its home. `follow` switches its mood off.

```js
at(20, 11, glow({ look: 'moss' })),
at(24, 8, glow({ look: 'firefly', follow: 200 })),
```

Take `lamp` for what belongs to people and `glow` for what grows. [`fireflies`](life.md#fireflies) are a swarm that can be led.

### `window`

`import { window as pane } from '../kit/parts/lamps/window.js'` (the browser has a `window` already)

A lit window with somebody behind the curtain. E knocks: they come closer, the light goes out for 2.5 s, two eyes look at her, and life goes on. From a rope she cannot knock.

The glass is 30 by 36 px, with its frame 40 by 46. The foot is the sill, at the lower edge of its square, hung on the back wall. Two rows above the lowest open one is right, there she knocks standing. Higher up she has to jump, and more than four rows up she cannot reach it.

| option    | default    |                                     |
| --------- | ---------- | ----------------------------------- |
| `who`     | `'walker'` | paces; `'reader'`, `'cat'`, or null |
| `w`, `h`  | `30`, `36` | px of glass                         |
| `when`    | always     | somebody is at home                 |
| `onKnock` | none       | `(it, w)` after she knocked         |
| `color`   | warm       |                                     |

```js
at(16, 9, pane({ who: 'reader' }))
```

It calls `knock` within 200 px, so whatever listens hears it. A signal from it is `onKnock: (it, w) => w.set(it.land, 'knocked', true, true)`. Its light reaches 62 px. Nobody ever opens: for a person who talks see [life](life.md#person), for a door [moving](moving.md).

### `lantern`

`import { lantern } from '../kit/parts/loads/lantern.js'`

A load that shines 92 px far on her head and on the ground. How loads are lifted, laid down and hung up stands in [moving](moving.md). What belongs here: it stays lit while she swims, for it is above the water; it goes out when she dives or it falls in; a campfire, a brazier, a burning stick or anything else that spreads fire lights it again. `lit: false` starts it dark. It does not light anything itself, its light is not hot, and falling water does it no harm.

### A light of your own

`import { emit } from '../../lighting/lights.js'`

```js
// room lights
light: (it) => (it.left ? { x: it.x, y: it.y - 8, radius: 70, hot: true } : null),
```

And in `paint`, every frame, where the lamp is drawn: `emit(b.ctx, it.x, it.y - 8, 70, 0xff9a51, 1)`. With `emit` alone it shines and no animal minds; with `light` alone they mind and nobody sees why. Lights painted into a kept picture (`still`, a pass of the ground) do not shine.

## Hour and weather

A day lasts 30 minutes, an hour 75 s. A new game begins at 17:30. The evening falls from 17:30 to 19:40, the morning comes from 4:50 to 7:00.

### `w.hour()` and `w.weather()`

Ask these two, nothing in `src/nature/`. Both answer for the place she is in.

- `w.hour()` from 0 up to 24, with fractions. Nights go over midnight: `(w) => w.hour() >= 20 || w.hour() < 5`.
- `w.weather()` is one of `clear`, `rain`, `storm`, `fog`, `snow`, `wind`, `stars`. Rain is also part of a storm: `['rain', 'storm'].includes(w.weather())`.
- `w.sky.at(x)` gives amounts from 0 to 1: `rain`, `snow`, `fog`, `gust`, `night`, `wet`, `cover`, and `wind`.

Falling stars need the night; by day `stars` is `clear`. **From x = 6160 eastwards rain and storm are snow**, also when somebody orders rain. That is where the clockwork, the edge, the unfinished land and parts of others lie. Only a place's own `sky` can make it rain there.

A front passes in 70 s, so nobody waits long for rain, but nobody can count on it either. A puzzle that needs a weather or an hour must have a way to get it: a fire to wait at, a [weather door](moving.md), an order.

### `sky`

`sky: (w, land) => values` in the definition of a land: what the place decides about hour and weather while she is in it. Null is nothing, otherwise name only what shall differ.

|                                                 |                                          |
| ----------------------------------------------- | ---------------------------------------- |
| `hour`                                          | the hour that is seen here; clocks go on |
| `night`, `rain`, `snow`, `fog`, `wind`, `stars` | 0 to 1; 0 forbids it                     |

```js
// room hours
sky: (w) => (w.hour() >= 22 ? null : { hour: 18.5, fog: 1 }),
```

It is asked every step: keep it cheap, no lists, no search. To give single rooms a sky, ask `w.hero.x` and `w.hero.y`. Inside it `w.hour()` and `w.weather()` answer without its own values. It comes and goes within 1.5 s, and fills the whole picture, also what is seen of the land next door.

Rain, snow and fog are only painted where open air (`:`) reaches up to the sky without rock or boards between, and only in a land whose upper edge lies above the old road. A land above another keeps the rain from it. Drops end at ground, boards and water, also on that of a basin or a vessel, as high as it stands. A thing that is a roof does not count. In a cave a `sky` with rain changes the word and the sound, but no drop falls: for dripping rooms take [`pour`](#pour). The weather wets nothing, fills nothing and puts out nothing, unless a part asks `w.weather()`.

### `w.sky`

For whoever has a hand in the sky.

|                                         |                                                                                                                         |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `w.sky.setWeather(kind, seconds = 180)` | an order that holds everywhere, fades in over 3 s, and is not saved. `setWeather(null)` ends it. An unknown word throws |
| `w.sky.asked()`                         | the order or the flag in force, or null                                                                                 |
| `w.sky.setHour(hour)`                   | turns the clock for good, the short way round. Call it every step to let it run                                         |
| `w.sky.clock()`                         | the hour on every clock, also where a place shows another                                                               |
| `w.sky.day()`                           | midnights since the first evening                                                                                       |
| `w.sky.struck`                          | the full hour in the one step in which it strikes, else null                                                            |
| `w.sky.hurried`                         | hours fly past just now; nothing strikes then                                                                           |

What has the last word: the place's `sky`, then the order, then the flag (`land.kept.weather` of the harbour), then nature.

### `beat`

`beat: (w, land) => …` in the definition of a land. At 4:04 every night everything stands still for 0.6 s, the clock and the old road too; only she can move. With reduced motion only the light stands, for a second. Each raised land may do one small thing then: move a chair, count a visit. A kind with `beat(it, w)` is called when the beat is over, if it is awake and she is not indoors: then it can sound or move. Both are called once a night, never while hours fly past. The event for the game is `hour:404`. `w.stopped` is how many seconds longer all stands still.

```js
// room hours
beat: (w, land) => land.kept.beats++,
```

`beats` has to stand in the land's `fresh`, see [lands.md](../lands.md).

### Waiting by a fire or a bed

She sits down (Down) and holds Up: an hour goes by in 3 s until she lets go. That works at every burning [campfire](#campfire), and at any thing whose kind has `rests: (it, w) => true` and that she touches.

```js
// room hours
const bed = {
  kind: { rests: () => true, paint: (it, b) => b.d('#9f514b', it.x - 16, it.y - 8, 32, 8) },
  w: 32,
  h: 8,
}
```

Orders of weather go on in real seconds meanwhile. The first time she sits at such a place the key Up stands over her with a small sun going round it, until she has held it for a second once (`known:hours` in the save). No room has to say it.

### What the hour changes

By itself: the colours of the sky, the shade over rooms at the surface, falling stars about 23:00, northern lights in the east from 20:30, people with a day of their own ([life](life.md#a-day)), the loose squares `gold` and the half of the moon ([strange](strange.md#square)), animals of the old road.

Not by itself: lamps, fires, water, gates, animals of the lands, `dark`. Give those a `when` with the hour. Large figures in the distance take `comes: { hour: [20, 5], weather: 'rain' }`, see [life](life.md#layers).

## Reduced motion

`w.reduced` is true if the player wants less motion. Rules stay the same for everybody; only pictures change. All `t` of the painters stand at 0 then.

|           | what is different                                                                                                                                                                                                                   |
| --------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| water     | the surface stands still, and no bubbles rise where it comes in. **A level still glides**, in a vessel and a basin, for she swims on it. If that is too much for a whole hall, let `level` step through a few rows with `period: 0` |
| two sides | no roll, she is simply the other way up                                                                                                                                                                                             |
| ice       | no splinters                                                                                                                                                                                                                        |
| pour      | fewer drops                                                                                                                                                                                                                         |
| mirror    | pieces of a broken picture lie still                                                                                                                                                                                                |
| fires     | the flame stands, no sparks                                                                                                                                                                                                         |
| lamps     | hanging ones do not swing, `faulty` never stutters; the firefly drifts slowly                                                                                                                                                       |
| window    | the reader turns no page, the cat's tail is still                                                                                                                                                                                   |
| weather   | fronts, rain and snow go on; no lightning, no falling stars                                                                                                                                                                         |

A part of your own: `const t0 = w.reduced ? 0 : t`, no flicker, no shaking, and never a hint that only motion gives.

## Recipes

Each is one room. The maps are cut off at the bottom: fill them with rock to 20 rows. `gate`, `lever` and `crate` are in [moving](moving.md):

```js
import { gate } from '../kit/parts/gates/gate.js'
import { lever } from '../kit/parts/switches/lever.js'
import { crate } from '../kit/parts/loads/crate.js'
import { at } from '../kit/place.js'
```

### 1. A pit that fills and lets her out

Dry, the pit is a trap with a way out in it: a lever at the bottom. The jet is for the eye, the basin does the work. A gap of 12 squares cannot be jumped.

```js
// room pit
map: `
========================================
=......................................=
=......................................=
=......................................=
=......................................=
==============............==============
==============............==============
==============............==============
==============............==============
==============............==============
==============............==============
========================================
`,
things: [
  at(16, 10, lever({ sets: 'tap' })),
  at(19, 10, basin({ w: 12, h: 6, when: 'tap' })),
  at(22, 1, pour({ when: 'tap', wide: 14 })),
],
```

### 2. Two waters that change places

Whatever leaves one side comes up on the other. The lever on the wall between them and those at both bottoms are one: levers with the same signal move together, so nobody is caught in the lower water. For a level that outlives loading let the levers have `keep`, or write the side into `land.kept`.

`const swapped = (w, land) => w.on(land, 'swap')`

```js
// room waters
map: `
========================================
=......................................=
=......................................=
=......................................=
=......................................=
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
======.............=..............======
========================================
`,
things: [
  vessel({ id: 'left', parts: [[6, 5, 18, 14]], level: (w, land) => (swapped(w, land) ? 12 : 5) }),
  vessel({ id: 'right', parts: [[20, 5, 33, 14]], level: (w, land) => (swapped(w, land) ? 5 : 12) }),
  at(19, 4, lever({ sets: 'swap' })),
  at(8, 14, lever({ sets: 'swap' })),
  at(22, 14, lever({ sets: 'swap' })),
],
```

### 3. A crate that becomes a step

The ledge is 3 squares above the brim: too high out of the water, right from the top of a floating crate. Put the crate where it shall come up, against the ledge. It floats up by itself.

```js
// room raft
map: `
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=.......................================
=.......................================
=.......................================
==============..........================
==============..........================
==============..........================
==============..........================
==============..........================
========================================
`,
things: [
  at(8, 7, lever({ sets: 'tap' })),
  at(18, 12, basin({ w: 10, h: 5, when: 'tap' })),
  at(23, 12, crate({ id: 'raft' })),
],
```

### 4. Fire through a drained dip

Swimming puts the stick out, so the dip has to be dry before she brings the fire, and the brambles in it only burn dry as well. One signal says all three.

```js
// room dip
map: `
========================================
=.....................=====............=
=.....................=====............=
=.....................=====............=
=.....................=====............=
===============].............[==========
================]...........[===========
=================].........[============
========================================
`,
things: [
  at(4, 4, campfire({ n: 1 })),
  at(10, 4, lever({ sets: 'drained' })),
  at(22, 7, basin({ w: 15, h: 3, when: '!drained' })),
  at(24, 7, burnable({ id: 'thicket', w: 48, h: 48, wet: '!drained' })),
],
```

### 5. Three fires open a gate

She lights them by running past. With `seconds: 8` instead of `keep` all three have to burn at the same time.

```js
// room torches
dark: 0.9,
map: `
========================================
=.................................=....=
=.................................=....=
=......................................=
=......................................=
=......................................=
========================================
========================================
`,
things: [
  at(4, 5, campfire({ n: 1 })),
  at(12, 5, brazier({ id: 'a', sets: 'a', keep: true })),
  at(20, 5, brazier({ id: 'b', sets: 'b', keep: true, look: 'bowl' })),
  at(28, 4, brazier({ id: 'c', sets: 'c', keep: true, look: 'torch' })),
  at(34, 5, gate({ when: ['a', 'b', 'c'] })),
],
```

### 6. A fuse to a torch out of reach

The end of the path lies at the upper edge of the torch's square. The torch keeps the signal, the wick only brings the fire.

```js
// room fuse
dark: 0.6,
map: `
========================================
=.................................=....=
=.................................=....=
=.................................=....=
=.................................=....=
=.................................=....=
=.................................=....=
=......................................=
=......................................=
=......................................=
========================================
========================================
`,
things: [
  at(4, 9, campfire({ n: 1 })),
  at(
    12,
    9,
    wick({
      id: 'fuse',
      path: [
        [0, 0],
        [6, 0],
        [6, -5],
        [14, -5],
      ],
      keep: true,
    }),
  ),
  at(26, 5, brazier({ id: 'high', look: 'torch', sets: 'high', keep: true })),
  at(34, 9, gate({ when: 'high' })),
],
```

### 7. Burn the rope, and what hangs on it falls

The rope ends three squares above the floor, so the stick reaches it in passing. The gate sinks into the floor (`from: 'floor'`) as if the rope had held it up.

```js
// room rope
map: `
========================================
=.............................=........=
=.............................=........=
=.............................=........=
=.............................=........=
=.............................=........=
=......................................=
=......................................=
=......................................=
========================================
========================================
`,
things: [
  at(4, 8, campfire({ n: 1 })),
  at(28, 1, burnable({ id: 'rope', look: 'rope', h: 96, sets: 'cut' })),
  at(30, 8, gate({ when: 'cut', from: 'floor', style: 'wood' })),
],
```

### 8. A roof for the fire

The jet puts the stick out. A crate laid on the shelf, within half a square of the jet, catches the water once she has stepped away from it, and below it is dry. The open umbrella does the same. The boards themselves stop no water. Loads stand in the way, so the crate waits left of the fire and not on the path.

```js
// room spout
map: `
========================================
=..................................=...=
=..................................=...=
=..................................=...=
=..................................=...=
=..................................=...=
=..................................=...=
=.................-----................=
=......................................=
=......................................=
========================================
========================================
`,
things: [
  at(5, 9, campfire({ n: 1 })),
  at(2, 9, crate({ id: 'lid' })),
  at(20, 1, pour({ id: 'fall' })),
  at(29, 9, brazier({ id: 'basket', sets: 'lit', keep: true })),
  at(35, 9, gate({ when: 'lit' })),
],
```

### 9. Fire over a frozen pond

She could swim, but not with the stick. The same room without the brambles is only a slide.

```js
// room ice
map: `
========================================
=..............................===.....=
=..............................===.....=
=......................................=
=......................................=
=......................................=
=============...............============
=============...............============
=============...............============
=============...............============
========================================
`,
things: [
  at(4, 5, campfire({ n: 1 })),
  at(9, 5, lever({ sets: 'cold' })),
  vessel({ id: 'pond', parts: [[13, 6, 27, 9]], ice: 'cold' }),
  at(32, 5, burnable({ id: 'thicket', w: 48, h: 48 })),
],
```

### 10. A race she cannot swim

150 px/s against her 124. The lever stands on her side; put it on the other one and you need another way round.

```js
// room current
map: `
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
========........................========
========........................========
========........................========
========........................========
========================================
`,
things: [
  at(4, 5, lever({ sets: 'shut' })),
  vessel({
    id: 'race',
    parts: [[8, 6, 31, 9]],
    flow: (w, land) => (w.on(land, 'shut') ? [0, 0] : [-150, 0]),
  }),
],
```

### 11. Down through one pond and up through the other

Thorns below, a wall above: the only way is along the roof of the lower cave, with her feet up. She falls into the second pond by herself.

```js
// room under
map: `
========================================
=.................===..................=
=.................===..................=
=.................===..................=
=.................===..................=
==========.....==========.....==========
==========.....==========.....==========
==========.....==========.....==========
==========.....==========.....==========
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^=
========================================
`,
things: [
  vessel({
    id: 'ponds',
    parts: [
      [10, 5, 14, 8],
      [25, 5, 29, 8],
    ],
    two: true,
  }),
],
```

### 12. The lever that is there

Three levers, one reflection. The gate wants the true one and neither of the others; a wrong one can be thrown back.

```js
// room mirror
map: `
========================================
=...................................=..=
=...................................=..=
=......................................=
=......................................=
=......................................=
========-------------------------=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========~~~~~~~~~~~~~~~~~~~~~~~~~=======
========================================
`,
things: [
  mirror({ from: 8, to: 32, y: 7 }),
  at(12, 5, { ...lever({ sets: 'a' }), twin: false }),
  at(20, 5, lever({ sets: 'b' })),
  at(28, 5, { ...lever({ sets: 'c' }), twin: false }),
  at(36, 5, gate({ when: ['b', '!a', '!c'] })),
],
```

### 13. A gate that is open at night

Lamp and gate read the same function. The fire before the gate is the way to get the night: Down and Up, 8 s from the start of a game.

`const night = (w) => w.hour() >= 20 || w.hour() < 5`

```js
// room night
map: `
=:::::::::::::::::::::::::::::=::::::::=
=:::::::::::::::::::::::::::::=::::::::=
=:::::::::::::::::::::::::::::=::::::::=
=:::::::::::::::::::::::::::::=::::::::=
=:::::::::::::::::::::::::::::=::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
========================================
========================================
`,
things: [
  at(6, 7, campfire({ n: 1 })),
  at(20, 7, lamp({ look: 'street', when: night })),
  at(30, 7, gate({ when: night })),
],
```

### 14. Rain that fills a cistern

`sky` belongs to the land, so it rains in all of its rooms: ask `w.hero.x` if it shall be this one. Where rain can come by nature or by order, leave `sky` out and the cistern waits for it.

`const raining = (w) => ['rain', 'storm'].includes(w.weather())`

```js
// room rain
sky: (w, land) => (w.on(land, 'cloud') ? { rain: 1, fog: 0 } : { rain: 0 }),
map: `
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
=::::::::::::::::::::::::::::::::::::::=
==============............==============
==============............==============
==============............==============
==============............==============
==============............==============
==============............==============
========================================
========================================
`,
things: [
  at(6, 5, lever({ sets: 'cloud' })),
  at(19, 11, basin({ w: 12, h: 6, when: raining, low: 1, speed: 24 })),
],
```

### 15. Lights that want her to sit still

Black, and three gaps of 6 squares over thorns. While she sits the crystals show where the ground goes on. They fade in less than half a second when she gets up, so she has to remember. In a real land put the first crystal before the first gap, where nothing can happen.

```js
// room quiet
dark: 1,
map: `
========================================
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
=......................................=
==========^^^^^^====^^^^^^====^^^^^^====
========================================
========================================
`,
things: [17, 27, 37].map((col) => at(col, 6, glow({ look: 'crystal', mood: 'calm' }))),
```

## If something does not work

|                                           |                                                                                                  |
| ----------------------------------------- | ------------------------------------------------------------------------------------------------ |
| the water is a block that ends in the air | the rim is lower than the surface, or `parts` reaches over an open edge                          |
| no water at all                           | `~` and `.` mixed up: a basin and a vessel need `.`; or the basin's square is not its lowest row |
| everything is full from the start         | `level` or `when` is left out                                                                    |
| the fire does not catch                   | `wet` still holds, the stick is out, or the thing hangs more than about 45 px above her feet     |
| a signal is gone after loading            | nothing keeps it                                                                                 |
| the gate opens at once                    | its signal is kept from an earlier try. Start a new game                                         |
| a room stays dark although the lamp burns | only `emit` or only `light`, or the lamp is painted into a kept picture                          |
