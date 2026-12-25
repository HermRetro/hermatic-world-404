import { ink } from '../../../art/brush.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { slide } from '../../kit/parts/movers/machinery.js'

// A leaf as wide as a rug at the end of a long twig. It takes whoever falls onto it, goes down with her, lets her
// slide off and comes up again. It has never kept anybody.
const R = Math.round
const S = Math.sin
const half = 24
const [sinks, away] = [1.5, 2]
const deep = 34

const kind = {
  returns: true,
  layer: -1,
  steps: 'grass',
  start(it) {
    it.state = 'waits'
    it.age = 9
    it.tip = 0
  },
  box: (it) =>
    it.state === 'folded'
      ? null
      : { left: it.x - half, right: it.x + half, top: R(it.y) - 3, bottom: R(it.y) + 4, ledge: true },
  step(it, w, dt) {
    it.age += dt
    const h = w.hero
    if (it.state === 'waits') {
      const home = it.homeY
      if (R(it.y) !== R(home)) slide(w, it, it.x, it.y + (home - it.y) * Math.min(1, 3 * dt))
      if (h.ground !== it) return
      it.state = 'sinks'
      it.age = 0
      // Whoever comes from high up is taken softly, with a sound like a page.
      w.noise('rustle', it.x, it.y, { volume: 0.9 })
      // The twigs on opposite walls answer in thirds.
      w.noise('bough', it.x, it.y, { volume: 0.4, pitch: it.from < 0 ? 1 : 1.25 })
      w.puff({ x: it.x, y: it.y, vy: -30, spread: 50, count: 6, life: 1, gravity: 80, size: 2, colors: ['#8fae62', '#e4dc92'] }) // prettier-ignore
    } else if (it.state === 'sinks') {
      const u = Math.min(1, it.age / sinks)
      slide(w, it, it.x, it.homeY + deep * u * u * (3 - 2 * u))
      it.tip = Math.max(0, (u - 0.6) / 0.4)
      if (it.age < sinks) return
      it.state = 'folded'
      it.age = 0
      if (h.ground === it) h.vy = 20
      w.noise('leaf', it.x, it.y)
    } else if (it.age > away) {
      it.state = 'waits'
      it.age = 0
    } else it.tip = Math.max(0, 1 - it.age / away)
  },
  paint(it, b, w) {
    const t = w.reduced ? 0 : w.time
    const x = R(it.x)
    const y = R(it.y) + (it.state === 'waits' ? R(1.4 * S(t * 1.2 + x)) : 0)
    const side = Math.sign(it.from)
    const root = [x + it.from, R(it.homeY) - 14]
    // The twig: it leaves the bark thick, and bends as far as the leaf goes down.
    const joint = x + side * (half - 4)
    const long = Math.abs(root[0] - joint)
    for (let u = 0; u <= long; u++) {
      const k = u / long
      const v = root[1] + (y - 1 - root[1]) * k * k + 5 * S(k * Math.PI)
      const thick = Math.max(2, R(7 - 5 * k))
      b.d(ink, root[0] - side * u, v - 1, 1, thick + 2)
      b.d('#6d3945', root[0] - side * u, v, 1, thick)
      b.d('#c57351', root[0] - side * u, v, 1, 1)
    }
    const air = w.reduced ? 0 : windAt(w, it.x, it.y) / 200
    for (let u = -half - 5; u <= half; u++) {
      // Seen from the side it is a shallow bowl, its point away from the twig.
      const k = (u + half + 5) / (half * 2 + 5)
      const wide = S(Math.min(1, k * 1.08) * Math.PI) ** 0.6 * 7
      const lift = (1 - k) * 7 - 5 * S(k * Math.PI) + it.tip * 30 * (0.8 - k) ** 2 * (k < 0.8 ? 1 : 0)
      const v = y + R(2 - lift * (it.tip ? -1 : 0.4) + air * 3 * S(t * 7 + u * 0.2))
      const at = x + side * u
      b.d(ink, at, v - 3, 1, wide + 5)
      b.d('#6fa05c', at, v - 2, 1, 2)
      b.d('#b9c46a', at, v - 2, 1, 1)
      b.d(u % 7 ? '#3a7a55' : '#23564a', at, v, 1, wide)
      b.d('#23564a', at, v + wide - 1, 1, 2)
    }
  },
}

/** `from` px to the right (or left, if negative) its twig comes out of a trunk. */
export const softLeaf = ({ from, ...more }) => ({
  kind,
  from,
  free: true,
  w: Math.abs(from) * 2,
  h: 40,
  ...more,
})
