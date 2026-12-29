import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { trinket } from '../parts/trinket.js'
import { seat } from '../parts/seat.js'
import { signs } from '../texts.js'
import { whistling, whistle } from './cabin.js'
import { castle } from './castle.js'
import { there } from './plughole.js'
import { brass, cream, glass, rose } from './tones.js'

// Sand below, and sand above with footprints on it.
const R = Math.round
const S = Math.sin

/** A ball for the beach overhead. It comes back by itself; there is a slope, and somebody. */
const ball = {
  wide: 18,
  tall: 18,
  lasts: 2.6,
  layer: 1,
  prompt: 'Kick',
  sound: 'drum',
  moves(p, { u, it }) {
    const way = it.times % 2 ? 1 : -1
    const v = u === null ? 0 : u
    const x = R(62 * S(v * Math.PI) * way)
    const y = R(34 * Math.abs(S(v * Math.PI * 3)) * (1 - v))
    const turn = R(v * 12) % 4
    for (let j = -8; j <= 8; j++) {
      const half = R(Math.sqrt(72 - j * j))
      p(ink, 9 + x - half, 8 + y + j, 2 * half, 1)
      if (half < 2) continue
      p(
        [rose[2], cream, glass[2], cream][(((j + 8) >> 2) + turn) % 4],
        10 + x - half,
        8 + y + j,
        2 * half - 2,
        1,
      )
    }
    p(cream, 5 + x, 11 + y, 3, 2)
  },
}

/** A bucket and a spade, waiting for whoever builds next. */
const spade = {
  wide: 24,
  tall: 24,
  lasts: 1.6,
  prompt: 'Turn over',
  sound: 'sand',
  stands(p) {
    p(ink, 15, 0, 2, 22)
    p(brass[2], 15, 6, 1, 16)
    p(ink, 12, 21, 8, 3)
    p(brass[3], 13, 22, 6, 1)
  },
  moves(p, { u }) {
    // Turned over it is a tower for a moment, and then it is only sand.
    const up = u === null ? 0 : R(9 * there(u, 0.2))
    for (let j = 0; j < 10; j++) {
      const half = 4 + (j >> 2)
      p(ink, 6 - half, j + up, 2 * half, 1)
      p(j === 9 ? rose[3] : rose[1], 7 - half, j + up, 2 * half - 2, 1)
    }
    if (up) for (let j = 0; j < up; j++) p(j % 3 ? brass[3] : brass[2], 2, j, 8, 1)
  },
}

export const beach = [
  seat({ id: 'deckchair-seat', col: 152, floor: 47, reach: 4, wide: 34, tall: 30, high: 7, looks: 1 }),
  castle({ col: 148.4, floor: 48 }),
  trinket({ id: 'spade', col: 150.35, floor: 47, reach: 2, touchedBy: { bobbin: true }, ...spade }),
  trinket({ id: 'beach-ball', col: 134, face: 37, ...ball }),
  whistling({ col: 155.5, floor: 47 }),
  whistle({ col: 155.5, floor: 47 }),
  at(
    155,
    46,
    sign({ id: 'back-soon', text: signs.beachCabin, look: 'panel', font: 'small', up: 41, dx: 8 }),
  ),
]
