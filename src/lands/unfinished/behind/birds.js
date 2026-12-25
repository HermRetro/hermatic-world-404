import { smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { behindOf } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'

// Birds of three strokes. They go round over the Hall; when she sits they come down on a line between two pins, and all
// of them look the same way.
const R = Math.round
const S = Math.sin
const many = 11
const half = 104
const [tone, seat] = ['#c9dcf2', '#6fa4d8']
const startles = ['thud', 'crack', 'roar', 'pop', 'bell', 'splash']
const sag = (u) => 20 * (1 - (u / half) ** 2)

const own = Array.from({ length: many }, (_, n) => ({
  perch: -half + 22 + n * 16 + R(5 * speck(n, 1, 44)),
  late: n * 0.13 + speck(n, 2, 44) * 0.2,
  off: (speck(n, 3, 44) - 0.5) * 46,
  beat: speck(n, 4, 44),
}))

export const birds = (rest) => ({
  ...rest,
  act: {
    name: 'birds',
    start(it) {
      it.flown = 20
      it.sits = 0
      it.way = 1
    },
    hear(it, name) {
      if (startles.includes(name)) it.sits = Math.min(it.sits, 0.2)
    },
    hold(it, w) {
      it.sits = w.quiet >= 1 ? 1 : 0
      looks(it, w)
    },
    step(it, w, dt) {
      it.flown += dt * 0.34
      it.sits = toward(it.sits, w.quiet >= 1 ? 1 : 0, dt / (w.quiet >= 1 ? 4 : 1.8))
      looks(it, w)
    },
    paint(it, b, s) {
      const [x, y] = [R(it.x), R(it.y)]
      for (const end of [-half, half]) {
        b.d(seat, x + end, s.top, 1, Math.max(0, y - s.top))
        b.d('#c57351', x + end - 1, y - 3, 3, 6)
      }
      for (let u = -half; u <= half; u++) b.d(seat, x + u, y + R(sag(u)))
      for (const [n, one] of own.entries()) {
        // One after the other, and the last one takes its time.
        const g = smooth(Math.max(0, Math.min(1, it.sits * 1.9 - 0.08 * n)))
        const u = it.flown - one.late
        const fx = x + 230 * (S(u) * 0.8 + 0.2 * S(u * 2.3 + 1))
        const fy = y - 26 + 40 * S(u * 1.7 + 2) + one.off
        const [px, py] = [x + one.perch, y + sag(one.perch)]
        const [bx, by] = [R(fx + (px - fx) * g), R(fy + (py - fy) * g - 22 * S(g * Math.PI))]
        if (g === 1) sitting(b, bx, by, it.way, s.w.reduced ? 1 : (s.t * 0.21 + one.beat) % 1)
        else flying(b, bx, by, Math.floor((s.w.reduced ? 0 : s.t * (g ? 5 : 2.6)) + one.beat * 2) % 2)
      }
    },
  },
})

function looks(it, w) {
  if (it.hint) it.way = Math.sign(behindOf(it, w, it.hint).x - it.x) || 1
}

function flying({ line }, x, y, up) {
  const v = up ? -4 : 2
  line(tone, x - 7, y + v, x - 1, y, 1)
  line(tone, x + 1, y, x + 7, y + v, 1)
  line(tone, x, y, x, y + 2, 1)
}

function sitting({ line, d }, x, y, way, beat) {
  const bows = beat < 0.06 ? 1 : 0
  line(tone, x - 3 * way, y - 1, x, y - 6 + bows, 1)
  line(tone, x, y - 6 + bows, x + 3 * way, y - 7 + 2 * bows, 1)
  line(tone, x - 3 * way, y - 1, x + way, y - 1, 1)
  d(tone, x, y - 1, 1, 2)
}
