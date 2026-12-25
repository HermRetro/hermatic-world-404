import { at } from '../kit/place.js'
import { vessel } from '../kit/parts/water/vessel.js'
import { big } from '../kit/parts/squares/big.js'
import { mirror } from '../kit/parts/water/mirror.js'
import { chains } from './parts/chains.js'
import { curtain } from './parts/curtain.js'
import { dive } from './parts/dive.js'
import { basket, moon } from './parts/hoist.js'
import { night } from './parts/night.js'
import { piles, planks } from './parts/piles.js'
import { porch } from './parts/porch.js'
import { sheet } from './parts/sheet.js'
import { shy } from './parts/shy.js'
import { stir } from './parts/stir.js'
import { waters } from './waters.js'

// Every way in and out, and the waters that are the doors inside the land. World pixels are those of
// AGREED.md; columns and rows are counted from the land's upper left corner.
const land = { at: [1200, 2564] }

export const passages = [
  dive({ x: 1504, top: 2244, well: 2564, turning: 2404, shore: 1560 }),

  // Down in any of these is through.
  Object.entries(waters).map(([id, parts]) => sheet({ id, parts })),
  moon({ col: 69, row: 43, land }),
  basket({ col: 85, row: 16, land }),
  // Only from the basket, slowly and on her feet, does she come through the cliff beside it.
  shy({ id: 'false-rock', land, col: 88, from: 19, to: 21 }),

  // Falling water is a surface as well.
  at(99, 13, curtain({ id: 'falls', wide: 4, tall: 5, dx: 8, dy: 0 })),
  at(149, 33, curtain({ id: 'shower', wide: 3, tall: 15, when: '!shower-off' })),

  // The night water has a bed, far down, and only one way up. While `tide` is on it stands five rows higher.
  vessel({
    id: 'night',
    parts: [[3, 47, 157, 59]],
    level: (w, own) => (w.on(own, 'tide') ? 47 : 52),
    period: 4,
    era: 'now',
  }),

  night({ land, water: 'night', from: 3, to: 157, bed: 60 }),
  mirror({ from: 3, to: 157, y: 'night', deep: 4, clear: 0.55, dim: 0.5, tone: '#152043' }),

  // Ren's front door: he stands on it.
  porch({ land, col: 25, row: 14, when: 'door' }),

  // A piece of another place's back wall stands in the way through the wood, upside down.
  { ...big({ art: 'underside', turned: true, when: 'moon' }), x: 2304, y: 2808 },

  // What the trough and the gallery hang from.
  chains({
    id: 'swing-chains',
    land,
    ways: [
      [
        [23, 17],
        [20, 28],
      ],
      [
        [24, 17],
        [21, 28],
      ],
      [
        [29, 17],
        [30, 28],
      ],
      [
        [30, 17],
        [31, 28],
      ],
    ],
  }),
  chains({
    id: 'gallery-chains',
    land,
    ways: [
      [
        [138, 18],
        [138, 22],
      ],
      [
        [147, 18],
        [147, 22],
      ],
    ],
  }),

  // What the lamp in the sky, the pier, the isle and the stack rest on.
  planks({ id: 'lamp-boards', land, from: 50, to: 54, row: 34 }),
  piles({ id: 'lamp-pile', land, cols: [52], from: 34, to: 60, thick: 14, tide: 47, boards: true }),
  piles({ id: 'pier-piles', land, cols: [88, 90, 93], from: 46, to: 60, tide: 47, braced: true }),
  piles({ id: 'isle-piles', land, cols: [11, 21, 25], from: 48, to: 60, thick: 16, tide: 47 }),
  piles({
    id: 'stack-piles',
    land,
    cols: [135.5],
    from: 52,
    to: 60,
    thick: 42,
    tones: ['#134551', '#1b6670', '#2a8f8d'],
    tide: 47,
  }),
  // A jetty went from the pier to the beach once. Its posts have stayed, and the tide has left its line on them.
  piles({ id: 'posts-1', land, cols: [98], from: 46, to: 60, tide: 47, boards: true }),
  piles({ id: 'posts-2', land, cols: [103], from: 48, to: 60, boards: true }),
  piles({ id: 'posts-3', land, cols: [108], from: 45, to: 60, tide: 47, boards: true }),
  piles({ id: 'posts-4', land, cols: [118], from: 49, to: 60, boards: true }),

  // Ground that was water once.
  stir({ land, reach: [2560, 960] }),
]
