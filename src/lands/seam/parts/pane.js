import { rings } from '../../kit/parts/instruments/rings.js'
import { ink, paper, wood } from '../look/tones.js'
import { pattern, spine } from './volume.js'

// A clouded pane at the end of the Rim. Struck by the fork, or once the great crystal has sung, it is clear, and
// one looks out over a desk like a plain. Somebody has left a book open there.
const R = Math.round
export const size = { wide: 104, tall: 46 }
const clear = (it) => (it.pane ??= it.land.things.find((one) => one.name === 'pane'))?.open

const view = {
  layer: -2,
  // A rubbing of the open page fits the five labels above the gaps.
  acceptsTool: (it) => clear(it),
  touchedBy: {
    ink(it, w) {
      w.set(it.land, 'pattern', true, true)
      w.noise('paper', it.x, it.y - 25)
    },
  },
  paint(it, b, w) {
    if (!clear(it)) return
    const { d } = b
    const [x, y] = [R(it.x) - size.wide / 2, R(it.y) - size.tall]
    // Far off the shelves of the large library, then the desk, and on it the book.
    d('#1f2a4a', x, y, size.wide, size.tall)
    for (let n = 0; n < 17; n++) {
      const high = 7 + ((n * 7) % 6)
      d(n % 3 ? '#2b3a5e' : '#35496f', x + n * 6 + 1, y + 14 - high, 5, high)
    }
    d('#4f6076', x, y + 14, size.wide, 1)
    d(wood.shade, x, y + 15, size.wide, size.tall - 15)
    d(wood.face, x, y + 15, size.wide, 3)
    for (let n = 0; n < 6; n++) d(wood.dark, x + ((n * 37) % 90), y + 21 + n * 4, 14, 1)
    const [left, top] = [R(it.x) - 48, y + 10]
    for (const n of [2, 1, 0]) d(n % 2 ? paper.shade : paper.face, left - n, top + 3 + n, 96 + 2 * n, 32)
    d(ink, left, top + 2, 96, 1)
    d(paper.light, left, top + 3, 96, 30)
    for (const [n, volume] of pattern.entries()) spine(b, volume, left + 8 + n * 16, top + 5, 26)
    d(paper.shade, left + 47, top + 2, 1, 3)
    d(paper.shade, left + 47, top + 31, 1, 3)
    if (w.on(it.land, 'pattern')) {
      for (let n = 0; n < 5; n++) d('#83536a', left + 11 + n * 16, top + 32, 10)
    }
    if (!w.reduced && w.time % 9 < 0.3) d('#ffffff', left + 12, top + 6, 2, 1)
  },
}

/** The view and the pane before it. */
export const lookout = (options = {}) => [
  { ...options, kind: view, w: size.wide, h: size.tall, free: true },
  rings({
    ...options,
    id: 'pane',
    of: 'pane',
    ...size,
    by: 'mines/heart',
    reach: 0,
  }),
]
