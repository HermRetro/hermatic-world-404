import * as far from '../kit/behind/index.js'
import { hand, pailBy } from './behind/close.js'
import { engine } from './behind/engine.js'
import { flank } from './behind/flank.js'
import { greatWheel } from './behind/great-wheel.js'
import { kindled } from './behind/kindled.js'
import { swimmers } from './behind/swimmers.js'
import { arcade, drownedAir } from './look/depth.js'
import { px, py } from './look/places.js'

// What lies behind the windows and the Nave: rows of arches like the ones she stands in, and pipes; and who goes
// by there.
const upper = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 0],
  [4, 0],
]
const hall = [
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [2, 3],
  [3, 3],
]
// Her feet upstairs, and on the mosaic of the Nave.
const [above, floor] = [1220, 1924]

const windowed = [
  [0, 0],
  [3, 0],
  [4, 0],
]
const nave = [
  [2, 1],
  [3, 1],
  [2, 2],
  [3, 2],
]
const deep = [[0, 2], [1, 2], [2, 2], [3, 2]] // prettier-ignore
const shaft = [
  [4, 0],
  [4, 2],
  [4, 3],
]

/** Under water nobody sits: there it is enough that she does not swim on. */
const stands = ({ hero }) => Math.abs(hero.vx) + Math.abs(hero.vy) < 12

/** One window of the works is lit for each of the four waters that has something in it, and one always. */
const awake = ({ kept }) => 1 + ['b', 'n', 'w', 't'].filter((one) => kept[one] > 0).length

export const behind = {
  // The house itself moves often enough; between two large things there is time to forget the first.
  silence: 25,
  layers: [
    {
      name: 'hollow',
      depth: 0.9,
      y: floor,
      art: drownedAir({
        tones: ['#0c1c33', '#0f2440', '#122e4b', '#163a56', '#1b4761', '#21556b', '#286474'],
      }),
    },
    {
      name: 'works',
      depth: 0.6,
      y: above - 30,
      rooms: upper,
      art: far.works({
        air: {
          back: '#163a56',
          body: '#143049',
          shade: '#10263d',
          rim: '#2c6474',
          mist: '#1b4761',
          lamp: '#ffcc87',
        },
        tanks: 5,
        pipes: 9,
      }),
    },
    {
      name: 'arches',
      depth: 0.72,
      y: floor - 40,
      rooms: hall,
      art: arcade({
        tones: { body: '#173950', shade: '#133047', rim: '#2b6072' },
        bay: 128,
        thick: 22,
        storeys: [240, 150, 200],
        long: 1280,
        seed: 2,
      }),
    },
    {
      name: 'nave',
      depth: 0.5,
      y: floor - 14,
      rooms: hall,
      art: arcade({
        tones: { body: '#11293e', shade: '#0d2034', rim: '#24505f' },
        bay: 256,
        thick: 40,
        storeys: [330, 190, 260],
        long: 1280,
        lamps: 0.5,
        seed: 5,
      }),
    },
  ],
  actors: [
    greatWheel({ on: 'hollow', id: 'great-wheel', x: px(134), y: py(46), rooms: nave }),
    // A long house in the works, with somebody still up in it.
    far.windows({
      on: 'works',
      id: 'windows',
      x: 1500,
      at: [-32, -16, 0, 16, 32].map((dx) => [dx, -26]),
      lit: (w) => awake(w.lands.get('waterworks')),
      air: { shade: '#0f2439', body: '#13304a', rim: '#2c6474' },
    }),
    engine({ on: 'arches', id: 'engine', x: 1182 }),
    kindled({ on: 'arches', id: 'kindled-far', bay: 128, thick: 22, rows: [114, 308], radius: 9 }),
    kindled({ on: 'nave', id: 'kindled', bay: 256, thick: 40, rows: [153, 410] }),
    swimmers({ on: 'nave', id: 'swimmers', comes: { rooms: nave, after: 14, chance: 0.6, rest: 200 } }),
    flank({
      on: 'works',
      id: 'flank',
      panes: [
        { x: px(9), y: py(11) },
        { x: px(140), y: py(9.5) },
        { x: px(176.5), y: py(9.5) },
      ],
      comes: { rooms: windowed, after: 9, chance: 0.6, rest: 200 },
    }),
    flank({
      on: 'nave',
      id: 'flank-gate',
      panes: [{ x: px(174.7), y: py(30.8) }],
      comes: { rooms: [[4, 1]], after: 11, chance: 0.6, rest: 240 },
    }),
    // Fish that would rather look at the glass bell than swim on.
    {
      ...far.flock({ many: 34, span: [120, 26] }),
      on: 'works',
      id: 'fish',
      x: px(176),
      y: py(9.5),
      hint: { x: px(174), y: py(11) },
      rooms: [[4, 0]],
    },
  ],
  front: [
    hand({ id: 'hand', comes: { rooms: deep, when: stands, after: 7, perVisit: true, rest: 300 } }),
    pailBy({ id: 'pail', comes: { rooms: shaft, after: 13, chance: 0.6, rest: 150 } }),
    {
      ...far.drops({ many: 15 }),
      id: 'drops',
      comes: { rooms: [[4, 0]], after: 5, chance: 0.8, rest: 50 },
    },
  ],
}
