import { cream, ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { toward } from '../../kit/numbers.js'

// The moon draws moths, like any other lamp. At the tail a hook sits in the ring in its upper edge, and Wyn's
// rope takes it down from the post of the loading gauge; the moths go after it. When she sits they settle on it.
const size = 16
const [across, down, radius] = [378, 10.4 * size, 61]
// The top of the post of the loading gauge.
const post = [221, 13 * size + 4]
const swarm = 30
const R = Math.round

export function stepMoths(land, w, dt, it) {
  it.rest = toward(it.rest ?? 0, w.quiet >= 1 ? 1 : 0, dt * 0.5)
}

export function moths({ d }, left, top, { land, w, t }) {
  const { rest = 0 } = land.state.folk.moths ?? {}
  const [mx, my] = [left + across, top + down]
  // The rope comes tight as the moon gets near the roller.
  const reach = mx - land.left
  if (reach < 900 && mx > land.left - 80) {
    const [x, y] = [land.left + post[0], top + post[1]]
    const far = mx - x
    const sag = Math.max(0, (reach - 260) / 9)
    for (let u = 0; Math.abs(u) < Math.abs(far); u += 2 * Math.sign(far)) {
      const n = u / far
      const v = R(y + (my - radius - 8 - y) * n + sag * 4 * n * (1 - n))
      d('#21162a', x + u, v + 1, 2, 2)
      d(R(Math.abs(u)) % 8 < 4 ? '#e8c99a' : '#a5743c', x + u, v, 2, 1)
    }
    d(ink, mx - 5, my - radius - 9, 4, 8)
    d('#8993ae', mx - 4, my - radius - 8, 2, 6)
  }
  const calm = w.reduced ? 1 : rest
  for (let n = 0; n < swarm; n++) {
    const [a, r] = [6.283 * speck(n, 1, 90), radius * (0.35 + 0.62 * speck(n, 2, 90))]
    const [sx, sy] = [mx + r * Math.cos(a), my + r * Math.sin(a)]
    const turn = a + t * (0.5 + 0.7 * speck(n, 3, 90)) * (n % 2 ? 1 : -1)
    const wide = radius + 12 + 34 * speck(n, 4, 90) + 9 * Math.sin(t * 2.3 + n)
    const x = R(sx * calm + (mx + wide * Math.cos(turn)) * (1 - calm))
    const y = R(sy * calm + (my + wide * 0.9 * Math.sin(turn)) * (1 - calm))
    const open = calm > 0.95 || Math.sin(t * 13 + n * 1.9) > 0 ? 3 : 1
    // Dark before the moon, pale beside it.
    const over = Math.hypot(x - mx, y - my) < radius
    const tone = over ? '#5c4a52' : n % 3 ? '#a9a2c0' : cream
    d(tone, x - open, y - (open > 1 ? 1 : 0), open, 2)
    d(tone, x + 1, y - (open > 1 ? 1 : 0), open, 2)
    d(over ? ink : '#77708c', x, y - 1, 1, 3)
  }
}
