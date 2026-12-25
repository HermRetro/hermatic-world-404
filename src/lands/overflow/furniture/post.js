import { speck } from '../../kit/paint/raster.js'

// The post in the pigeonholes sorts itself. A letter slides out, goes along the shelf as if it knew where, and is
// put away again. While somebody walks by, everything keeps still; whoever sits down sees it done properly.
const R = Math.round
// The pigeonholes of look/walls.js.
const [across, down] = [24, 16]
const stages = [1.2, 3.2, 1.2]
const pause = 2.6

const kind = {
  layer: -6,
  start(it) {
    it.trip = it.wait = 0
    it.age = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const busy = Math.abs(h.vx) > 20 && Math.abs(h.x - it.x) < it.w / 2 + 60
    if (busy) return
    if (it.wait > 0) {
      it.wait -= dt * (w.quiet >= 1 ? 2.5 : 1)
      return
    }
    it.age += dt
    if (it.age < stages[0] + stages[1] + stages[2]) return
    w.noise('paper', it.x, it.y - it.h / 2, { volume: 0.35 })
    it.age = 0
    it.trip++
    it.wait = pause
  },
  paint(it, { d }, w) {
    if (it.wait > 0 && it.trip) return
    const [left, top] = [it.first * across, it.upper * down + 4]
    const many = [Math.floor(it.w / across), Math.floor(it.h / down)]
    const pick = (n) => Math.floor(speck(it.trip, n, 17) * 997)
    // Along one shelf, never across a pillar of the wall.
    const row = pick(1) % many[1]
    const [from, to] = [pick(2) % many[0], pick(3) % many[0]]
    const [out, go] = stages
    const part = w.reduced ? 1 : Math.max(0, Math.min(1, (it.age - out) / go))
    const smooth = part * part * (3 - 2 * part)
    const x = R(left + (from + (to - from) * smooth) * across + 6)
    const y = R(top + row * down + 5)
    const shown = Math.min(1, it.age / out, (out + go + stages[2] - it.age) / stages[2])
    const high = Math.max(1, R(9 * shown))
    d('#11152f', x - 1, y + 9 - high, 15, high + 1)
    d('#fff3d6', x, y + 9 - high, 13, high)
    if (high < 5) return
    d('#c9a08a', x, y + 9 - high, 13, 1)
    d('#9f5b66', x + 9, y + 11 - high, 3, 3)
    d('#7d7ca4', x + 2, y + 13 - high, 6, 1)
  },
}

/** `at` are the columns and rows of the land between which it works: from, to, upper, lower. */
export const post = ({ at: [from, to, upper, lower] }) => {
  const [left, top] = [-2640 + from * 16, 2564 + upper * 16]
  const [first, above] = [Math.ceil(left / across), Math.ceil((top - 4) / down)]
  return {
    kind,
    first,
    upper: above,
    x: (left - 2640 + to * 16) / 2,
    y: 2564 + lower * 16,
    w: (to - from) * 16,
    h: (lower - upper) * 16,
    free: true,
  }
}
