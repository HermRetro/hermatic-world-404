# What is carried, pushed, opened and driven

This chapter has the loads, the switches, the gates, what moves with her on it, belts and moving air, the sockets of the cable, and solid pieces of a land that move. Water that rises and falls (`basin`, `pour`, `pump`) is in [water-light-sky](water-light-sky.md). Vehicles, animals and folk are in [life](life.md).

All paths are below `src/lands/kit/`. `parts/loads/crate.js` means `import { crate } from '../kit/parts/loads/crate.js'` in the files of a land.

- [What holds for all of them](#what-holds-for-all-of-them): read this first
- [Loads](#loads): `load`, `crate`, `barrel`, `ball`, `stone`, `hatbox`, `chair`, `gnome`, `jar`, `lantern`, `loaf`, `roadsign`, `rest`
- [Switches](#switches): `lever`, `button`, `cord`, `plate`, `valve`, `dial`, `picture`, `order`, `all`, `wire`
- [Gates](#gates): `gate`, `door`, `hatch`, `coil`, `cracked`, `knockable`, `weatherDoor`
- [What carries her](#what-carries-her): `lift`, `pan`, `walker`, `swing`, `bob`, `pendulum`, `wheel`, `seesaw`, `spring`, `crumble`, `icicles`
- [Belts and moving air](#belts-and-moving-air): `belt`, `draft`, `gust`, `thermal`, `washing`
- [Sockets](#sockets): `socket`, `ring`, `exchange`, `fed`
- [Pieces of a land that move](#pieces-of-a-land-that-move): `piece`
- [What her tools do to all this](#what-her-tools-do-to-all-this): stick, cable, umbrella
- [Making a machine of your own](#making-a-machine-of-your-own): `machinery.js`
- [Recipes](#recipes): fifteen rooms that work

## What holds for all of them

**Where a thing stands.** One square is 16 px. `at(col, row, …)` from `kit/place.js` counts from the upper left corner of the land, a letter in a map does the same thing. What stands on the ground gets the square above the floor: is the first solid row 17, it stands in row 16. What hangs gets the square under the roof. The examples below stand in a plain room of 40 by 20: roof in row 0, floor in row 17, a wall left and right. A comment says where it differs.

**Options every part takes**

| option         | default         | meaning                                                                                                                                                                                            |
| -------------- | --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`           | from its square | its name in `w` and in a save. Give one to everything that is kept, carried or named by something else. Without it the name follows the square, and an old save forgets the thing once you move it |
| `dx`, `dy`     | 0               | pixels it is moved                                                                                                                                                                                 |
| `when`         | always          | signals it waits for: `'gate'`, `'!gate'`, a list (all of them), `(w, it) => bool`                                                                                                                 |
| `hang`, `free` | false           | on the roof above, or exactly there                                                                                                                                                                |
| `era`, `page`  | everywhere      | the page of the land it is on, see [lands](../lands.md)                                                                                                                                            |

**Signals** belong to a land. `sets: 'gate'` in the burrows is another signal than `sets: 'gate'` in the works; `'works/gate'` is heard everywhere. `style` is `'wood'`, `'iron'`, `'stone'` or `'brass'` and changes only the drawing, unless it says otherwise.

**What a save keeps.** A switch forgets where it stood unless it has `keep: true`. A plate that a crate holds down is up again after loading, because the crate is at home again. So whatever she must not do twice needs `keep: true` on the switch, or an `order`, `all`, `rest`, `cracked` or `door`, which keep by themselves or on request.

**Far away.** What is more than 900 px to the side or 620 px up or down from her stands still. Loads, gates, lifts and other parts that go home do so two seconds after that. A crate on a plate stays there while she is away, a crate on the bare ground does not. `button`, `order`, `all`, `pan`, `walker`, `bob` and `piece` go on everywhere.

**How she does things**

- E takes the nearest thing within 14 px, and of two in one place the load, else what she holds. Down + E lays down what is on her head, also in front of a lever.
- With something on her head she still throws levers, buttons, cords and dials. She cannot turn a valve or hold a rope.
- From a rope she throws levers, buttons, cords and dials within reach, but lifts nothing.
- Running or in the air, E throws a load. To set it down she stands still.
- She weighs 1, and what she carries weighs its own. Under an umbrella in strong or warm air she weighs a quarter.

**Measures you need all the time**

|                                                                                                 | squares                                                                          |
| ----------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| highest ledge above the floor she reaches with a jump, also with a crate or a stone on her head | 3                                                                                |
| … when a crate or a stone lies about to climb on                                                | 4                                                                                |
| … with two crates to put on top of each other, or a barrel                                      | 5                                                                                |
| … with a ball                                                                                   | 6                                                                                |
| wall that stops her for certain                                                                 | 4; 5 with a crate or a stone about, 6 with two crates or a barrel, 7 with a ball |
| gap she jumps, safe                                                                             | 8                                                                                |
| opening for her                                                                                 | 3 high                                                                           |
| … with a crate, stone, jar, lantern, loaf or hatbox                                             | 3 high                                                                           |
| … with a barrel, chair, gnome or roadsign                                                       | 4 high; in a lower one she is stuck until she sets it down                       |

Ledges and walls are counted from the floor she stood on at first, not from the top of the load. The measures are the same as in the table of [her body](../lands.md#her-body), which also has the gaps for every height.

A throw while running lands a loaf or a crate 19 squares on and a stone 12. While jumping it is 26 and 16. Up + E throws a crate 9 squares up and a stone 7.

**Sounds.** Parts call `thud`, `crack`, `creak`, `knock`, `bell`, `pop` and `splash`, and creatures hear them. `lift`, `pan`, `walker`, `bob`, `pendulum` and `wheel` are silent until they get `calls: 'bell'` or `calls: { leaves: 'creak', comes: 'bell' }`, heard `range` px away (320).

## Loads

One thing at a time, on her head. E lifts it and sets it down 17 px in front of her.

What all loads have in common:

- The square is their middle, and they stand on the ground, on a board, a plate, a lift or on each other. Leave the square clear of walls.
- Give each an `id`. Its name for a `rest` is the name of the part (`'crate'`), the sign's is `'sign'`.
- A load left on the ground is back at its place once she has been away. It stays on a plate, on a lift, in a `rest` or afloat, but only a `rest` with `keep` lasts through a save.
- She cannot take a load out of its land. It goes home. Only a `rest` in the other land takes it for good.
- **She cannot push them.** Only the `ball` is pushed, and the `barrel` rolls when she walks into it.
- When a wall closes on a load it moves up to 64 px aside, else it goes home. So nothing she needs can be lost.
- `returns: false` lets it lie wherever it was left, until the game is loaded.

| part       | size  | weight | stands on it | in water | more                                        |
| ---------- | ----- | ------ | ------------ | -------- | ------------------------------------------- |
| `crate`    | 16×16 | 1      | yes          | floats   |                                             |
| `barrel`   | 16×20 | 1      | yes          | floats   | rolls                                       |
| `ball`     | 48×48 | 2      | yes          | sinks    | is pushed and ridden, never lifted          |
| `stone`    | 16×14 | 2      | yes          | sinks    | takes 12 px from her jump, breaks `cracked` |
| `hatbox`   | 16×14 | 1      | no           | sinks    | a hedgehog sleeps in it                     |
| `chair`    | 14×20 | 1      | on its seat  | floats   |                                             |
| `gnome`    | 12×20 | 1      | no           | sinks    | turns to her when she looks away            |
| `jar`      | 12×14 | 0.5    | no           | sinks    | breaks                                      |
| `lantern`  | 12×12 | 0.5    | no           | goes out | light                                       |
| `loaf`     | 16×9  | 0.5    | no           | floats   | warm air lifts it                           |
| `roadsign` | 16×21 | 1      | no           | sinks    | points home                                 |

**Which one to take.** A `crate` to climb on and to weigh 1. A `stone` where she alone must not be enough, and to break things. A `jar`, `lantern` or `loaf` for scales finer than 1. `load` for anything that belongs to your land.

### `load`

`parts/loads/load.js`. The general thing to carry, for one that looks and does as your land needs it. All others on this list are made with it.

| option                               | default    | meaning                                                                                        |
| ------------------------------------ | ---------- | ---------------------------------------------------------------------------------------------- |
| `name`                               | needed     | what `rest({ takes })` and others know it by                                                   |
| `w`, `h`                             | needed     | pixels; an odd width is rounded up. Over 16 wide or 16 high it does not go everywhere she does |
| `paint(b, w, h)`                     | needed     | draws it once, (0, 0) is its upper left corner. A list gives poses, `it.pose` chooses          |
| `live(it, b, w, t, x, y)`            |            | draws what moves on it, (x, y) is the middle of its foot                                       |
| `weight`                             | 1          | from 2 on she jumps lower and sinks, but runs as fast as ever                                  |
| `floats`, `solid`, `breaks`, `rolls` | false      | swims; can be stood on; goes to pieces when it lands hard; rolls                               |
| `seat`                               | 0          | with `solid`: only so many pixels from the ground carry her                                    |
| `rides`, `pace`                      | false, 90  | with `rolls` and `solid`: she stays on top and rolls it, px/s                                  |
| `lifts`                              | true       | false is too large for her head                                                                |
| `stacks`, `nest`, `n`                | 1, 0, 1    | how many go on top of each other, how deep in px, how many it begins with                      |
| `shards`, `holds`                    |            | colours of the pieces; a thing that falls out when it breaks                                   |
| `slides`                             | `'scrape'` | how it sounds when it slides along; what rolls rumbles by itself                               |
| `returns`                            | true       | goes home when it was left                                                                     |
| `turned`                             | false      | it falls upwards                                                                               |
| `onLand(it, w, speed)`               |            | whenever it comes down                                                                         |

It also takes the hooks of a kind: `start, step, light, cold, kindle, hear, touch, over, near, landed, bumped`.

```js
at(
  8,
  16,
  load({
    id: 'pot',
    name: 'pot',
    w: 14,
    h: 12,
    breaks: true,
    paint: (b, w, h) => b.d('#c75b55', 0, 0, w, h),
  }),
)
```

It breaks from 285 px/s on: a fall of about three squares, or any throw. From code, `w.turn(it, on)` turns it over, `hand(w, it, x, y)` puts it down somewhere, `lay(w, it, on, x)` lays it on a thing, on top of it unless a `y` follows, also while both are asleep (a load that a save finds on a bough or a raft), `holderOf(it)` says which `rest` has it. `entrust(w, it, holder)` and `release(w, it)` give it to a holder and take it out again, and that switches what the holder `sets`: whoever only carries it for a while is a holder of its own, any thing whose kind has `seat(it, load) => [x, y]`, without `sets`.

### `crate`

`parts/loads/crate.js`. A wooden box: a step, a weight of 1, a raft.

```js
const things = [at(8, 16, crate({ id: 'box' })), at(9, 16, crate({ id: 'box2' }))]
```

It has no options of its own. Two on top of each other are a step of two squares. A jump from one reaches a ledge of 4, from the upper one of two 5. It stops a `draft` when it stands on its mouth and holds a `gate` open. It does not break anything. A wall that shall stop her is 5 high where a crate is about, 6 where there are two.

### `barrel`

`parts/loads/barrel.js`. Like a crate, but it rolls away when she walks into it, on level ground for 20 squares and more, and downhill by itself. Hard to stand on, good for sending over a plate or down a slope. No options of its own.

```js
at(8, 16, barrel({ id: 'barrel' }))
```

It does not stay on a plate that it rolls over. Set down by hand it stands still.

### `ball`

`parts/loads/ball.js`. A ball three squares high that she pushes by walking and rides by standing on it: then it rolls the way she walks. It weighs 2.

| option | default   | meaning                          |
| ------ | --------- | -------------------------------- |
| `look` | `'paper'` | `'paper'`, `'stone'` or `'moon'` |
| `wide` | 48        | its size in pixels               |
| `pace` | 90        | px/s under her feet              |

```js
const things = [at(8, 16, ball({ id: 'ball' })), at(24, 16, plate({ sets: 'open', weight: 2 }))]
```

Its square is the middle, and it needs three free squares in width and height. She reaches a ledge of 6 from it. It does not pass an opening of 3 squares; make it 4. It cannot be lifted, and nothing brings it back out of a pit until it goes home.

### `stone`

`parts/loads/stone.js`. A squared stone that weighs 2. She runs as fast with it, jumps lower (gaps of 7 instead of 8) and goes to the bottom in water. No options of its own.

```js
const things = [at(8, 16, stone({ id: 'stone' })), at(14, 16, plate({ sets: 'open', weight: 2 }))]
```

Thrown at a `cracked` wall or carried onto a `cracked` floor it breaks it. Set down beside a cracked wall it does nothing.

### `hatbox`

`parts/loads/hatbox.js`. A round box with a hedgehog asleep in it. A sound near it, or a hard landing, wakes it for two or three seconds: so long `it.awake` is above 0 and it looks out. No options of its own.

```js
at(8, 16, hatbox({ id: 'hatbox' }))
```

Use `(load) => load.what === 'hatbox' && load.awake` in `takes` for a rest that takes it only awake.

### `chair`

`parts/loads/chair.js`. A chair. She stands on its seat, 11 px up. A person of [life](life.md) with `act: 'sit'` sits on it by its `id`.

| option | default | meaning                                         |
| ------ | ------- | ----------------------------------------------- |
| `left` | false   | its back is on the right, she looks to the left |

```js
at(8, 16, chair({ id: 'chair', left: true }))
```

As a step it is worth nothing: a jump from it reaches 3, as from the ground.

### `gnome`

`parts/loads/gnome.js`. A garden gnome that faces her whenever she comes back into view. No options of its own.

```js
at(8, 16, gnome({ id: 'gnome' }))
```

### `jar`

`parts/loads/jar.js`. A preserving jar. Set down it is whole, thrown or dropped it breaks, calls `crack` and spills.

| option   | default | meaning                                                                                |
| -------- | ------- | -------------------------------------------------------------------------------------- |
| `filled` | `'jam'` | `'jam'`, `'moss'`, `'honey'` or `'dusk'` (glows)                                       |
| `holds`  |         | a thing that lies there once it is broken, for example `holds: loaf({ id: 'inside' })` |

```js
at(8, 16, jar({ id: 'jam', filled: 'jam' }))
```

The broken one is whole again at its place after she was away. So never hide something in it that exists only once, unless what it holds is kept by itself.

### `lantern`

`parts/loads/lantern.js`. A lantern that lights the room from her head, from a hook or from the ground.

| option   | default | meaning                      |
| -------- | ------- | ---------------------------- |
| `lit`    | true    | false: it waits for a flame  |
| `radius` | 92      | how far it lights, in pixels |

```js
at(8, 16, lantern({ id: 'lantern', lit: false }))
```

A burning stick, a fire or a brazier lights it. Water puts it out. Its light counts for `w.lit`, so it also wakes or frightens what looks for light. Lamps that hang are in [water-light-sky](water-light-sky.md).

### `loaf`

`parts/loads/loaf.js`. A loaf of bread, light enough for every draught: over a `draft` with `power: 110` it hovers about 8 squares up. Two loaves weigh as much as a crate. No options of its own.

```js
at(8, 16, loaf({ id: 'loaf' }))
```

### `roadsign`

`parts/loads/roadsign.js`. A signpost that always points towards home, wherever she carries it.

| option   | default | meaning                                           |
| -------- | ------- | ------------------------------------------------- |
| `points` | null    | a world `x` it points to instead of its own place |

```js
at(8, 16, roadsign({ id: 'sign' }))
```

A `rest` knows it as `'sign'`, not as `'roadsign'`.

### `rest`

`parts/loads/rest.js`. A place that waits for one load and says so. Its shape shows what is missing.

| option                | default   | meaning                                                               |
| --------------------- | --------- | --------------------------------------------------------------------- |
| `takes`               | needed    | the name of a load, its `id`, a list of those, or `(load, w) => bool` |
| `sets`                |           | the signal that is on while it is there                               |
| `keep`                | false     | it stays for good, also in the save                                   |
| `back`                | false     | with `keep`: she may take it again                                    |
| `look`                | `'niche'` | see below                                                             |
| `turned`              | false     | stands on its head and takes only what falls upwards                  |
| `onTake(it, w, load)` |           | called when something is put there                                    |

| `look`       | pixels | where                                            |
| ------------ | ------ | ------------------------------------------------ |
| `'niche'`    | 32×34  | on the wall: its square is where the load stands |
| `'shelf'`    | 34×22  | on the wall, the same                            |
| `'hook'`     | 20×32  | on the wall, the load hangs in it                |
| `'pedestal'` | 28×22  | on the ground                                    |
| `'hands'`    | 28×36  | on the ground, a statue                          |

On the wall means: it stays exactly in the square you give it, nothing has to be below. She has to come within 16 px, so not more than two squares above the floor.

```js
const things = [
  at(8, 16, lantern({ id: 'lantern' })),
  at(16, 16, rest({ id: 'shrine', takes: 'lantern', sets: 'open', keep: true, look: 'pedestal' })),
]
```

E puts it there when she stands before it with the right load. Thrown at it, it falls to the ground. `keep` needs an `id` on the rest and on the load. With `keep` and without `back` the load is gone from the game: do not let it take the only stone of a room that needs the stone twice. To name one load and not every crate, give its `id` in `takes`.

`plate` or `rest`? A plate asks for weight and takes her too. A rest asks for one certain thing and can keep it.

## Switches

All of them stand on the ground with their middle in the square, unless it says otherwise. A switch with `keep: true` stays as it is after its first use, and a save remembers it: give it an `id`.

| she has to                                             | take            |
| ------------------------------------------------------ | --------------- |
| do it once, or switch it to and fro                    | `lever`         |
| be quick afterwards                                    | `button`        |
| do it while hanging, jumping or from a deck in the air | `cord`          |
| leave something behind, or stand still                 | `plate`         |
| stay there for a while                                 | `valve`         |
| know something                                         | `dial`, `order` |

### `lever`

`parts/switches/lever.js`. E throws it over, and its signal is on or off. All levers with the same signal move together, so one on each side of a gate is enough to never lock her in.

| option  | default  | meaning               |
| ------- | -------- | --------------------- |
| `sets`  | needed   | the signal            |
| `keep`  | false    | thrown once, for good |
| `style` | `'iron'` | its foot              |

```js
const things = [at(8, 16, lever({ sets: 'open' })), at(28, 16, lever({ sets: 'open' }))]
```

To begin with an open gate, write `when: '!name'` on the gate. Not closer than two squares to another lever, or E takes the wrong one.

### `button`

`parts/switches/button.js`. A button on a post. Its signal is on for some seconds, its clock ticks faster at the end. Pushing it again fills it up.

| option    | default   | meaning           |
| --------- | --------- | ----------------- |
| `sets`    | needed    | the signal        |
| `seconds` | 6         | how long          |
| `keep`    | false     | stays in for good |
| `style`   | `'brass'` |                   |

```js
at(8, 16, button({ sets: 'open', seconds: 4 }))
```

She runs 12 squares a second. A gate three squares high takes about a second to open, so a run of 20 squares with `seconds: 3` is easy and 30 squares is close. The option is `seconds`; anything else, such as `hold`, is silently ignored.

### `cord`

`parts/switches/cord.js`. A cord with a handle. She pulls it with E or by jumping at it, and each pull turns its signal over. Its square is the one under the roof.

| option    | default  | meaning                                   |
| --------- | -------- | ----------------------------------------- |
| `sets`    | needed   | the signal                                |
| `long`    | 2        | squares from the roof to its end          |
| `seconds` | 0        | turns itself off after that long; 0 never |
| `keep`    | false    | one pull, for good                        |
| `style`   | `'wood'` |                                           |

```js
at(8, 1, cord({ sets: 'open', long: 14 }))
```

From the ground she reaches it if its end is not more than 3 squares above the floor. With more, only a jump gets it.

### `plate`

`parts/switches/plate.js`. A plate that is down while enough rests on it: she, what she carries, loads, or anything that stands on something standing there.

| option   | default   | meaning                                                                          |
| -------- | --------- | -------------------------------------------------------------------------------- |
| `sets`   | needed    | the signal                                                                       |
| `weight` | 1         | how much it takes, also 0.5                                                      |
| `most`   | no limit  | with more than this it is off again                                              |
| `over`   |           | a signal that is on while there is too much                                      |
| `dial`   | by itself | a hand shows the weight; there if `most` is given or `weight` is no whole number |
| `keep`   | false     | stays down for good                                                              |
| `wide`   | 2         | squares                                                                          |
| `style`  | `'brass'` |                                                                                  |

```js
const things = [at(12, 16, plate({ sets: 'open', weight: 1 })), at(6, 16, crate({ id: 'box' }))]
```

With `wide: 2` its square is the left one of the two. It has to lie on level ground made of `=`, `%` or `+`. Not on a lift, in front of a door she has to stop at, or where a `belt` ends in a gap. With `weight: 2` she needs the stone, or a crate on it and herself. The gate then shuts when she leaves unless you add `keep`.

### `valve`

`parts/switches/valve.js`. A wheel she turns by holding E, or with left and right once she has it. The signal comes when it is fully open and goes when she turns it back. Half turned it stays half turned.

| option  | default   | meaning                            |
| ------- | --------- | ---------------------------------- |
| `sets`  | needed    | the signal                         |
| `turns` | 2         | about this many seconds of turning |
| `keep`  | false     | stays open for good                |
| `style` | `'brass'` |                                    |

```js
at(8, 16, valve({ sets: 'open', turns: 2, keep: true }))
```

It needs both hands, so she cannot turn it with a load on her head. `it.open` between 0 and 1 moves something along with it.

### `dial`

`parts/switches/dial.js`. A drum with pictures behind a window. Each E turns it to the next.

| option  | default                                          | meaning                                                |
| ------- | ------------------------------------------------ | ------------------------------------------------------ |
| `name`  | needed                                           | a signal that carries the name of the picture it shows |
| `faces` | `['sun', 'moon', 'leaf', 'fish', 'key', 'bird']` | its pictures                                           |
| `right` |                                                  | the picture that turns `sets` on                       |
| `sets`  |                                                  | the signal                                             |
| `first` | the first of `faces`                             | what it shows at the beginning                         |
| `keep`  | false                                            | locks once it is right                                 |
| `style` | `'brass'`                                        |                                                        |

```js
at(8, 16, dial({ name: 'shows', right: 'fish', sets: 'open', keep: true }))
```

For several dials give each its own `sets` and join them with `all`. Without `keep` it goes back to `first` after loading.

### `picture`

`parts/switches/pictures.js`. `picture(b, name, x, y, tone, shade)` draws one of the pictures of the dials, 11 px large with its middle at x, y, in the `paint` of anything. For clues on walls. `pictures` lists the names: sun, moon, star, drop, flame, leaf, fish, bird, key, bell, eye, hill, house, tree, snail, square. The recipe [three dials](#three-dials-and-their-clue) shows how.

### `order`

`parts/switches/logic.js`. Waits for signals in the right order. A row of lamps on the wall shows how many are right. A wrong one puts them all out and turns the signals off again, so the switches go back, those with `keep` too. After loading it counts the kept ones at the head of the list, and she goes on from there.

| option  | default  | meaning                                    |
| ------- | -------- | ------------------------------------------ |
| `sets`  | needed   | the signal                                 |
| `of`    | needed   | the signals in their order, each only once |
| `keep`  | true     | solved for good                            |
| `style` | `'iron'` |                                            |

```js
const things = [
  at(6, 16, button({ sets: 'low' })),
  at(10, 16, button({ sets: 'high' })),
  at(8, 13, order({ sets: 'open', of: ['high', 'low'] })),
]
```

Its square is the middle of the lamps and lies on the back wall. A plate she still stands on when the order was wrong has to be left and stepped on again. A button that runs out by itself does no harm.

### `all`

`parts/switches/logic.js`. Turns one signal on while others hold. Nothing of it can be seen, any square will do.

| option | default | meaning                                                               |
| ------ | ------- | --------------------------------------------------------------------- |
| `sets` | needed  | the signal                                                            |
| `when` | needed  | a signal, a list, `'!name'` for one that is off, or `(w, it) => bool` |
| `keep` | false   | once is enough, for good                                              |

```js
const things = [
  at(6, 16, lever({ sets: 'left' })),
  at(10, 16, lever({ sets: 'right' })),
  at(0, 0, all({ sets: 'open', when: ['left', '!right'] })),
]
```

One gate alone needs no `all`: `gate({ when: ['left', '!right'] })` does the same. Take it when several things wait for the same or when it has to be kept.

### `wire`

`parts/switches/wire.js`. Shows what belongs to what: a line along the back wall that fills with light while its signal is on.

| option | default   | meaning                                                             |
| ------ | --------- | ------------------------------------------------------------------- |
| `path` | needed    | squares counted from its own, right and down: `[[0, -5], [12, -5]]` |
| `when` | needed    | the signal                                                          |
| `look` | `'cable'` | `'cable'`, `'pipe'`, `'rope'`                                       |

```js
const things = [
  at(8, 16, lever({ sets: 'open' })),
  at(
    8,
    15,
    wire({
      when: 'open',
      path: [
        [0, -5],
        [12, -5],
      ],
    }),
  ),
]
```

Every stretch has to be level or upright, a slanting one throws an error. It lies behind everything and stops nothing. Without it hardly anybody finds out what a lever two rooms away has done.

## Gates

### `gate`

`parts/gates/gate.js`. A gate that slides away while its signal is on. It never squeezes anybody: she or a load below it holds it open. Its square is the floor of the opening.

| option  | default  | meaning                                |
| ------- | -------- | -------------------------------------- |
| `when`  | always   | the signal; without one it stands open |
| `tall`  | 3        | squares, as high as the opening        |
| `from`  | `'roof'` | where it goes: `'roof'` or `'floor'`   |
| `style` | `'iron'` | bars, planks, a slab, plates           |

```js
// A wall in column 20 with an opening three squares high: rows 14 to 16.
const things = [at(10, 16, lever({ sets: 'open' })), at(20, 16, gate({ when: 'open' }))]
```

It needs solid squares right above the opening, or she jumps over it. Three squares take 0.9 s to open and 0.6 s to shut. With `from: 'floor'` she walks over it when it is open. It cannot lie level: that is a `hatch`.

### `door`

`parts/gates/door.js`. A door she opens with E. Its square is the floor of the opening.

| option    | default  | meaning                                                                       |
| --------- | -------- | ----------------------------------------------------------------------------- |
| `side`    |          | `'left'` or `'right'`: it opens only from there, and then for good            |
| `when`    |          | a signal without which it is locked                                           |
| `keep`    | true     | stays open; with `false` she can shut it again                                |
| `tall`    | 3        | squares                                                                       |
| `loose`   | false    | hangs aslant by one hinge and gives way when she walks or crawls against it   |
| `style`   | `'wood'` |                                                                               |
| `replies` |          | `'answers'` three knocks with three, or `'opens'` to them and to nothing else |
| `code`    | 3        | another number of knocks                                                      |
| `sets`    |          | a signal, kept, once it has replied                                           |

```js
at(20, 16, door({ id: 'way-home', side: 'right' }))
```

With a `side` it is the way back from a place she has reached the hard way. E at a locked door knocks at it, Down + E knocks at any. Where she is on her knees because there is no room to stand, E opens it as it does everywhere: a crawl may end at a door with `tall: 2`.

`gate` or `door`? A door is opened by her, where it stands. A gate is opened by something else.

### `hatch`

`parts/gates/hatch.js`. Two flaps in a floor that fall open while the signal is on. **Its square is one of the floor itself**, the middle one or the one left of the middle, and all squares it covers have to be open in the map.

| option  | default  | meaning                                                                                                                                                                                                                                                                      |
| ------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `when`  | always   | the signal                                                                                                                                                                                                                                                                   |
| `wide`  | 2        | squares                                                                                                                                                                                                                                                                      |
| `style` | `'wood'` |                                                                                                                                                                                                                                                                              |
| `opens` | none     | she opens it herself, for good: `'above'` with E when she stands on it (a ring lies on it), `'below'` with her head when she jumps or climbs up under it (a bolt lies there), or `'both'`. Give it an `id`; it keeps what it `sets`. With `when` the signal opens it as well |

```js
// The floor is open at columns 12 and 13, row 17.
const things = [at(8, 16, lever({ sets: 'open' })), at(12, 17, hatch({ when: 'open' }))]
```

Whatever lies on it falls. Is the floor thicker than one square, leave the squares below open too. It does not close while somebody is in it. The camera takes a look when it opens out of her sight, never when it shuts. For a way back that is a shortcut from then on: `hatch({ id: 'cellar-flap', opens: 'below' })`, under it a rope or a floor two squares down.

### `coil`

`parts/gates/coil.js`. A rope that is still rolled up. Kicked over the edge it hangs there for good and is a way up as well as down: the shortcut one opens from above. Prefer stairs or a door where there would be some.

| option   | default     | meaning                                                                                                                               |
| -------- | ----------- | ------------------------------------------------------------------------------------------------------------------------------------- |
| `id`     | needed      | it stays down in the save                                                                                                             |
| `long`   | needed      | squares it reaches down below the floor of its square; with `hook` below the roof                                                     |
| `beside` | 0           | 1 or -1: it hangs one square to the right or left, over the edge of the ground it lies on. 0 goes down through boards, tied to a post |
| `hook`   | false       | it hangs rolled up under the roof over its square, out of reach, and waits for `when`                                                 |
| `when`   | none        | it comes down by itself; without `hook` E does it before that                                                                         |
| `sets`   | none        | a signal, kept                                                                                                                        |
| `tone`   | `'#d48a59'` | the colour of the rope                                                                                                                |

```js
// The ground ends after column 12, and the cellar lies seven squares below.
at(12, 9, coil({ id: 'cellar-rope', long: 6, beside: 1 }))
```

```js
// It hangs in the shaft and falls when somebody above has been met.
at(30, 2, coil({ id: 'shaft-rope', long: 12, hook: true, when: 'friend' }))
```

Let it end one or two squares above the floor. With `beside` she climbs to its upper end and steps over onto the edge with the arrow key; through boards she comes to stand on them by herself.

### `cracked`

`parts/gates/cracked.js`. A weak place in a wall or a floor, broken for good by something heavy. Lighter things make it trickle, so she sees that it is weak. Its square is the middle of its lowest row. The squares it covers have to be open in the map.

| option   | default   | meaning                                                      |
| -------- | --------- | ------------------------------------------------------------ |
| `w`, `h` | 1, 3      | squares                                                      |
| `by`     | 2         | the weight it takes. With 1 a hard landing of hers is enough |
| `style`  | `'stone'` |                                                              |

```js
const things = [at(8, 16, stone({ id: 'stone' })), at(20, 16, cracked({ id: 'weak-wall', h: 3 }))]
```

A stone thrown while running breaks a wall, a stone carried over a floor breaks the floor. A crate never does with `by: 2`. She breaks a floor with `by: 1` by falling on it from about three squares. The stone lies in the opening afterwards. `smash(w, it)` from the same file breaks it from code.

### `knockable`

`parts/gates/knocks.js`. Something painted by the land that she can knock at: a wardrobe, the side of a coach. It draws nothing itself.

| option    | default | meaning                                                                                       |
| --------- | ------- | --------------------------------------------------------------------------------------------- |
| `replies` | false   | it answers; without it only the general rule for polite knocks holds, and that is hardly ever |
| `code`    | 3       | how many knocks it wants                                                                      |
| `sets`    |         | a signal, kept, once it has answered                                                          |
| `tall`    | 3       | squares, where the key to press is shown                                                      |

```js
at(12, 16, knockable({ id: 'wardrobe', replies: true, sets: 'answered' }))
```

The knocks are counted 0.85 s after the last one.

### `weatherDoor`

`parts/gates/weatherdoor.js`. A stone door with two carved heads that opens when it has rained, snowed or blown for a second. From the inner side it opens for whoever comes near. It is three squares wide and four high, and its square is the middle of its foot.

| option   | default   | meaning                                                            |
| -------- | --------- | ------------------------------------------------------------------ |
| `sky`    | needed    | `'rain'`, `'snow'`, `'wind'`, `'fog'`, `'storm'`, `'stars'`        |
| `inside` | `'right'` | the side from which it always opens                                |
| `lies`   | false     | it lies in a floor, three squares wide, inside is below            |
| `sets`   |           | a signal, kept once it has opened; not one that begins with `sky:` |
| `also`   |           | a second signal that opens it                                      |

```js
at(20, 16, weatherDoor({ sky: 'rain', inside: 'right', also: 'open' }))
```

Who makes the weather is in [water-light-sky](water-light-sky.md). Its opening has to be 3 wide and 4 high with rock above.

## What carries her

| what it does                                    | take                                |
| ----------------------------------------------- | ----------------------------------- |
| goes from here to there                         | `lift`                              |
| goes up or down by what lies on it              | `pan`                               |
| goes while she stands still, or where she leans | `walker`                            |
| goes round                                      | `wheel`                             |
| swings by itself, she waits for the moment      | `pendulum`                          |
| swings and she drives it, standing on it        | `bob`                               |
| swings and she drives it, hanging from it       | `swing`, or a `ring` with her cable |
| anything else, any shape, with things on it     | `piece`                             |

`pan`, `walker` and `bob` are made of a `piece`. They take its `map`, `things`, `chains`, `back`, `window` and `blocked` as well, and like it they carry whatever stands on them.

### `lift`

`parts/movers/lift.js`. A platform on a path. It stops before it would squeeze anybody. Its square is the one its deck fills at home, in the middle: in a hollow one square deep it lies level with the floor.

| option  | default                          | meaning                                                                                            |
| ------- | -------------------------------- | -------------------------------------------------------------------------------------------------- |
| `path`  | needed                           | squares counted from home, right and down: `[[0, -6]]`, or several points                          |
| `when`  |                                  | goes to the far end while it is on, and back when it is off                                        |
| `wait`  |                                  | goes to and fro by itself and waits so many seconds at each end; with `when` only while that is on |
| `wide`  | 3                                | squares                                                                                            |
| `speed` | 72                               | px/s, at most 110                                                                                  |
| `on`    | `'ropes'` upright, else `'rail'` | `'ropes'`, `'screw'`, `'rail'`                                                                     |
| `style` | `'wood'`                         |                                                                                                    |
| `calls` |                                  | sounds, see above                                                                                  |

With neither `when` nor `wait` it leaves when she steps on and comes when she walks up to its other end. That is enough for most rooms.

```js
// The floor is open at columns 11 to 13, row 17: the deck lies level with it.
at(12, 17, lift({ path: [[0, -6]] }))
```

It returns a list of things: `at` and the `things` of a room take that as it is, `[...lift()]` is not needed. Not in a `piece`. A shaft has to be as wide as the deck, with three free squares above the deck at the top. After loading it stands at the end its signal says.

### `pan`

`parts/movers/pan.js`. A floor on chains that weighs what is on it. With less than it can lift it goes up, with more it sinks, with exactly as much it stays where it is. Its square is the middle of its lowest row, where it begins.

| option           | default  | meaning                                                       |
| ---------------- | -------- | ------------------------------------------------------------- |
| `lift`           | 2        | the weight at which it stands still, also `(it, w) => number` |
| `rise`, `sink`   | 6, 0     | squares it goes from there                                    |
| `pace`           | 60       | px/s                                                          |
| `wait`           | 0        | seconds before it makes up its mind                           |
| `drag`           | 0.4      | seconds until it has its full speed                           |
| `raise`, `lower` |          | signals that pull it to an end, whatever is on it             |
| `top`, `bottom`  |          | signals that are on while it is there                         |
| `beads`          | true     | shows on its edge how much it lifts                           |
| `wide` or `map`  | 3        | a plain deck, or one of any shape                             |
| `chains`         | the ends | columns it hangs from, `null` for none                        |
| `style`, `calls` | `'wood'` |                                                               |

```js
const things = [at(12, 16, pan({ id: 'scale', lift: 1.5, rise: 6 })), at(6, 16, crate({ id: 'box' }))]
```

**Empty it weighs nothing and goes up at once.** So she finds it at the top, unless something lies on it or `lower` holds it down. `rise: 0, sink: 6, lift: 0.5` makes one that waits above and sinks under her. If she has to get on from below, add a cord as in the recipe [a pan as a scale](#a-pan-as-a-scale). `lift: 1.5` takes her but not her with a crate, `lift: 2.5` takes both but not her with a stone.

### `walker`

`parts/movers/walker.js`. A floor that goes only as she behaves. Its square is the middle of its lowest row.

| option          | default          | meaning                                                                                                               |
| --------------- | ---------------- | --------------------------------------------------------------------------------------------------------------------- |
| `by`            | `'still'`        | `'still'`: goes along `path` while she stands still. `'lean'`: goes to the side she stands on, faster the farther out |
| `path`          | `[[12, 0]]`      | for `'still'`: squares from home, right and down                                                                      |
| `wait`          | 3                | for `'still'`: seconds at each end                                                                                    |
| `field`         |                  | for `'lean'`: squares it may go from home, `[left, up, right, down]`                                                  |
| `sink`          | 0                | for `'lean'`: px/s it goes down under her                                                                             |
| `pace`          | 64, leaning 120  | px/s                                                                                                                  |
| `after`         | 0.6, leaning 0.5 | seconds until it believes her                                                                                         |
| `back`          |                  | brings it home: the name of a sound it hears (`'bell'`), or seconds after she has left                                |
| `dots`          |                  | a colour for a dotted line along its way                                                                              |
| `wide` or `map` | 3                |                                                                                                                       |
| `draw`          |                  | paints what carries it: legs, balloons. It draws only the deck                                                        |

```js
at(8, 14, walker({ id: 'slab', by: 'still', path: [[12, 0]], back: 4 }))
```

Give it a `back`, or she loses it at the far end once she has jumped off. Nothing of it can be seen that holds it up: paint something with `draw` or hang it on `chains`.

### `swing`

`parts/movers/swing.js`. A rope with a knot. She catches it in a jump or with E, left and right drive it, Jump leaps off with all its speed, Down lets go. Its square is the one under the roof.

| option  | default  | meaning                           |
| ------- | -------- | --------------------------------- |
| `long`  | 5        | squares from the roof to the knot |
| `style` | `'wood'` | hemp, or a chain with `'iron'`    |

A floor to stand on is a [`bob`](#bob).

```js
at(12, 1, swing({ long: 12 }))
```

| `long` | leap she gets out of it, in squares, back at the same height |
| ------ | ------------------------------------------------------------ |
| 4      | 10                                                           |
| 5      | 11 at once, 14 after swinging up                             |
| 7      | 14 to 20                                                     |
| 9      | 17 to 26                                                     |

Leave three squares below the knot. From the floor she catches it if the knot is not more than 5 squares up. It swings as far to each side as it is long, so keep rock out of that circle. She cannot hold on with a load on her head.

### `bob`

`parts/movers/bob.js`. A floor at the end of a long rod. A key along its motion makes it swing wider, against it narrower. Its square is the one under the roof.

| option          | default   | meaning                                                               |
| --------------- | --------- | --------------------------------------------------------------------- |
| `long`          | 11        | squares from the roof to its upper edge                               |
| `period`        | 3.4       | seconds to and fro                                                    |
| `most`          | 53        | degrees to each side                                                  |
| `push`          | 6         | degrees that a whole swing with the right key adds                    |
| `by`            | `'her'`   | `'clock'`: it swings by itself, then `when` and `phase` (0 to 1) hold |
| `wide` or `map` | 3         |                                                                       |
| `rails`         | see below | true or false: a low rail at both ends of a plain deck                |
| `boards`        | false     | she jumps up through a plain deck                                     |
| `held`          | true      | false if the land paints what holds it                                |
| `calls`         |           | a sound each time it turns round                                      |

```js
at(16, 1, bob({ id: 'boat', long: 13, map: ['=:::=', '====='] }))
```

**A plain deck that she drives has a low rail at both ends, and one of your own needs them in its `map`, as in the example.** Without, the same keys walk her off it before it has begun to swing. With rails she leans against one and drives it. It takes about ten seconds to 30 degrees with `push: 6`. Set `push: 12` if she does it often. When it knocks against rock it turns round there.

### `pendulum`

`parts/movers/pendulum.js`. A platform that swings by itself: a [`bob`](#bob) that a clock drives, and it takes everything that takes. She jumps up through it. Its square is the one under the roof.

| option  | default   | meaning                                                                                                       |
| ------- | --------- | ------------------------------------------------------------------------------------------------------------- |
| `long`  | 7         | squares from the roof to the deck; also sets the time to and fro: 5 takes 3.1 s, 7 takes 3.7 s, 9 takes 4.1 s |
| `wide`  | 3         | squares                                                                                                       |
| `swing` | 4         | squares to each side                                                                                          |
| `phase` | 0         | where it begins, 0 to 1. Two beside each other: 0 and 0.5                                                     |
| `when`  | always    | without the signal it comes to rest                                                                           |
| `style` | `'brass'` |                                                                                                               |
| `calls` |           | a sound each time it turns round                                                                              |

```js
at(16, 1, pendulum({ long: 13, swing: 4 }))
```

The deck may be 3 squares above the floor and no more, if she should get on from there.

### `wheel`

`parts/movers/wheel.js`. A wheel that turns slowly, with platforms that stay level. Its square is the axle. She jumps up through a platform. Whoever does not fit under a roof is left behind.

| option              | default  | meaning                                                                                                     |
| ------------------- | -------- | ----------------------------------------------------------------------------------------------------------- |
| `radius`            | 5        | squares from the axle to the platforms                                                                      |
| `arms`              | 4        | how many platforms                                                                                          |
| `seats`             |          | instead of `arms`: `[{ at, far, wide }]`, where on the turn (0 is right, 0.25 below), how far out, how wide |
| `period`            | 18       | seconds for one turn, negative to the left, also `(it, w) => seconds`                                       |
| `when`              | always   | the signal it turns for                                                                                     |
| `stop`, `wait`      | none, 0  | where on the turn a seat waits, and how many seconds                                                        |
| `then(w, it, seat)` |          | when one has come there                                                                                     |
| `angle(w, it)`      |          | how far it is turned, in turns, if you want to turn it yourself                                             |
| `begin`             | 0        | how far it is turned at first                                                                               |
| `wide`              | 2        | squares of a platform                                                                                       |
| `rim`, `legs`       | true     | false leaves them out                                                                                       |
| `style`, `calls`    | `'wood'` |                                                                                                             |

```js
at(16, 10, wheel({ radius: 5, arms: 4, period: 18 }))
```

Leave `radius + 1` squares free below the axle and `radius + 4` above it. If the lowest platform hangs one square above the floor she gets on with a jump. Its platforms are things of their own, called `id:0`, `id:1` and so on.

### `seesaw`

`parts/movers/seesaw.js`. A plank on a stone. The heavier end goes down, and a heavy landing on one end throws whoever stands on the other. Its square is the middle, on level ground.

| option  | default  | meaning                                    |
| ------- | -------- | ------------------------------------------ |
| `wide`  | 7        | squares, an odd number                     |
| `side`  | -1       | which end is down at first, -1 is the left |
| `style` | `'wood'` |                                            |

```js
const things = [at(12, 16, seesaw({ wide: 7, side: -1 })), at(6, 16, stone({ id: 'stone' }))]
```

A stone that falls three squares or more on the raised end throws her 9 to 14 squares up, a stone set down gently does not throw at all. The raised end is 2 squares high. Leave two free squares beyond each end. See the recipe [thrown by a seesaw](#thrown-by-a-seesaw).

### `spring`

`parts/movers/spring.js`. Bounces her each time she lands on it. She can walk past in front of it and has to jump on. Down sits her on it. Its square is the middle of its foot.

| option              | default        | meaning                                      |
| ------------------- | -------------- | -------------------------------------------- |
| `power`             | 6              | squares it throws her, counted from its top  |
| `look`              | `'mushroom'`   | see below                                    |
| `note`, `voice`     | none, `'bell'` | a step of the scale it sounds, and with what |
| `then(w, it, body)` |                | when it has thrown somebody                  |

| `look`       | pixels, wide × high |
| ------------ | ------------------- |
| `'mushroom'` | 44×26               |
| `'drum'`     | 40×20               |
| `'coil'`     | 34×24               |
| `'mattress'` | 52×14               |

```js
at(10, 16, spring({ power: 8 }))
```

It throws a crate a little lower and a stone only 3.6 squares with `power: 6`. To let her come up through a floor, put boards (`-`) in it above the spring.

### `crumble`

`parts/movers/crumble.js`. Boards that shake when something steps on them, fall, and come back. Its square is the middle one, and she walks on the **upper line** of that square. The squares are open in the map.

| option  | default          | meaning                                                           |
| ------- | ---------------- | ----------------------------------------------------------------- |
| `wide`  | 3                | squares                                                           |
| `by`    | `'load'`         | `'landed'`: bears whoever walks, breaks when somebody lands on it |
| `force` | 200              | with `'landed'`: how hard, px/s. 200 is a small jump              |
| `after` | 0.6, landed 0.12 | seconds until they fall                                           |
| `back`  | 4                | seconds until they are back, 0 for never                          |
| `style` | `'wood'`         | she cannot jump up through `'stone'`                              |

```js
at(14, 14, crumble({ wide: 4 }))
```

They do not come back while she or a load is where they were. Three squares or less above a floor her head is in their place when she stands below, and she waits for them in vain. Leave more room. Its squares go to pieces on the ground below. Not in a `piece`.

### `icicles`

`parts/movers/icicles.js`. A curtain of ice. It stops whoever walks slowly and breaks when she runs or jumps into it, or when something is thrown at it. Its square is the middle one under the roof.

| option         | default | meaning                                                        |
| -------------- | ------- | -------------------------------------------------------------- |
| `wide`, `long` | 2, 4    | squares                                                        |
| `force`        | 150     | px/s it takes. She runs 196, whatever she has on her head      |
| `back`         | 0       | seconds until it has grown again; 0: broken for good, and kept |

```js
// The roof hangs down to row 12 above it.
at(14, 13, icicles({ id: 'ice', wide: 2, long: 4 }))
```

It has to reach nearly down to the floor: make `long` as many squares as the opening is high. With a rope or a turn right before it she has no run-up. Leave four squares.

## Belts and moving air

### `belt`

`parts/currents/belt.js`. Carries whatever stands on it. It fills one square in height. Its square is the middle one, or the one left of the middle. In a hollow one square deep it lies level with the floor, higher up it stands on legs.

| option    | default  | meaning                                       |
| --------- | -------- | --------------------------------------------- |
| `wide`    | 5        | squares                                       |
| `speed`   | 70       | px/s to the right, negative to the left       |
| `when`    | always   | the signal it runs for                        |
| `reverse` |          | while this signal is on it runs the other way |
| `style`   | `'iron'` |                                               |

```js
// The floor is open at columns 10 to 18, row 17: the belt lies level with it.
const things = [
  at(14, 17, belt({ wide: 9, speed: 70, reverse: 'open' })),
  at(6, 16, lever({ sets: 'open' })),
]
```

She runs 196 px/s, so against a belt of 200 she stands still. Leaping off she keeps its speed. A load stops where the belt ends, half over the edge: let a `plate` begin right there, see the recipe [a belt through a hole](#a-belt-through-a-hole-she-does-not-fit).

### `draft`

`parts/currents/draft.js`. A fan or a grating in a floor that blows. It lifts light things and her when she glides, and slows her otherwise.

| option   | default  | meaning                                                                           |
| -------- | -------- | --------------------------------------------------------------------------------- |
| `w`, `h` | 3, 9     | squares of moving air across, and up and down                                     |
| `dir`    | `'up'`   | `'up'`, `'down'`, `'left'`, `'right'`                                             |
| `power`  | 110      | px/s. It lifts what weighs up to `power / 150`: a loaf with 110, a crate with 150 |
| `when`   | always   | the signal                                                                        |
| `style`  | `'iron'` |                                                                                   |

Its square is the middle of the grating on the floor for `'up'`, the one under the roof for `'down'`, the foot of the fan for `'left'` and `'right'`.

```js
at(12, 16, draft({ w: 3, h: 9, power: 110 }))
```

With the umbrella she hangs a good 8 squares up with `h: 9`. A crate or a stone on the mouth stops it.

### `gust`

`parts/currents/winds.js`. Wind over open ground, standing on its square with its middle there. Without an umbrella it is only a bother. **`w` and `h` are pixels here**, not squares as in `draft`.

| option                     | default    | meaning                                                             |
| -------------------------- | ---------- | ------------------------------------------------------------------- |
| `w`, `h`                   | 480, 200   | pixels                                                              |
| `dir`                      | 1          | 1 to the right, -1 to the left                                      |
| `speed`                    | 160        | px/s. 240 is strong, from 300 on it turns the umbrella inside out   |
| `rhythm`                   |            | `[seconds it blows, seconds it rests]`; without it, it never stops  |
| `late`                     | 0          | seconds it is later than another one                                |
| `when`                     | always     | the signal                                                          |
| `leaves`, `grass`, `tones` | true, true | `'seeds'` or false; false where nothing grows; colours of the grass |

```js
at(20, 16, gust({ w: 480, dir: 1, speed: 160, rhythm: [4, 3] }))
```

A glide goes 2.3 squares for each square it falls, with 160 behind her 3, with 240 it is 3.7. Against 160 she hangs on the spot. Half a second before each gust the grass leans.

`windAt(w, x, y)` from the same file says how hard it blows somewhere. Washing, lamps on a cord, her hair while she stands or sits and her open umbrella ask it by themselves.

### `thermal`

`parts/currents/winds.js`. A column of warm air. Under an open umbrella it takes her up to about `h` pixels above its foot. A jump and holding Jump is enough.

| option   | default  | meaning                                                           |
| -------- | -------- | ----------------------------------------------------------------- |
| `w`, `h` | 56, 180  | **pixels**; 180 takes her about 11 squares up                     |
| `rise`   | 90       | px/s                                                              |
| `source` | `'vent'` | a crack that glows, or `'none'` over a fire or a chimney of yours |
| `when`   | always   | the signal                                                        |

```js
at(12, 16, thermal({ h: 160 }))
```

`draft` or `thermal`? A draft is a machine, has a switch and lifts loaves and crates too. A thermal is part of the country and lifts only her with the umbrella.

### `washing`

`parts/currents/washing.js`. A washing line that shows the wind: it lifts a moment before the gust is felt.

| option    | default | meaning                    |
| --------- | ------- | -------------------------- |
| `w`, `up` | 112, 58 | pixels: how wide, how high |
| `first`   | 0       | which piece hangs first    |

```js
const things = [at(20, 16, gust({ rhythm: [3, 3] })), at(20, 16, washing())]
```

It does nothing without a `gust` over it.

## Sockets

The link cable joins two of them that are at most 144 px, nine squares, apart. E plugs in at one, E at the other joins them, and the wire stays there, also in the save. Twice E whistles the cable back.

### `socket`

`parts/sockets/socket.js`. Something the cable goes into. It gives something, takes something, or does both.

| option  | default        | meaning                                                                                                          |
| ------- | -------------- | ---------------------------------------------------------------------------------------------------------------- |
| `gives` |                | `'power'`, `'sound'` (what is heard near it) or `'water'`; only while `when` holds                               |
| `takes` |                | `true` for anything, `'power'`, `'sound'`, `'water'`, or one sound: `'bell'`, `'tune:…'`                         |
| `sets`  |                | the signal that is on while it is fed                                                                            |
| `keeps` | false          | fed once, on for good. **With an s**, not `keep`                                                                 |
| `holds` | 0.8, water 1.9 | seconds that one sound counts                                                                                    |
| `to`    |                | `id` or ids of sockets a brass pipe joins it to for good                                                         |
| `up`    | 26             | pixels that pipe climbs                                                                                          |
| `on`    |                | `id` of a thing it is bolted to and moves with; `dx`, `dy` count from that thing's foot                          |
| `look`  | `'post'`       | `'post'` on the ground, `'plate'` on the wall, `'bare'`, `'battery'`, `'generator'`, `'eel'`, `'bell'`, `'horn'` |
| `hang`  | false          | hangs from the roof: she throws the plug up to 142 px and can swing from it                                      |

```js
const things = [
  at(8, 16, socket({ id: 'cell', gives: 'power', look: 'battery' })),
  at(14, 16, socket({ id: 'lock', takes: 'power', sets: 'open', keeps: true })),
]
```

Power goes on through twelve sockets joined in a row. An `'eel'` gives power until she sits still beside it. Give every socket an `id`: the save knows the wire by the two names. What listens to sound is also in [look-and-sound](look-and-sound.md).

### `ring`

`parts/sockets/ring.js`. A ring over which she throws the cable, to swing from it. It hangs under the roof.

| option  | default | meaning                                               |
| ------- | ------- | ----------------------------------------------------- |
| `stand` | 0       | 150: it hangs from a mast of that many pixels instead |
| `side`  | 1       | with `stand`: 1 right of the mast, -1 left            |
| `on`    |         | `id` of something that moves, it is bolted under that |
| `sets`  |         | a signal that is on while she hangs there             |

```js
// The roof hangs down to row 8 above it.
at(16, 9, ring({ id: 'ring' }))
```

It has to be within 142 px of her hands: at most 9 squares above the floor right under it, less from the side. How far she comes, in squares, when she lets go near the end of a swing:

| cable px | once to and fro | swung up for 5 s |
| -------- | --------------- | ---------------- |
| 48       | 6.7             | 7.5              |
| 96       | 10.9            | 11.7             |
| 144      | 14.6            | 15.7             |

Up and Down make the cable shorter and longer. Two rings 20 squares apart make a good leap.

`swing` or `ring`? The rope is for everybody. The ring asks for the cable, so use it only where she has it.

### `exchange`

`parts/sockets/exchange.js`. An old telephone exchange: sockets side by side, each under a card with a picture.

| option        | default | meaning                                                                                           |
| ------------- | ------- | ------------------------------------------------------------------------------------------------- |
| `id`          | needed  | its name; the sockets are bolted to it. Give a line an `id` of its own if something else names it |
| `lines`       | needed  | from left to right: `{ label }` and any option of a `socket`                                      |
| `era`, `page` |         | for the cabinet and all its lines                                                                 |

Labels: fish, moon, sun, star, bell, house, tree, key, wave, mouse, boat, eye. The lines lie 26 px apart, its square is the middle of the cabinet.

```js
at(
  14,
  16,
  exchange({
    id: 'office',
    lines: [
      { label: 'sun', gives: 'power' },
      { label: 'fish', takes: 'power', sets: 'open' },
    ],
  }),
)
```

### `fed`

`parts/sockets/fed.js`. A row of lamps in cages that come on one after another while `when` holds. It shows that something works. It gives light, but does nothing.

| option         | default   | meaning                                   |
| -------------- | --------- | ----------------------------------------- |
| `when`         | needed    | the signal                                |
| `count`        | 3         | lamps                                     |
| `gap`          | 32        | pixels between them                       |
| `up`           | 52        | pixels above the floor                    |
| `hang`, `drop` | false, 26 | strung from the roof, so many pixels down |
| `from`         | `'left'`  | the side they begin on                    |

```js
const things = [at(8, 16, lever({ sets: 'open' })), at(14, 16, fed({ when: 'open', count: 4 }))]
```

## Pieces of a land that move

### `piece`

`parts/pieces/index.js`, with `spotOf`, `runClock` and `setClock`. A solid piece of the land that moves with everything in it: a carriage, a storey, a raft. It is drawn with the signs of a room and painted in the land's own materials. It takes her along, and loads, levers and lamps, and moves only if nobody would be squeezed. Its square is the middle of its lowest row, or the one left of the middle.

| option                      | default  | meaning                                                                                                                                |
| --------------------------- | -------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `map`                       | needed   | rows of signs, as a list or a text, all of one length. A blank is no part of it. `.` inside with a wall behind, `:` inside without one |
| `things`                    | `{}`     | what stands in it, by letter                                                                                                           |
| `path(it, w)`               |          | where it is now, `[x, y]` in pixels: the middle of its lower edge. `it.x0`, `it.y0` is its home                                        |
| `corner`                    |          | `[column, row]` of its upper left square in the land, instead of a letter                                                              |
| `blocked`                   | `'stop'` | what it does when something is in its way: `'stop'`, `'push'` or `'through'`                                                           |
| `driven`                    | false    | it goes only when `runClock` takes it along, `path(it, w, t)` gets the time                                                            |
| `window`                    |          | `[column, row, wide, high]` in the land: only there it is, and only there it is seen                                                   |
| `front`                     |          | a second map of the same size drawn before her, it fades while she is inside                                                           |
| `chains`                    |          | columns of its map from which chains go up to the rock                                                                                 |
| `back`, `look`              |          | a wall from `look.backs`; other materials altogether                                                                                   |
| `draw(it, b, w, t)`, `bare` |          | paints more over it; `bare: true` leaves its own picture out                                                                           |

```js
at(
  14,
  14,
  piece({
    id: 'slab',
    map: ['=......=', '........', '........', '........', '========'],
    things: {},
    chains: [0, 7],
    path: (it, w) => [it.x0 + 48 * Math.sin(w.time), it.y0],
  }),
)
```

- `path` is asked 120 times a second, so keep it short. `spotOf(it, col, row)` gives the place for squares of the land.
- Without `path` the land moves it with `it.go(x, y)`, which returns false while something is in the way. `it.stuck` says so too, `w.stuck.by` who it is.
- The map may not hold water, thorns or hidden squares (`~ ^ ? ,`). It cannot turn or bend.
- Put rows of `:` above an open deck, or she leaves it behind when she jumps.
- **Its place is not saved.** Take it from something that is: a signal with `keep` or a value in `land.kept`, and let `path` begin there, as in the recipe [a cabin over a pit](#a-cabin-that-is-called).
- Lifts and crumbling boards do not work in a piece. Pieces in a piece do.
- Several pieces on one clock: give them `driven: true`, and call `t = runClock(w, pieces, t, t + dt)` in the `step` of the land. It returns how far it came. `setClock(w, pieces, t)` puts them there at once, for the start. `tests/lands/benches/pieces.js` has a tower that does it.

`lift` or `piece`? A lift is one line and a plain deck. A piece is for everything with walls, things inside or a way of its own.

## What her tools do to all this

The tools are found in the world. A thing with `gear: 'cable'` is only there for whoever has it: see [lands](../lands.md). Never let the only way out of a room need a tool she may not have yet.

**Stick.** It burns for 12 seconds. She plants it with Down + E, and by herself before a valve or a rope, which take both hands. It lights everything whose kind has `kindle`: a lantern, a brazier, a fuse. Water, a `pour` and bats put it out.

**Cable.** Between 24 and 144 px long, for sockets and rings. A joined wire is saved.

**Umbrella.** Held Jump opens it once she falls fast. For a leap she lets go and presses Jump again near the top: 13 squares are easy, a glide goes 2.3 squares for each square she falls. It needs 68 px free above her feet. Upside down it is a boat on still water. Of the parts here `draft`, `gust` and `thermal` answer to it.

## Making a machine of your own

First try a `piece` with `draw`, or a `load` with `live`. If you still need a kind of your own, take these from `parts/movers/machinery.js`, so that it looks and moves like the others:

| name                                                     | what it does                                                                      |
| -------------------------------------------------------- | --------------------------------------------------------------------------------- |
| `looks[style]`                                           | the colours of wood, iron, stone and brass: `dark, base, mid, light, rim`         |
| `span(wide, { dx, dy })`                                 | size and shift of a thing so many squares wide                                    |
| `sheet(w, h, paint, seed)`                               | draws once and copies afterwards                                                  |
| `shelf(make)`                                            | keeps one such drawing for each size and style                                    |
| `bar`, `chain`, `rope`, `cog`, `pilot`, `casing`, `deck` | a slanting bar, a chain, a rope, a toothed wheel, a lamp, a housing, a platform   |
| `floorUnder(w, x, y, 12)`, `roofOver(w, x, y, 14)`       | the next ground below or roof above within so many squares, or null               |
| `slide(w, it, x, y)`                                     | moves a box and what stands on it, false if that would squeeze somebody           |
| `sweep(w, it, x, y)`                                     | the same, but leaves behind whoever does not fit                                  |
| `carryLoad(w, it, dx)`, `reseat(load, it)`               | moves what lies on it sideways; call `reseat` when you have moved a load yourself |
| `toward(value, goal, most)` from `numbers.js`            | one step towards a goal                                                           |
| `spring(it, name, goal, dt, stiff, damp)`                | one step that swings a little past it. Not the part [`spring`](#spring)           |
| `reveal(w, it)`                                          | the camera looks there once if she cannot see it and it is within 1600 px         |
| `dust(w, x, y, wide, count)`                             | dust                                                                              |

`machine(hooks)` and `body(kind, options)` in `parts/movers/shared.js` make a machine out of a piece, as `pan`, `walker` and `bob` do. Ask for the weight on a thing with `w.load(it)`, never add it up yourself.

## Recipes

Fifteen rooms that work. Each map is the upper left corner of a room; fill the rest of the 40 by 20 with rock. They stand together in `tests/lands/benches/guide-moving.js`, and `tests/lands/guide-moving.test.mjs` plays each of them, which also shows how it is solved. Signals and ids belong to the land: give yours other names. Each block is one entry of `rooms`, without its `at`.

### Two levers and a gate

She opens it from here and from there, and the wire shows what the lever does.

```js
const room = {
  map: `
==============================
=.............=..............=
=.............=..............=
=.............=..............=
=.............=..............=
=.............=..............=
=............................=
=............................=
=....a........g......b.......=
==============================
`,
  things: {
    a: [
      lever({ sets: 'yard' }),
      wire({
        when: 'yard',
        path: [
          [0, -4],
          [9, -4],
        ],
      }),
    ],
    g: gate({ when: 'yard' }),
    b: lever({ sets: 'yard' }),
  },
}
```

### A plate she is too light for

She fetches the stone. `keep` leaves the gate open when she takes it away again.

```js
const room = {
  map: `
==============================
=................=...........=
=................=...........=
=................=...........=
=................=...........=
=................=...........=
=............................=
=............................=
=.....s.....p....g...........=
==============================
`,
  things: {
    s: stone({ id: 'cellar-stone' }),
    p: plate({ id: 'cellar-plate', sets: 'cellar', weight: 2, keep: true }),
    g: gate({ when: 'cellar', style: 'stone' }),
  },
}
```

### A gate that shuts behind her

A button outside and one inside, so nobody is locked in. She has to run: 19 squares in three seconds.

```js
const room = {
  map: `
========================================
=.......................=..............=
=.......................=..............=
=.......................=..............=
=.......................=..............=
=.......................=..............=
=......................................=
=......................................=
=....a..................g......b.......=
========================================
`,
  things: {
    a: button({ sets: 'bank', seconds: 3 }),
    g: gate({ when: 'bank' }),
    b: button({ sets: 'bank', seconds: 3 }),
  },
}
```

### A lift with a lever on each floor

The levers stand beside the shaft: she reaches them from the deck, and calls the lift with them from outside.

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=.........b..................=
=======...====================
=............................=
=............................=
=............................=
=............................=
=.........a..................=
=======.l.====================
`,
  things: {
    l: lift({ when: 'up', path: [[0, -6]] }),
    a: lever({ sets: 'up' }),
    b: lever({ sets: 'up' }),
  },
}
```

### A floor that breaks under the stone

The floor bears her, but not her with the stone. Below, a spring throws her up through the boards, so she gets out again.

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=....s.......................=
============.c.====---========
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=...................f........=
==============================
`,
  things: {
    s: stone({ id: 'attic-stone' }),
    c: cracked({ id: 'attic-floor', w: 3, h: 1, style: 'wood' }),
    f: spring({ power: 9 }),
  },
}
```

### A pan as a scale

Empty, the pan is at the top. The cord brings it down for four seconds. It lifts her to the ledge, but not her and the crate: whoever wants the crate up there sends it up alone.

```js
const room = {
  map: `
==============================
=.........c..................=
=............................=
=............................=
=............................=
=................=============
=................=============
=................=============
=................=============
=................=============
=....k...........=============
==============.p.=============
`,
  things: {
    c: cord({ sets: 'fetch', long: 8, seconds: 4 }),
    p: pan({ id: 'grain-pan', lift: 1.5, rise: 6, lower: 'fetch' }),
    k: crate({ id: 'grain-box' }),
  },
}
```

### Three dials and their clue

Three pictures on the wall say what the dials have to show. `clue` is a kind of its own:

```js
const clue = {
  paint(it, b) {
    for (const [n, name] of ['moon', 'fish', 'key'].entries())
      picture(b, name, it.x + (n - 1) * 24, it.y - 8)
  },
}
```

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=.....C......................=
=............................=
=............................=
=...x...y...z................=
====================h.========
====================..========
=............................=
=.....................---....=
=............................=
=............................=
==============================
`,
  things: {
    C: { kind: clue, free: true },
    x: dial({ id: 'dial-x', name: 'x', right: 'moon', sets: 'x-right' }),
    y: dial({ id: 'dial-y', name: 'y', right: 'fish', sets: 'y-right' }),
    z: dial({ id: 'dial-z', name: 'z', right: 'key', sets: 'z-right' }),
    h: [
      hatch({ when: 'vault' }),
      all({ id: 'vault', sets: 'vault', when: ['x-right', 'y-right', 'z-right'], keep: true }),
    ],
  },
}
```

### Cords in the right order

Middle, left, right. The lamps on the wall count, and a wrong cord puts them out.

```js
const room = {
  map: `
==============================
=...x....y....z.....=........=
=...................=........=
=........o..........=........=
=...................=........=
=...................=........=
=............................=
=............................=
=...................g........=
==============================
`,
  things: {
    x: cord({ sets: 'cord-x', long: 6 }),
    y: cord({ sets: 'cord-y', long: 6 }),
    z: cord({ sets: 'cord-z', long: 6 }),
    o: order({ id: 'cords', sets: 'belfry', of: ['cord-y', 'cord-x', 'cord-z'] }),
    g: gate({ when: 'belfry' }),
  },
}
```

### A battery, the cable and a row of lamps

The two sockets are eight squares apart, nine is the most.

```js
const room = {
  map: `
==============================
=..................=.........=
=..................=.........=
=..................=.........=
=..................=.........=
=..................=.........=
=............................=
=............................=
=...b.......p..l...g.........=
==============================
`,
  things: {
    b: socket({ id: 'cell', gives: 'power', look: 'battery' }),
    p: socket({ id: 'lock', takes: 'power', sets: 'current', keeps: true }),
    l: fed({ when: 'current', count: 3 }),
    g: gate({ when: 'current', style: 'brass' }),
  },
}
```

### A ring over a pit

The pit is twelve squares wide, too far for a jump. She throws the cable over the ring from the edge, swings up and lets go on the far side.

```js
const room = {
  map: `
==============================
=.............r..............=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
==========............========
==========............========
==========............========
==========............========
==========............========
==========^^^^^^^^^^^^========
==============================
`,
  things: {
    r: ring({ id: 'pit-ring' }),
  },
}
```

### Up a shaft on a fan

Seven squares up: with the umbrella over the fan. Without the lever there is no wind.

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=..............===============
=..............===============
=..............===============
=..............===============
=..............===============
=..............===============
=....a......d..===============
==============================
`,
  things: {
    a: lever({ sets: 'fan' }),
    d: draft({ w: 3, h: 9, when: 'fan' }),
  },
}
```

### A belt through a hole she does not fit

The crate goes through the low hole and lies down on the plate at its end. That opens the way over the top.

```js
const room = {
  map: `
==============================
=................=...........=
=................=...........=
=................=...........=
=............................=
=............................=
=................g...........=
=............========........=
=............========........=
=...c.............p.=........=
=========....b....============
`,
  things: {
    c: crate({ id: 'parcel' }),
    b: belt({ wide: 9, speed: 70 }),
    p: plate({ sets: 'parcel-in' }),
    g: gate({ when: 'parcel-in' }),
  },
}
```

### A shrine that keeps what it is given

The gate stays open for good, also in the save, and the lantern stays in the shrine.

```js
const room = {
  map: `
==============================
=...................=........=
=...................=........=
=...................=........=
=...................=........=
=...................=........=
=............................=
=............................=
=....l.......r......g........=
==============================
`,
  things: {
    l: lantern({ id: 'moth-lantern' }),
    r: rest({
      id: 'moth-shrine',
      takes: 'moth-lantern',
      sets: 'moths',
      keep: true,
      look: 'pedestal',
    }),
    g: gate({ when: 'moths' }),
  },
}
```

### A cabin that is called

A lever on each side and one in the cabin, all with the same signal. `path` lets it glide to where the signal wants it. After loading `it.out` is not there yet, so it begins at the right end at once.

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=............................=
=...a.....................b..=
=======..c...............=====
=======..................=====
=======..................=====
=======..................=====
=======..................=====
=======^^^^^^^^^^^^^^^^^^=====
==============================
`,
  things: {
    a: lever({ sets: 'cabin' }),
    b: lever({ sets: 'cabin' }),
    c: piece({
      id: 'cabin',
      map: ['======', '......', '......', '......', '..l...', '======'],
      things: { l: lever({ sets: 'cabin' }) },
      chains: [0, 5],
      path(it, w) {
        const goal = w.on(it.land, 'cabin') ? 12 : 0
        it.out = toward(it.out ?? goal, goal, 5 / 120)
        return [it.x0 + it.out * 16, it.y0]
      },
    }),
  },
}
```

### Thrown by a seesaw

She stands on the low end and reaches the lever from there. The stone falls through the hatch on the other end, and she flies up to the ledge on the left.

```js
const room = {
  map: `
==============================
=............................=
=............................=
=............................=
=................s...........=
=.............==h.============
=======......................=
=======......................=
=======......................=
=======......................=
=======......................=
=======......................=
=======...a...v..............=
==============================
`,
  things: {
    a: lever({ sets: 'drop' }),
    s: stone({ id: 'throw-stone' }),
    h: hatch({ when: 'drop' }),
    v: seesaw({ wide: 7, side: -1 }),
  },
}
```
