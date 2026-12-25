import { once } from '../../../kit/behind/marks.js'
import { between } from '../../tower/times.js'

// From the clockwork overhead something reaches down into the valley: the lowest end of a pendulum whose other end
// nobody has seen. It needs eight seconds of T for one swing. When she stands it hangs aslant.
const R = Math.round
const radius = 92
const long = 900
const wide = 0.27
const every = 8
const [ink, body, shade, edge, rim] = ['#3b3150', '#584962', '#4a3f58', '#8a6f79', '#e6c28a']

// It is let down once the tower is on its way, and drawn up again before everything lies.
const lift = [
  [7, -760],
  [14, 0],
  [31, 0],
  [38, -760],
]

const disc = once(2 * radius + 4, 2 * radius + 4, (b) => {
  const c = radius + 1
  b.disk(ink, c, c, radius + 1)
  b.disk(rim, c - 1, c + 1, radius)
  b.disk(body, c, c, radius - 1)
  b.disk(shade, c + 5, c - 5, radius - 9)
  b.disk(body, c, c, radius - 16)
  b.disk(ink, c, c, 30)
  b.disk(edge, c, c, 28)
  b.disk(shade, c, c, 25)
  // A face that has been worn off, or that was never finished.
  for (const u of [-10, 7]) b.d(ink, c + u, c - 6, 4, 5)
  b.d(ink, c - 6, c + 9, 13, 1)
  for (let n = 0; n < 24; n++) {
    const a = (n * Math.PI) / 12
    b.d(edge, c + R(Math.cos(a) * (radius - 13)), c + R(Math.sin(a) * (radius - 13)), 3, 3)
  }
})

export const pendulum = {
  name: 'pendulum',
  paint(it, { ctx, d }, s) {
    const { t } = it.land.kept
    const up = between(lift, t)
    if (up <= -700) return
    const a = s.w.reduced ? 0.12 : wide * Math.sin((t * 2 * Math.PI) / every)
    const [x0, y0] = [it.x, it.y + up - long]
    const [x, y] = [R(x0 + long * Math.sin(a)), R(y0 + long * Math.cos(a))]
    if (x > s.right + radius || x < s.left - radius - 260) return
    // The rod, row by row as far as it is in the picture, a run of equal rows at a time.
    const to = Math.min(s.bottom, y - radius)
    let from = Math.max(s.top, R(y0))
    const at = (v) => R(x0 + (v - y0) * Math.tan(a))
    for (let v = from + 1; v <= to; v++) {
      if (at(v) === at(from) && v < to) continue
      const u = at(from)
      d(ink, u - 6, from, 13, v - from)
      d(body, u - 5, from, 11, v - from)
      d(rim, u - 5, from, 1, v - from)
      from = v
    }
    ctx.drawImage(disc(), x - radius - 1, y - radius - 1)
  },
}
