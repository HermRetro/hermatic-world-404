import { ink } from '../../../art/brush.js'
import { seat } from '../parts/seat.js'
import { trinket } from '../parts/trinket.js'
import { swimmer } from './swimmer.js'
import { brass, glass, plum, rose } from './tones.js'

// The first ground she hangs from, and Ren's shelf under it.
const R = Math.round
const S = Math.sin

/** From 0 to 1 and back, holding still in between: `part` is how much of the time it takes to go. */
export const there = (u, part = 0.2) => Math.min(1, u / part, (1 - u) / part)

/** A towel that lies over a rail. Whoever pulls at it gets it on her feet, which is to say on the ceiling. */
const towels = {
  wide: 36,
  tall: 34,
  lasts: 2.6,
  before: 6,
  prompt: 'Pull',
  sound: 'cloth',
  stands(p) {
    for (const x of [2, 31]) {
      p(ink, x - 1, 0, 5, 31)
      p(brass[1], x, 0, 3, 30)
      p(brass[2], x, 0, 1, 30)
      p(brass[3], x - 1, 30, 5, 3)
    }
    p(ink, 3, 25, 30, 4)
    p(brass[2], 3, 26, 30, 2)
  },
  moves(p, { u }) {
    const down = u === null ? 0 : there(u, 0.16) ** 2
    const long = R(20 - 15 * down)
    const top = R(28 - 23 * down)
    const wide = 16 + R(8 * down)
    const x = 18 - (wide >> 1)
    p(ink, x - 1, top - long - 1, wide + 2, long + 2)
    p(glass[2], x, top - long, wide, long)
    p(glass[3], x, top - 2, wide, 2)
    if (long > 8) for (const v of [5, 9]) p(rose[2], x, top - long + v, wide, 2)
    p(glass[1], x + wide - 2, top - long, 2, long)
  },
}

const bench = {
  wide: 34,
  tall: 14,
  high: 10,
  creaks: 'wood',
  stands(p) {
    for (const x of [3, 27]) {
      p(ink, x - 1, 0, 6, 9)
      p(plum[2], x, 0, 4, 9)
    }
    p(ink, 0, 7, 34, 5)
    p(rose[1], 1, 8, 32, 3)
    p(rose[3], 1, 10, 32, 1)
    p(plum[1], 16, 8, 1, 3)
  },
}

/**
 * Shaking a hanging tree. Its needles fall home, which is up, and one cone does the same; now and then one of
 * them has thought about it and falls the other way.
 */
export const shaker = ({ long = 60, ...more }) =>
  trinket({
    id: 'pine-' + more.col,
    wide: 26,
    tall: 40,
    lasts: 1.8,
    layer: 2,
    prompt: 'Shake',
    sound: 'rustle',
    moves(p, { u, it }) {
      if (u === null) return
      const odd = it.times % 3 === 0
      for (let n = 0; n < 9; n++) {
        const v = Math.min(1, Math.max(0, u * 1.5 - (n % 4) * 0.12))
        const from = 14 + ((n * 11) % (long - 16))
        const way = odd && n % 3 === 0 ? from + 90 * v * v : from * (1 - v * v)
        if (v > 0 && v < 1) p(n % 2 ? rose[2] : rose[0], 3 + ((n * 7) % 21), R(way), 1, 3)
      }
      // It bounces once and rolls to where nobody sees it.
      const fall = Math.min(1, u / 0.35)
      const hop = u > 0.35 && u < 0.6 ? 7 * S(((u - 0.35) / 0.25) * Math.PI) : 0
      const y = odd ? R(long * 0.5 + 130 * u * u) : R(long * 0.5 * (1 - fall * fall) + hop)
      if (u > 0.92) return
      const x = 16 + (u > 0.35 && !odd ? R((u - 0.35) * 16) : 0)
      p(ink, x - 1, y, 6, 7)
      p(brass[1], x, y + 1, 4, 5)
      p(brass[3], x + (R(u * 12) % 2), y + 2, 2, 1)
      p(brass[2], x, y + 4, 3, 1)
    },
    ...more,
  })

// What Ren owns stands on his shelf, and later beside his fire. Both answer.
const kettle = {
  wide: 26,
  tall: 24,
  lasts: 1.7,
  prompt: 'Lift',
  sound: 'kettle',
  moves(p, { u, t, w }) {
    if (u === null) return
    // The lid dances, and out of the spout comes more than fits in.
    const hop = w.reduced ? 3 : R(2 + 2 * Math.abs(S(t * 15)))
    p(ink, 9, 20 + hop, 9, 3)
    p(brass[2], 10, 21 + hop, 7, 1)
    p(brass[3], 12, 23 + hop, 3, 2)
    for (let n = 0; n < 6; n++) {
      const v = (u * 2.4 + n / 6) % 1
      const wide = 2 + R(4 * v)
      p(v > 0.6 ? glass[2] : glass[3], 23 + R(12 * v + 3 * S(n * 3)), 17 + R(26 * v), wide, wide)
    }
  },
}
const plant = {
  wide: 22,
  tall: 40,
  lasts: 2,
  prompt: 'Tickle',
  sound: 'rustle',
  moves(p, { u }) {
    if (u === null) return
    // One leaf gets up, looks about, and lies down again.
    const up = there(u, 0.25)
    for (let n = 0; n < 9; n++) p(rose[2], 10 - n, 30 + R(up * n * 0.9 - (1 - up) * n * 0.6), 2, 2)
    const y = 30 + R(up * 8 - (1 - up) * 5)
    p(ink, 0, y - 1, 5, 6)
    p(rose[3], 1, y, 3, 4)
    if (up > 0.8) for (const x of [1, 3]) p(ink, x, y + 2)
  },
}

/** Everything in the first room that answers besides its puzzles. */
export const plughole = [
  trinket({ id: 'towel-rail', col: 23, face: 8, reach: 3, asks: (it, w) => w.hero.turned ? it.prompt : false, ...towels }),
  seat({ id: 'plughole-bench', col: 6, face: 10, ...bench }),
  shaker({ col: 11, face: 10, long: 78 }),
  swimmer({ col: 34.6, floor: 5, from: 26, to: 31, rows: [5, 9] }),
  trinket({ id: 'kettle', col: 29.875, floor: 14, reach: 3, when: '!door', ...kettle }),
  trinket({ id: 'plant', col: 31.875, floor: 14, reach: 2, when: '!door', ...plant }),
  trinket({ id: 'kettle-isle', col: 26, floor: 43, when: 'door', ...kettle }),
  trinket({ id: 'plant-isle', col: 29, floor: 43, when: 'door', ...plant }),
]
