import { ink } from '../../../art/brush.js'
import { row } from '../look/place.js'

// What hangs from the batten over everything and turns in the draught: it swings when she runs past beneath it, and
// comes to rest when she does.
const R = Math.round
const { sin, cos, round, abs, sign, max } = Math
const cord = '#c9d4dc'

const shapes = {
  bird({ d, line }, x, y, flat) {
    line('#dfeeff', x - 8 * flat, y - 3, x, y, 1)
    line('#dfeeff', x, y, x + 8 * flat, y - 3, 1)
    d('#a9cdf0', x - 1, y, 3, 2)
  },
  star({ d }, x, y, flat) {
    const w = max(1, round(3 * abs(flat)))
    d('#ffcc87', x - w, y, 2 * w + 1, 1)
    d('#ffcc87', x, y - 3, 1, 7)
    d('#fff3bb', x, y, 1, 1)
  },
  fish({ d }, x, y, flat) {
    const w = max(1, round(7 * abs(flat)))
    const way = sign(flat) || 1
    d(ink, x - w - 1, y - 3, 2 * w + 2, 7)
    d('#a45658', x - w, y - 2, 2 * w, 5)
    d('#ffb27e', x - w, y - 2, 2 * w, 1)
    d('#a45658', x - way * (w + 3), y - 3, 3, 7)
    d('#fff3bb', x + way * (w - 2), y - 1, 1, 1)
  },
}

const kind = {
  layer: -5,
  start(it) {
    it.turned = 0
    it.pace = 0.3
    it.swing = it.push = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const close = abs(h.x - it.x) < 90 && abs(h.y - it.y - it.long) < 190
    const goal = close && abs(h.vx) > 60 ? 2.4 : w.quiet >= 1 ? 0.06 : 0.35
    it.pace += (goal - it.pace) * dt * 0.9
    it.turned += it.pace * dt
    if (close && abs(h.vx) > 60) it.push = sign(h.vx) * 5
    it.push *= 1 - 0.7 * dt
    it.swing = it.push * sin(w.time * 2.1)
  },
  paint(it, b, w) {
    const { d, line } = b
    const top = row(1) - 1
    const x = R(it.x)
    const y = R(it.y) + it.long
    const turn = w.reduced ? 0.4 : it.turned
    const lean = w.reduced ? 0 : it.swing
    line(cord, x, top, x + R(lean), y, 1)
    for (const [n, what] of it.what.entries()) {
      // Two sticks across each other, seen from the side while they turn.
      const a = turn + (n * Math.PI) / 2 + (n > 3 ? 0.7 : 0)
      const u = x + R(lean + cos(a) * it.wide * (n > 3 ? 0.5 : 1))
      const from = y + 5 + (n % 2) * 3
      line('#9f514b', x + R(lean), from, u, from, 1)
      const drop = 14 + ((n * 11) % 23)
      d('#6fa4d8', u, from + 1, 1, drop)
      shapes[what](b, u, from + drop + 3, sin(a) * 0.7 + 0.3)
    }
    d(ink, x + R(lean) - 2, y - 1, 5, 11)
    d('#c57351', x + R(lean) - 1, y, 3, 9)
  },
}

/** `what` a list of `bird`, `star`, `fish`, `long` pixels it hangs down, `wide` its arms. */
export const hung = ({ what, long = 60, wide = 34, ...more }) => ({
  kind,
  what,
  long,
  wide,
  w: 2 * wide,
  h: 20,
  free: true,
  ...more,
})
