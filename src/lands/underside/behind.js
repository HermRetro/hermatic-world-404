import * as far from '../kit/behind/index.js'
import { birds } from './behind/birds.js'
import { diver } from './behind/diver.js'
import { koi } from './behind/koi.js'
import { rail } from './behind/rail.js'
import { allButOne, lights, rising, swimmer } from './behind/sky.js'
import { town } from './behind/town.js'
import { turned } from './behind/turned.js'
import { hanging, night, risen } from './look/far.js'

// What lies behind the land: far down another water with the evening in it, and along the top of everything
// another shore that hangs as this one does. Whoever lives there has his feet where she has her head.
const [water, hills, line] = [3440, 2700, 3090]
const [left, top] = [1200, 2564]
/** A place in the world by its square. */
const spot = (col, row) => ({ x: left + (col + 0.5) * 16, y: top + row * 16 })

const open = [
  'The Plughole',
  'The Hanging Wood',
  'The Swing',
  'The Open Sky',
  'The Great Water',
  'The Isle',
  'The Reef',
  'The Pier',
  'The Beach',
]
const wide = [
  'The Swing',
  'The Open Sky',
  'The Great Water',
  'The Isle',
  'The Reef',
  'The Pier',
  'The Beach',
]

export const behind = {
  silence: 26,
  layers: [
    { name: 'stars', depth: 0.6, y: water, art: { ...night(), live: lights } },
    {
      name: 'deep',
      depth: 0.5,
      y: hills - 30,
      art: hanging({
        tones: ['#2a6b85', '#286380', '#4f8fa0'],
        high: 46,
        tall: 44,
        seed: 4,
        long: 1600,
      }),
    },
    { name: 'rail', depth: 0.5, y: line, art: rail() },
    {
      name: 'shore',
      depth: 0.28,
      y: hills,
      art: {
        ...hanging({
          tones: ['#1d4a63', '#1a4259', '#3f7f8f'],
          high: 40,
          tall: 82,
          seed: 9,
          long: 1920,
        }),
        live: risen,
      },
    },
  ],
  actors: [
    // Under the stars, longer than the picture. It comes by itself now and then, and for a whistle.
    swimmer({ on: 'stars', y: 3190, rooms: wide, comes: { after: 7, chance: 0.5, rest: 170 } }),
    swimmer({ on: 'stars', y: 3190, way0: 1, rooms: wide, comes: { hears: ['whistle'], rest: 40 } }),
    rising({ on: 'stars', rooms: open, comes: { after: 4, chance: 0.5, rest: 90 } }),
    rising({ on: 'stars', rooms: open, comes: { still: 3, after: 0.5, rest: 36 } }),
    allButOne({
      on: 'stars',
      id: 'all-but-one',
      rooms: 'The Isle',
      comes: { still: 5, visit: 2, once: true },
    }),

    // On the other water, after a long fall of hers: somebody who is judged for one.
    diver({ on: 'stars', rooms: wide }),

    // The line under the far shore, and who is out on it.
    turned(far.train({ way: -1, pace: 64 }), {
      on: 'rail',
      rooms: wide,
      comes: { after: 5, chance: 0.6, rest: 130 },
    }),
    birds({ on: 'rail', x: spot(37, 0).x }),
    birds({ on: 'rail', x: spot(72, 0).x, many: 7, wide: 110, seed: 3 }),
    turned(
      far.somebody({ to: spot(94, 0), carries: 'broom', walks: 'always', sits: 'waves', stays: 6 }),
      {
        on: 'rail',
        x: spot(80, 0).x,
      },
    ),
    // The one who is always one land farther off. From the reef: behind the cliff over the pier somebody has a fire.
    turned(far.lanternFar({ id: 'lantern:underside', from: spot(69, 52), hint: spot(92, 21) }), {
      on: 'rail',
    }),

    // The town on the near hills, and somebody there who does whatever she does in the same moment.
    turned(town({ on: 'shore', id: 'town', x: 1486 })),
    turned(far.copycat({ span: 170, until: 40, late: 0, skin: '#a59bb8' }), {
      on: 'shore',
      x: spot(56, 0).x,
    }),
  ],
  front: [koi({ rooms: wide, comes: { after: 9, chance: 0.5, rest: 80 } })],
}
