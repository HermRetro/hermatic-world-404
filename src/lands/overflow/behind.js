import * as far from '../kit/behind/index.js'
import { greats } from '../squares/list.js'
import { drift } from './behind/drift.js'
import { arrival, boil, hands, settlement } from './behind/hills.js'
import { lamps } from './behind/lamps.js'
import { ink, turned } from './behind/near.js'
import { oldPage } from './behind/old-page.js'
import { pointer } from './behind/pointer.js'
import { street } from './behind/street.js'
import { visitor } from './behind/visitor.js'
import { whale } from './behind/whale.js'
import { air, heaps, seas } from './look/far.js'

// What lies behind the land and who goes about there. None of it is ever explained.
const upper = [
  [1, 0],
  [2, 0],
  [3, 0],
  [0, 1],
  [1, 1],
  [2, 1],
  [3, 1],
  [4, 1],
  [5, 1],
  [1, 2],
  [2, 2],
  [3, 2],
  [4, 2],
  [5, 2],
]
const lower = [
  [0, 3],
  [1, 3],
  [2, 3],
]
// Where her feet are in the valley, and where they are beside the standing sea.
const [valley, sea] = [3460, 3764]

// Colours of what is cut out of the far heaps, or stands on them.
const dusty = { back: '#6b5f91', body: '#4a4a7c', shade: '#3e4071', rim: '#a08cae', mist: '#87729c' }

/** The great squares she has brought home. */
const brought = (w) => Object.keys(greats).filter((name) => w.found.has('on:road/home-' + name))

export const behind = {
  layers: [
    {
      name: 'air',
      depth: 0.92,
      y: valley,
      rooms: upper,
      art: air({
        tones: [
          '#1f2a50',
          '#26315e',
          '#30396c',
          '#3f4479',
          '#535085',
          '#6b5f91',
          '#87729c',
          '#a489a6',
          '#bfa3b0',
        ],
      }),
    },
    {
      name: 'cellar',
      depth: 0.92,
      y: sea,
      rooms: lower,
      art: air({ tones: ['#161e40', '#1a2549', '#1e2e55', '#233a63', '#294a70', '#305b7c'], every: 38 }),
    },
    {
      name: 'range',
      depth: 0.8,
      y: valley - 60,
      rooms: upper,
      art: heaps({
        tones: { body: '#4a4a7c', shade: '#3e4071', rim: '#a08cae' },
        high: 46,
        tall: 84,
        seed: 3,
        long: 2560,
        things: [
          ['house', 0.9],
          ['door', 1.3, 0.03],
          ['tower', 1.5],
          ['bottle', 1.3, -0.07],
          ['wheel', 1],
          ['house', 1.1, -0.06],
          null,
          ['cup', 1.25, 0.06],
          ['house', 0.7],
          ['ladder', 1.6, 0.06],
          ['clock', 1.1],
          ['tower', 1.2, 0.09],
          null,
          ['house', 1, 0.05],
          ['kettle', 1.1, -0.04],
        ],
      }),
    },
    // Between the far heaps and the near ones: only what comes down or stands there by itself.
    { name: 'between', depth: 0.68, y: valley, rooms: upper },
    {
      name: 'street',
      depth: 0.6,
      y: valley - 6,
      rooms: upper,
      art: heaps({
        tones: { body: '#2f386a', shade: '#28305e', rim: '#6a679a' },
        high: 40,
        tall: 128,
        seed: 8,
        long: 3200,
        things: [
          ['house', 1.05, 0.02],
          ['lamp', 0.9, 0.04],
          null,
          ['chair', 1.1, -0.05],
          ['boot', 1.05, 0.03],
          null,
          ['wheel', 1.1],
          ['lamp', 0.8, -0.12],
          ['house', 0.9, -0.09],
          null,
          ['piano', 0.9, 0.04],
          ['door', 1, 0.08],
          null,
          ['clock', 0.9],
          ['house', 1.1, 0.04],
          null,
        ],
      }),
    },
    // Nearer than the heaps, and still behind everything she can touch.
    { name: 'drift', depth: 0.35, y: valley, rooms: upper },
    {
      name: 'seas',
      depth: 0.76,
      y: sea - 70,
      rooms: lower,
      art: seas({
        tones: { ground: '#1b2750', rim: '#41608a', water: '#28506e', deep: '#234562', skin: '#5c93a4' },
      }),
    },
  ],
  actors: [
    // The far heaps.
    lamps({ on: 'range', x: 330, y: 2830 }),
    settlement({ on: 'range', x: -2060, lit: (w) => brought(w).length }),
    boil({ on: 'range', x: -85 }),
    arrival({ on: 'range', id: 'little-door', x: -1700 }),
    far.dropout({
      on: 'range',
      x: -760,
      y: 3440,
      air: dusty,
      comes: { after: 30, chance: 0.5, rest: 270 },
    }),

    // Before them.
    oldPage({ on: 'between', x: -640, y: 3600 }),
    visitor({ on: 'between', x: -760, y: valley }),
    drift({
      on: 'between',
      things: [
        ['spoon', 26, 15, 3],
        ['chair', 40, 12, -2],
        ['piano', 78, 8, 0.7],
        ['cup', 26, 14, 4],
        ['door', 62, 11, 1.4],
        ['key', 24, 16, -5],
        ['umbrella', 42, 9, 1],
        ['g', 24, 13, 2],
      ],
      tones: [
        ['#7f6f9b', '#6a6090', '#c9aeb9'],
        ['#6b6a9a', '#585a8b', '#b3a5c0'],
      ],
    }),
    street({ on: 'between', comes: { from: 1, perVisit: true, after: 75, chance: 0.5, rest: 200 } }),
    hands({ on: 'street', x: -500 }),

    // As near as anything back there comes.
    drift({
      on: 'drift',
      things: [
        ['bottle', 20, 26, 6],
        ['a', 16, 30, -7],
        ['boot', 24, 23, 3],
        ['frame', 30, 19, -2],
        ['cup', 15, 29, 5],
      ],
      tones: [
        ['#4a4a7c', '#3a3d6c', '#8d7ba6'],
        ['#555085', '#41407a', '#9a86ac'],
      ],
    }),
    pointer({ on: 'drift' }),
    turned({
      on: 'drift',
      x: -1040,
      comes: { when: (w) => w.found.has('on:burrows/giant'), after: 4, once: true },
    }),

    whale({ on: 'seas' }),
  ],
  front: [
    ink({
      rooms: [
        [2, 1],
        [2, 2],
        [3, 1],
        [1, 1],
      ],
    }),
  ],
}
