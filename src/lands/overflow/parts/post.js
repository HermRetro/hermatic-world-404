import { emit } from '../../../lighting/lights.js'
import { board, ride, summon } from '../../kit/parts/rides/ride.js'
import { sprite } from '../../kit/parts/rides/art.js'

// The way back to the top: a round green cushion of a button on a post, with an arrow on it. It rises out
// of the ground with her and sinks again when she has got off.
const ink = '#0e1530'
const R = Math.round
const thick = 14
// So long it waits up there for somebody who called it.
const patience = 7

const cushion = sprite(48, 20, (b) => {
  b.d(ink, 3, 2, 42, 14)
  b.d(ink, 1, 5, 46, 9)
  b.d('#1f6a58', 2, 6, 44, 7)
  b.d('#1f6a58', 4, 3, 40, 12)
  b.d('#3fae86', 3, 5, 42, 6)
  b.d('#3fae86', 5, 3, 38, 8)
  b.d('#86ffdc', 7, 3, 30, 1)
  b.d('#6fd9ad', 5, 4, 30, 2)
  // The arrow on it, thick and white.
  b.d('#f7f7ea', 22, 5, 4, 9)
  for (let n = 0; n < 5; n++) b.d('#f7f7ea', 19 + n - 2, 9 - n, 14 - 2 * n - 0, 1)
  b.d(ink, 12, 16, 24, 4)
  b.d('#a9a2c0', 13, 16, 22, 2)
})

export const post = ride({
  w: 48,
  h: 20,
  reach: 3,
  word: 'Ride',
  stance: 'stand',
  seat: { y: 18 },
  deck: { half: 22, up: 18 },
  oneway: true,
  lingers: patience,
  bore: { w: 64, h: 48 },
  bare: true,
  pull: 0,
  run: 'grip',
  stride: 90,
  step(it, w) {
    const h = w.hero
    // Stepping on it does nothing. A landing is as good as a hand.
    if (h.ground === it && h.landing > 0.07 && !it.trip && it.bound === null && it.s < 1)
      board(it, w, h, 0)
  },
  depart: (it, w) => w.puff({ x: it.x, y: it.y - 4, wide: 20, count: 12, vy: -14, spread: 40 }),
  live(it, b) {
    const [{ x, y }] = it.ends
    const { f } = b.ctx.getTransform()
    const from = Math.max(R(it.y) - 2, -f - 4)
    const to = Math.min(y + 2, b.ctx.canvas.height - f + 4)
    if (to > from) {
      b.d(ink, x - thick / 2 - 1, from, thick + 2, to - from)
      b.d('#605878', x - thick / 2, from, thick, to - from)
      b.d('#a9a2c0', x - thick / 2, from, 4, to - from)
      b.d('#f7f7ea', x - thick / 2, from, 1, to - from)
      for (let v = Math.ceil((from - y) / 48) * 48 + y; v < to; v += 48)
        b.d(ink, x - thick / 2, v, thick, 2)
    }
    b.d(ink, x - 24, y - 4, 48, 8)
    b.d('#3a3656', x - 23, y - 3, 46, 6)
    b.d('#a9a2c0', x - 23, y - 3, 46, 1)
  },
  paint(it, b) {
    cushion(b.ctx, R(it.x), R(it.y))
    emit(b.ctx, it.x, it.y - 12, 44, '#86ffdc', 0.5)
  },
  light: (it) => ({ x: it.x, y: it.y - 12, radius: 44 }),
})

export { summon }
