import { hull, smooth } from '../../kit/behind/marks.js'
import { apart, taken } from '../../kit/behind/apart.js'
import { minuteAt } from './dial.js'

// Once, and not before her third visit, a shadow falls on the dial from outside. It is that of an arrow as large as a
// house. It comes to rest with its tip on the minute hand and pushes it back by five minutes, and then it leaves.
const outline = [
  [0, 0],
  [0, 17],
  [4, 13],
  [7, 19],
  [9, 18],
  [6, 12],
  [11, 12],
].map(([x, y]) => [x * 13, y * 13])
const radius = 180
const [comes, rests, goes] = [5, 9, 14]
// So far it pushes the hand, in hours.
const most = 5 / 60

const kind = {
  always: true,
  layer: -6,
  start(it) {
    it.age = -1
    it.waits = 0
  },
  step(it, w, dt) {
    const dial = (it.dial ??= it.land.things.find((one) => one.name === 'dial'))
    // The hand catches up again within a minute.
    dial.slip = Math.max(0, (dial.slip ?? 0) - (dt * most) / 50)
    if (it.age < 0) {
      const near = Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 330
      if (!near || w.kept(it) || w.visits('clockwork') < 3 || taken('arrow', w, it.land.id)) return
      if ((it.waits += dt) < 9) return
      apart('arrow', w, it.land.id)
      w.keep(it)
      it.age = 0
    }
    const before = it.age
    it.age += dt
    // The tip follows the hand until it has touched it.
    if (it.age < 7.5) it.tip = minuteAt(dial, w)
    if (it.age > 7 && it.age < 7.5) dial.slip = most * 2 * (it.age - 7)
    if (before < 7 && it.age >= 7) {
      w.noise('tock', it.tip[0], it.tip[1], { range: 900 })
      w.noise('click', it.tip[0], it.tip[1], { range: 900, volume: 0.5 })
    }
    if (it.age > goes) it.age = -1
  },
  paint(it, b, w) {
    if (it.age < 0 || !it.tip) return
    const out = it.age < comes ? 1 - smooth(it.age / comes) : smooth((it.age - rests) / (goes - rests))
    // With reduced motion it is seen at three places only.
    const away = w.reduced ? Math.ceil(out * 2) / 2 : out
    // It comes across the glass, from the side that lies opposite the hand, and points outwards.
    const [m, n] = it.tip.map((one, k) => (one > [it.x, it.y][k] ? -1 : 1))
    const [x, y] = [it.tip[0] + 330 * m * away, it.tip[1] + 270 * n * away]
    // It lies on the glass and nowhere else.
    const onGlass = {
      d(color, u, v, wide) {
        const half = Math.sqrt(Math.max(0, radius * radius - (v - it.y) ** 2))
        const [from, to] = [Math.max(u, it.x - half), Math.min(u + wide, it.x + half)]
        if (to > from) b.d(color, from, v, to - from)
      },
    }
    b.ctx.globalAlpha = 0.42
    hull(
      onGlass,
      '#1a1230',
      outline.map(([u, v]) => [x + m * u, y + n * v]),
    )
    b.ctx.globalAlpha = 1
  },
}

/** It finds the dial by its name and lies where that hangs. */
export const shade = (options) => ({ kind, w: 2 * radius, h: 2 * radius, free: true, ...options })
