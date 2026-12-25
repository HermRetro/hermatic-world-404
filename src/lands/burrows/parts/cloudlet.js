import { cream } from '../../../art/brush.js'

const R = Math.round
const pace = 9

const kind = {
  returns: true,
  layer: 3,
  start(it) {
    it.awake = 0
    it.far = 0
  },
  step(it, w, dt) {
    const box = it.land.things.find((one) => one.name === it.of)
    if (!it.awake && !box?.open[it.drawer]) return
    it.awake += dt
    if (it.awake < 1.2) return
    it.far += dt * pace
    const goal = it.homeY - 22 - 5 * Math.sin(it.far * 0.05)
    it.x = it.homeX + it.far
    it.y += (goal - it.y) * Math.min(1, dt * 0.8)
  },
  paint(it, b, w, t) {
    const thin = Math.max(0, 1 - Math.max(0, it.far - 230) / 60)
    if (!thin) return
    const [x, y] = [R(it.x), R(it.y)]
    if (!it.awake) return
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * thin
    // It opens one eye as it leaves, and shuts it again.
    const up = Math.min(1, it.awake)
    const wide = R(4 + 5 * up)
    for (const v of [1, 0]) {
      const tone = v ? '#8993ae' : '#c9d7e8'
      b.disk(tone, x - 5, y - 6 + v, wide - 3, 3 + up)
      b.disk(tone, x + 5, y - 6 + v, wide - 2, 3 + up)
      b.disk(tone, x, y - 8 + v, wide - 2, 3 + 2 * up)
    }
    b.d(cream, x - 5, y - 12, 7, 1)
    const awake = it.awake > 0.4 && it.awake < 2.6
    b.d('#3a3656', x - 3, y - 7, 2, awake ? 2 : 1)
    b.d('#3a3656', x + 3, y - 7, 2, 1)
    if (it.awake > 3 && !w.reduced) b.d('#c9d7e8', x + 9, y - 14 - (R(t * 2) % 4), 2, 1)
    ctx.globalAlpha = before
  },
}

/**
 * A very small cloud that sleeps in a drawer. Once somebody opens it, it gets out, drifts along the roof and is
 * gone; the next time she comes it is back in there.
 */
export const cloudlet = ({ of, drawer, ...more }) => ({ kind, of, drawer, free: true, ...more })
