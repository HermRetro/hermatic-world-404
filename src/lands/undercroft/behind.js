import * as far from '../kit/behind/index.js'
import { coat } from './behind/coat.js'
import { fallingHouse } from './behind/fall.js'
import { house, tries } from './behind/tries.js'
import { windows } from './behind/windows.js'
import { alley } from './look/alley.js'
import { hollow, town } from './look/far.js'
import { xOf, yOf } from './look/where.js'

// What lies behind the land, and who lives there. Farthest first: dusk, a town at all angles, nearer houses.
const square = [
  [0, 1],
  [1, 0],
  [1, 1],
  [2, 1],
  [3, 1],
  [0, 2],
  [1, 2],
  [2, 2],
  [3, 2],
]
const below = [
  [0, 3],
  [1, 3],
  [1, 4],
]
const steep = [[2, 0]]
const hall = [
  [1, 1],
  [1, 2],
]
// Where her feet are on the floor of the hall, and in the cave of the head.
const [floor, cave] = [1860, 2510]

const bands = ['#1f1b3a', '#262144', '#2e2850', '#38305c', '#443a69', '#524677', '#625485']
// wall, shade, light, line, glass, lit, roof, tiles, earth
const dim = [
  '#37305c',
  '#322b55',
  '#483f70',
  '#2b2549',
  '#2a2448',
  '#d28f62',
  '#3c2c55',
  '#33254a',
  '#2e2850',
]
const mid = [
  '#2d274e',
  '#272146',
  '#40375f',
  '#1f1b3a',
  '#1c1834',
  '#ed965b',
  '#35233f',
  '#2a1c36',
  '#211c3c',
]

const distant = [
  [90, 20, 0.15, 124, 124],
  [260, 10, 3.6, 94, 164],
  [420, 60, 1.1, 124, 84],
  [560, -10, 0.4, 94, 84],
  [700, 20, 3.9, 154, 124],
  [890, 70, 2.2, 94, 84],
  [1010, 10, 0.1, 94, 164],
  [1160, 30, 3.3, 124, 84],
]
const close = [
  [60, 60, 0.35, 154, 124],
  [330, 90, 3.2, 124, 84],
  [610, 70, 3.85, 124, 124],
  [860, 110, 1.4, 154, 84],
  [1120, 60, 0.1, 94, 84],
]

const dusk = hollow({ tones: bands })
const layers = (rooms, y, name = '') => [
  { name: 'dusk' + name, depth: 0.92, y: y - 190, rooms, art: dusk },
  // Nothing but air: whatever sinks between the town and the dusk goes down behind the roofs.
  { name: 'gulf' + name, depth: 0.86, y: y - 150, rooms },
  {
    name: 'town' + name,
    depth: 0.8,
    y: y - 110,
    rooms,
    art: town({ houses: distant, tones: dim, seed: 3 }),
  },
  ...(name ? [] : [{ name: 'rim', depth: 1 - slower, y, rooms: hall }]),
  { name: 'street' + name, depth: 0.55, y: y - 10, rooms, art: town({ houses: close, tones: mid, seed: 8, burning: 0.1 }) }, // prettier-ignore
]

const chimney = { x: xOf(58), y: yOf(35) }
const deadLantern = { x: xOf(56) + 8, y: yOf(24) }
// She sits on the doorstep with nothing behind it. Seen from there somebody walks on the broken edge of the wall, on
// a layer that moves like the town: how far off the place is counts as often as the layer is slower than she is.
const doorstep = { x: xOf(50) + 8, y: yOf(52) }
const slower = 0.2
const rim = { x: doorstep.x + 85 / slower, y: doorstep.y - 75 / slower }
const statue = (w) => w.on(null, 'undercroft/statue')

export const behind = {
  layers: [
    ...layers(square, floor),
    ...layers(below, cave, ' below'),
    { name: 'dusk steep', depth: 0.92, y: yOf(12), rooms: steep, art: dusk },
    { name: 'alley', depth: 0.3, y: yOf(11), rooms: steep, art: alley({ tones: mid }) },
  ],
  actors: [
    windows({ on: 'town', id: 'windows', hint: chimney }),
    windows({ on: 'street', id: 'near-windows', lit: '#ed965b' }),
    windows({ on: 'town below', id: 'low-windows' }),
    // Somebody with a lantern looks for something, one visit in three.
    {
      ...far.wanderer(),
      on: 'street',
      id: 'lantern-bearer',
      x: xOf(52),
      hint: deadLantern,
      comes: { rooms: hall, when: (w) => w.visits('undercroft') % 3 === 1, after: 3, rest: 20 },
    },
    far.lanternFar({
      on: 'rim',
      id: 'lantern:undercroft',
      from: doorstep,
      hint: deadLantern,
      ...rim,
    }),
    fallingHouse({
      on: 'gulf',
      id: 'falling-house',
      sets: 'fallen-house',
      holes: [
        { x: xOf(65), y: yOf(29) },
        { x: xOf(72), y: yOf(48) },
      ],
      comes: { rooms: hall, after: 40, once: true },
    }),
    // Behind the head, where the wall is open wide enough for a boot.
    coat({
      on: 'street below',
      id: 'coat',
      comes: { rooms: [[1, 4]], when: (w) => statue(w) && w.visits('undercroft') % 5 === 0, rest: 600 },
    }),
    {
      ...far.copycat({ wall: 1, span: 52, skin: '#a99bc0' }),
      on: 'alley',
      id: 'copycat',
      x: xOf(85),
      y: yOf(9),
      hint: { x: xOf(88), y: yOf(21) },
    },
    tries(
      far.cursor({
        on: 'town',
        hint: house,
        air: far.airs.high.far,
        comes: {
          rooms: hall,
          from: 3,
          when: (w) => w.visits('overflow') > 0,
          once: true,
          after: 8,
          chance: 0.5,
          rest: 60,
        },
      }),
    ),
  ],
  front: [
    // They bring the post: Number 9 first, then Number 8.
    {
      ...far.legs({ many: 3, way: 1 }),
      id: 'legs',
      rooms: 'Lower Lane',
      comes: { rooms: 'Lower Lane', after: 9, chance: 0.35, rest: 240 },
    },
  ],
}
