import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'

const R = Math.round
const cup = still(30, 15, (b) => {
  // Mud and straw against the roof, in the shape of half a cup.
  for (let v = 0; v < 13; v++) {
    const half = R(13 * Math.sqrt(1 - (v / 14) ** 2))
    b.d(ink, 15 - half - 1, v, 2 * half + 2, 2)
    b.d(v % 3 ? '#7b4442' : '#a65d4a', 15 - half, v, 2 * half, 1)
  }
  for (const [u, v] of [[5, 3], [12, 6], [20, 4], [16, 9], [9, 8]]) b.d('#ffcc87', u, v, 3, 1) // prettier-ignore
  b.d('#fff3bb', 23, 2, 4, 1)
})

const kind = {
  layer: 1,
  start: (it) => (it.fed = 0),
  step(it, w) {
    // Every now and then somebody comes home, and all of them have been hungry since the last time.
    if (w.ticks % 60) return
    it.fed = (it.fed + 0.5) % 16
    if (it.fed === 14.5) w.noise('swallow', it.x, it.y, { soft: true, range: 220 })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    const near = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 150
    const hungry = it.fed > 14
    for (const n of [0, 1, 2]) {
      const up = hungry || near ? 5 : 2
      const wag = w.reduced ? 0 : R(Math.sin(w.time * 5 + n * 2) * (hungry ? 1 : 0))
      const u = x - 9 + 8 * n
      b.disk(ink, u, y - 11 - up + wag, 3, 3)
      b.d('#3a4570', u - 1, y - 12 - up + wag, 3, 3)
      b.d(hungry ? '#ffcf6d' : '#c57351', u - 1, y - 13 - up + wag, 3, hungry ? 2 : 1)
      b.d('#fff3bb', u + 1, y - 11 - up + wag, 1, 1)
    }
    cup(b.ctx, x, y)
  },
}

/** A swallow's nest under the roof with three in it. They look at whoever comes up here. */
export const nest = (more = {}) => ({ kind, hang: true, w: 30, h: 22, ...more })
