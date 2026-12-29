import { ink } from '../../../art/brush.js'
import { trinket } from '../parts/trinket.js'
import { there } from './plughole.js'
import { brass, cream, glass, plum, rose } from './tones.js'

// Where the basket ends somebody goes fishing, measures the water with three bowls, and rings for a boat.
const R = Math.round
const S = Math.sin

/** Three bowls on a stair of boxes. They stand dry; when the water has been up they are full to the brim. */
const bowls = {
  wide: 38,
  tall: 24,
  lasts: 1.3,
  rings: true,
  prompt: 'Tap',
  sound: ['spoon', 'glass-note', 'porcelain'],
  stands(p) {
    for (const [n, tall] of [1, 7, 13].entries()) {
      const x = n * 13
      if (n) {
        p(ink, x, 0, 12, tall)
        p(plum[2], x + 1, 0, 10, tall - 1)
        p(rose[1], x + 1, tall - 2, 10, 1)
      }
      for (let j = 0; j < 6; j++) {
        const half = [2, 3, 4, 5, 5, 6][j]
        p(ink, x + 6 - half, tall + j, 2 * half, 1)
        if (j) p(j > 4 ? cream : glass[2], x + 7 - half, tall + j, 2 * half - 2, 1)
      }
    }
  },
  each(it, w) {
    if (w.on(it.land, 'tide')) it.full = true
  },
  moves(p, { u, it }) {
    for (const [n, tall] of [1, 7, 13].entries()) {
      const x = n * 13
      if (it.full) {
        p('#f3a672', x + 2, tall + 5, 8, 1)
        p(cream, x + 3, tall + 5, 2, 1)
      }
      if (u === null || n !== (it.times - 1) % 3) continue
      for (const s of [-1, 1]) p(cream, x + 6 + s * (4 + R(4 * u)), tall + 8, 1, 3)
    }
  },
}

/** What hangs on the hook, by turns. The last of them does not wish to be caught. */
const caught = [
  // A boot, for the right foot.
  (p, x, y) => {
    p(ink, x - 3, y - 11, 6, 11)
    p(ink, x - 3, y - 13, 11, 5)
    p(brass[1], x - 2, y - 10, 4, 9)
    p(brass[2], x - 2, y - 12, 9, 3)
  },
  // One of the stars from under the water.
  (p, x, y) => {
    for (let n = -5; n <= 5; n++) {
      p(cream, x + n, y - 6, 1, 1)
      p(cream, x, y - 6 + n, 1, 1)
    }
    p(brass[3], x - 2, y - 8, 5, 5)
    p(cream, x - 1, y - 7, 3, 3)
  },
  // Another hook, and what pulls at the other end of it.
  (p, x, y, u) => {
    p(glass[3], x, y - 8, 1, 8)
    p(glass[3], x - 4, y - 9, 5, 1)
    p(glass[3], x - 4, y - 8, 1, 3)
    p(glass[2], x - 4, y - 48 + R(3 * S(u * 40)), 1, 40)
  },
]
const rod = {
  wide: 52,
  tall: 44,
  lasts: 2.8,
  layer: 1,
  prompt: 'Reel in',
  sound: 'ratchet',
  stands(p) {
    p(ink, 0, 0, 9, 7)
    p(brass[1], 1, 1, 7, 5)
    p(brass[2], 1, 4, 7, 2)
    for (let n = 0; n < 40; n++) p(n % 9 < 2 ? rose[2] : brass[2], 5 + n, 4 + R(n * 0.9), 2, 1)
  },
  moves(p, { u, it, t, w }) {
    const up = u === null ? 0 : there(u, 0.35)
    const end = R(-46 + 66 * up)
    p(glass[2], 46, end, 1, 40 - end)
    if (u === null) {
      p(rose[2], 45, -44 + (w.reduced ? 0 : R(S(t * 1.7))), 3, 3)
      return
    }
    if (u > 0.12) caught[(it.times - 1) % caught.length](p, 46, end, u)
  },
}

const bell = {
  wide: 16,
  tall: 38,
  lasts: 1.6,
  rings: true,
  before: 12,
  prompt: 'Ring',
  sound: 'handbell',
  stands(p) {
    p(ink, 1, 0, 5, 37)
    p(plum[2], 2, 0, 3, 36)
    p(rose[1], 2, 0, 1, 36)
    p(ink, 2, 34, 12, 3)
    p(brass[1], 3, 35, 10, 1)
  },
  moves(p, { u, w }) {
    const lean = u === null || w.reduced ? 0 : R(3 * S(u * 24) * (1 - u))
    for (let v = 0; v < 8; v++) {
      const half = v < 1 ? 5 : v < 4 ? 4 : v < 6 ? 3 : 2
      p(ink, 11 - half + lean, 26 + v, 2 * half, 1)
      p(v < 1 ? brass[3] : brass[2], 12 - half + lean, 26 + v, 2 * half - 2, 1)
    }
    p(brass[3], 10 + R(lean * 1.6), 24, 2, 2)
  },
}

export const pier = [
  trinket({ id: 'bowls', col: 89, floor: 45, reach: 1, touchedBy: { fork: true }, ...bowls }),
  trinket({ id: 'rod', col: 92.6, floor: 45, reach: 1, touchedBy: { bobbin: true }, ...rod }),
  trinket({ id: 'pier-bell', col: 90.55, floor: 45, reach: 3, touchedBy: { bobbin: true, fork: true }, ...bell }),
]
