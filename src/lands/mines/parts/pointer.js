import { ink } from '../../../art/brush.js'
import { up } from '../../kit/parts/creatures/mole.js'

// A mole that knows what is under the Canon. It looks out when somebody strikes the low stone, says nothing, and
// points down.
const R = Math.round
const [stays, points] = [4.2, 0.9]

const kind = {
  layer: 1,
  reach: 10,
  animal: true,
  start(it) {
    it.at = -99
  },
  hear(it, w, call) {
    if (call.voice !== 'low' || w.time - it.at < stays) return
    it.at = w.time
    w.noise('dig', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y - 5,
      count: 8,
      spread: 50,
      vy: -50,
      gravity: 260,
      colors: ['#3a3656', '#605878'],
    })
  },
  prompt: (it, w) => (w.time - it.at < stays ? null : 'Knock'),
  wants: () => null,
  use(it, w) {
    w.call('tap', it.x, it.y - 4, it, 60)
    return 'operate'
  },
  step(it, w) {
    const past = w.time - it.at
    // Three taps on the ground, for whoever does not see well either.
    if (past > points && past < 3 && Math.floor(past * 2) !== Math.floor((past - 1 / 120) * 2))
      w.noise('tap', it.x, it.y)
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const past = w.time - it.at
    if (past < stays) {
      const out = Math.min(1, past * 6, (stays - past) * 5)
      const dir = Math.sign(w.hero.x - it.x) || 1
      up(b, x, y - 2, dir, undefined, Math.max(1, R(12 * out)))
      if (past > points && past < 3.4) {
        const beat = w.reduced ? 0 : past * 2 - Math.floor(past * 2) < 0.4 ? 2 : 0
        const u = x + dir * 9
        b.d(ink, u - 2, y - 9 + beat, 4, 9)
        b.d('#e79a8b', u - 1, y - 8 + beat, 2, 7)
        b.d(ink, u - 4, y - 3 + beat, 8, 2)
        b.d('#e79a8b', u - 1, y - 2 + beat, 2, 2)
      }
    }
    for (let n = 0; n < 6; n++) {
      const half = 5 + n * 2
      b.d(ink, x - half - 1, y - 6 + n, 2 * half + 2, 1)
      b.d(n < 2 ? '#605878' : '#3a3656', x - half, y - 6 + n, 2 * half, 1)
    }
    for (const [u, v] of [
      [-7, -2],
      [3, -3],
      [8, -1],
    ])
      b.d('#a9a2c0', x + u, y + v, 2, 1)
  },
}
export const pointer = (options) => ({ kind, w: 24, h: 10, ...options })
