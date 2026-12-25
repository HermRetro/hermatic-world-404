import { speck } from '../../kit/paint/raster.js'
import { px, py } from '../look/places.js'
import { levelOf } from './house.js'

// Water striders. They stand on the skin of the water wherever it is just now, and row aside for whoever comes.
const R = Math.round
const reach = 60

const kind = {
  layer: 1,
  start(it) {
    it.each = Array.from({ length: it.count }, (_, n) => {
      const home = px(it.from) + speck(n, it.from, 4) * (px(it.to + 1) - px(it.from))
      return { home, x: home, goal: home, next: speck(n, it.from, 5) * 3, from: home, at: -9 }
    })
  },
  step(it, w) {
    const h = w.hero
    const top = levelOf(it.land, it.of)
    for (const [n, one] of it.each.entries()) {
      const near = Math.abs(h.x - one.x) < reach && Math.abs(h.y - top) < 46
      if (w.time > one.next || (near && w.time - one.at > 0.5)) {
        one.from = one.x
        one.at = w.time
        const flee = near ? Math.sign(one.x - h.x || 1) * 40 : (speck(n, R(w.time * 3), 6) - 0.5) * 44
        const back = Math.max(-1, Math.min(1, (one.home - one.x) / 80)) * 12
        one.goal = Math.max(px(it.from) + 6, Math.min(px(it.to + 1) - 6, one.x + flee + back))
        one.next = w.time + 1.2 + speck(n, R(w.time * 7), 7) * 3
      }
      const u = Math.min(1, (w.time - one.at) / 0.35)
      one.x = one.from + (one.goal - one.from) * (1 - (1 - u) ** 2)
    }
  },
  paint(it, { d }, w) {
    const top = R(levelOf(it.land, it.of))
    if (top > py(it.floor) - 6) return
    for (const one of it.each) {
      const x = R(w.reduced ? one.home : one.x)
      const y = top - 2
      const pull = !w.reduced && w.time - one.at < 0.2 ? 1 : 0
      d('#0b1f2c', x - 2, y - 1, 5, 2)
      for (const s of [-1, 1]) {
        d('#0b1f2c', x + s * (4 - pull), y, 2, 1)
        d('#0b1f2c', x + s * (6 - pull * 2), y + 1, 2, 1)
        d('#cfeadb', x + s * (6 - pull * 2) - 1, y + 2, 4, 1)
      }
    }
  },
}
export const striders = ({ of, from, to, floor, count = 4 }) => ({
  kind,
  of,
  from,
  to,
  floor,
  count,
  x: px((from + to + 1) / 2),
  y: py(floor),
  w: px(to + 1) - px(from),
  h: 16,
  free: true,
})
