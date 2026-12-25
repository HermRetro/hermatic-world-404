import { ink } from '../../../art/brush.js'
import { poses } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'

// Over the Works hang the moons that are not in use: a sliver, a half, one with a bite, and an empty hook. They are
// as thin as a plate. While she sits they turn round, each on its thread, and have laths on their backs.
const R = Math.round
const turns = 6
const pale = ['#c9c8b0', '#a8a490', '#8a879a']
const back = ['#7c4650', '#5c344a', '#a85c50']

// How much of each is lit, and how large it is: 1 full, -1 a sliver from the other side.
const phases = [
  [0.22, 25],
  [0.5, 32],
  [-0.72, 21],
  [1, 14],
]
const shows = poses(
  72,
  74,
  (b, key) => {
    const { d } = b
    const [n, turn] = [Math.floor(key / 10), key % 10]
    const [lit, r] = phases[n]
    const face = Math.cos((turn * Math.PI) / turns)
    const squeeze = Math.max(0.05, Math.abs(face))
    for (let v = -r; v <= r; v++) {
      const half = Math.sqrt(r * r - v * v)
      // The edge between the lit and the dark part is an arch itself.
      const from = lit > 0 ? half * (1 - 2 * lit) : -half
      const to = lit > 0 ? half : half * (2 * -lit - 1)
      const way = face < 0 ? -1 : 1
      const [a, z] = [from * way * squeeze, to * way * squeeze].sort((p, q) => p - q)
      const [x, wide] = [R(a), Math.max(1, R(z) - R(a))]
      const y = 40 + v
      // The part in the dark is there as well.
      const all = Math.max(1, R(half * squeeze))
      d(ink, -all - 1, y, 2 * all + 2, 1)
      d('#2c3260', -all, y, 2 * all, 1)
      if (face >= 0) {
        d(pale[0], x, y, wide, 1)
        const spot = Math.sin(v * 0.31 + n) * Math.sin(v * 0.13 + 2 * n)
        if (spot > 0.25) d(pale[1], x + wide * 0.35, y, wide * 0.3, 1)
      } else {
        d(back[v % 7 ? 1 : 0], x, y, wide, 1)
        d(back[2], x, y, 1, 1)
      }
    }
    // The ring it hangs by.
    d(ink, -2, 40 - r - 5, 5, 6)
    d('#d4825f', -1, 40 - r - 4, 3, 4)
    d(ink, 0, 40 - r - 3, 1, 2)
  },
  0,
)

const thread = '#6a6488'
const places = [
  [-330, 92, 1],
  [-228, 26, 0],
  [-136, 118, 3],
  [-60, 52, null],
  [58, 84, 2],
]

export const moons = {
  name: 'moons',
  begin(it) {
    it.turn = 0
  },
  step(it, w, dt) {
    it.turn = toward(it.turn, w.quiet >= 1 ? 1 : 0, dt * 0.45)
  },
  hold(it, w) {
    it.turn = w.quiet >= 1 ? 1 : 0
  },
  paint(it, { d, ctx }, s) {
    for (const [i, [dx, dy, n]] of places.entries()) {
      const x = R(it.x + dx + 2.4 * Math.sin(s.t * 0.7 + i * 2))
      const y = it.y + dy
      const top = Math.max(s.top, it.y - 260)
      const end = n === null ? y : y + 40 - phases[n][1] - 5
      d(thread, x, top, 1, end - top)
      if (n === null) {
        // The one that is out at work has left its hook.
        d('#a9a2c0', x, y, 2, 8)
        d('#a9a2c0', x - 5, y + 7, 6, 2)
        d('#a9a2c0', x - 6, y + 3, 2, 5)
        continue
      }
      const turn = R(Math.min(1, Math.max(0, it.turn * 1.4 - i * 0.1)) * turns)
      shows(ctx, x, y, n * 10 + turn)
    }
  },
}
