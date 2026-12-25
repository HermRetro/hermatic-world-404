import { startling } from '../../kit/parts/creatures/being.js'
import { cat } from '../../kit/parts/creatures/cat.js'
import { coats } from '../../kit/parts/creatures/index.js'
import { within } from '../../kit/hours.js'
import { at } from '../../kit/place.js'
import { asleep, puffin } from '../look/puffins.js'
import { aboard } from './follow.js'

// Whoever is not on duty at a mast is at home in the Row: three wait before the fifth door, as always, and the
// others lie on the boards before their own, more of them at night.
const R = Math.round
const every = 11
const moves = 1.4
const apart = 17

const frightened = {
  start: (it) => (it.fear = 0),
  hear(it, w, { name }) {
    if (startling.has(name)) it.fear = 1.6
  },
  step(it, w, dt) {
    it.fear = Math.max(0, it.fear - dt)
  },
}

// The first goes in, the others move up, and the last comes out of the next door and stands at the end again.
const queueKind = {
  ...frightened,
  layer: 1,
  paint(it, b, w, t) {
    const now = w.reduced ? 5 : t % every
    const k = Math.max(0, Math.min(1, (now - every + moves) / moves))
    const [x, y] = [R(it.x), R(it.y)]
    for (let n = 0; n < 3; n++) {
      const at = x + n * apart - R(k * apart)
      const step = k > 0 && k < 1 ? 1 + (Math.floor(k * 6) % 2) : 0
      if (it.fear) puffin(b, at, y, -1, 'flat')
      // The door is as wide as its scarf, and whoever is through it is gone.
      else if (n || k < 0.6) puffin(b, at, y, -1, n === 1 && now % 5 > 3.6 ? 'up' : 'stand', { step })
    }
    if (k > 0.5 && !it.fear) puffin(b, x + 3 * apart - R(k * apart), y, -1, 'stand', { step: 1 })
  },
}

const homesKind = {
  ...frightened,
  layer: 1,
  paint(it, b, w, t) {
    const late = within(w.hour(), [21, 6.5])
    for (const [n, [u, v]] of it.beds.entries()) {
      const [x, y] = [R(it.x) + u, R(it.y) + v]
      const dir = n % 2 ? -1 : 1
      if (it.fear) puffin(b, x, y, dir, 'flat')
      else if (late || n === Math.floor(w.hour()) % it.beds.length)
        asleep(b, x, y, dir, w.reduced ? 1.5 : t + n * 1.3, { cap: late })
      // One of them is always out for the milk.
      else if (n % 3) puffin(b, x, y, dir, (t / 3.1 + n) % 4 < 1 ? 'up' : 'stand')
    }
  },
}

const dozes = cat({ id: 'house-cat', dye: coats.ginger })
/** The same cat that sleeps on the coil in the Rope Walk. Nobody has ever seen both. */
const double = aboard(
  {
    ...dozes,
    kind: {
      ...dozes.kind,
      step(it, w, dt) {
        it.clock += dt
        it.gap = Math.abs(w.hero.x - it.x)
        const sleeps = it.gap > 60
        if ((it.mood === 'doze') !== sleeps) [it.mood, it.moodAt] = [sleeps ? 'doze' : 'sit', it.clock]
        it.dir = it.mood === 'sit' && w.hero.x > it.x ? 1 : -1
      },
    },
  },
  -90,
)

export const household = [
  at(46, 32, { id: 'fifth-door', kind: queueKind, dx: 4, w: 70, h: 18, free: true }),
  at(54, 29, {
    id: 'bunks',
    kind: homesKind,
    w: 220,
    h: 80,
    free: true,
    // From the middle of the second storey, in pixels: two on it, two on the third, one on the first.
    beds: [
      [-14, 0],
      [44, 0],
      [-122, -48],
      [-82, -48],
      [22, 0],
    ],
  }),
  at(118, 41, double),
].flat()
