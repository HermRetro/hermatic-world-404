import { ink } from '../../../art/brush.js'
import { squirrel } from '../../kit/parts/creatures/index.js'
import { stood, trinket } from '../parts/trinket.js'
import { seat } from '../parts/seat.js'
import { shaker } from './plughole.js'
import { washday } from './birdhouse.js'
import { brass, cream, glass, plum } from './tones.js'

// The wood, the cave over it, and the two chairs in the quiet room.
const R = Math.round

/** Three stones that hang from the roof of the cave. Water has been tuning them for a long time. */
const stones = {
  wide: 34,
  tall: 24,
  lasts: 1.2,
  prompt: 'Tap',
  sound: ['glass-tap', 'glass-chime', 'chime'],
  rings: true,
  stands(p) {
    for (const [x, long, wide] of [
      [3, 12, 8],
      [13, 22, 10],
      [26, 8, 6],
    ])
      for (let v = 0; v < long; v++) {
        const w = Math.max(2, R(wide * (1 - v / long) ** 0.7))
        p(ink, x + ((wide - w) >> 1) - 1, v, w + 2, 2)
        p(glass[0], x + ((wide - w) >> 1), v, w, 1)
        p(v > long - 4 ? glass[3] : glass[1], x + ((wide - w) >> 1), v, Math.max(1, w >> 2), 1)
      }
  },
  moves(p, { u, it }) {
    if (u === null) return
    const [x, long] = [
      [6, 12],
      [17, 22],
      [28, 8],
    ][(it.times - 1) % 3]
    // The one that was tapped is bright, and lets go of the drop it was keeping.
    if (u < 0.6) for (let v = 0; v < long; v += 2) p(cream, x, v, 1, 1)
    p(glass[3], x, long + 2 + R(60 * u * u), 2, 3)
  },
}

const most = 6
/** Flat stones, one on the other. Seven are too many, every time. */
const pebbles = {
  wide: 26,
  tall: 22,
  lasts: 1.1,
  prompt: 'Add one',
  touch(it, w) {
    it.pile = (it.pile ?? 3) >= most ? 0 : (it.pile ?? 3) + 1
    w.noise(it.pile ? 'stone' : 'rubble', it.x, it.y)
  },
  moves(p, { u, it }) {
    const pile = it.pile ?? 3
    const tones = [glass[1], plum[3], glass[2], brass[1], glass[1], plum[3]]
    if (!pile) {
      // All of them, side by side, as they were found.
      const far = u === null ? 1 : Math.min(1, u * 2.5)
      for (let n = 0; n < most; n++) {
        const y = R((1 - far) * n * 4)
        const x = 13 + R((n - 2.5) * 6 * far)
        p(ink, x - 4, y, 8, 4)
        p(tones[n], x - 3, y, 6, 3)
      }
      return
    }
    for (let n = 0; n < pile; n++) {
      const wide = 16 - 2 * n
      const drop = n === pile - 1 && u !== null ? R(14 * Math.max(0, 1 - u * 5)) : 0
      const x = 13 - (wide >> 1) + ((n * 5) % 3) - 1
      const y = n * 4 + drop
      p(ink, x - 1, y, wide + 2, 5)
      p(tones[n], x, y, wide, 3)
      p(cream, x + 1, y + 3, wide - 3, 1)
    }
  },
}

const drawnAlready = { wide: 18, tall: 26, high: 15 }

export const wood = [
  trinket({ id: 'cave-stones', col: 61, face: 2, touchedBy: { fork: true }, ...stones }),
  trinket({ id: 'pebbles', col: 75, floor: 4, reach: 6, ...pebbles }),
  shaker({ col: 43, face: 9, long: 110 }),
  shaker({ col: 58.5, face: 12, long: 160 }),
  washday({ land: { at: [1200, 2564] }, col: 59, row: 22 }),
  {
    ...squirrel({ id: 'squirrel', turned: true, range: 44, calm: true }),
    ...stood({ col: 51, face: 8, h: 13 }),
  },

  // Two chairs, for two who would sit head to head. The light between them turns out to be two lights, one for
  // whoever sits below and one for whoever sits above.
  seat({ id: 'chair-below', col: 69, floor: 5, ...drawnAlready }),
  seat({ id: 'chair-above', col: 69, face: 0, ...drawnAlready }),
]
