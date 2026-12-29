import { cream, ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { penOf } from '../look/pair.js'
import { refill } from './bucket.js'

// A tap over a grate. Whatever stands under it is full after a while, because it has always dripped; whoever holds
// a bucket out to it need not wait.
const R = Math.round
const [plum, copper, bright, light] = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const size = { w: 26, h: 34 }
/** Where the water leaves it: from its middle, and over its foot. */
const spout = { x: 5, up: 25 }
const runs = 1.7
const drips = 1.6
const dropAt = (it, t) => t * 0.55 + it.homeX * 0.013

const drawing = (turned) =>
  still(size.w, size.h, ({ d }) => {
    const p = penOf(d, size.h, turned)
    // The grate, the pipe out of the floor, and a wheel with four spokes on top of it.
    p(ink, 6, 0, 20, 2)
    p(copper, 7, 1, 18, 1)
    for (let x = 9; x < 25; x += 3) p(ink, x, 1)
    p(ink, 1, 0, 6, 30)
    p(copper, 2, 0, 4, 29)
    p(bright, 2, 0, 1, 29)
    p(plum, 5, 0, 1, 29)
    p(ink, 1, 24, 20, 6)
    p(copper, 2, 25, 18, 4)
    p(light, 2, 28, 18, 1)
    p(ink, 15, 21, 7, 5)
    p(bright, 16, 22, 5, 4)
    p(ink, 7, 29, 9, 5)
    p(bright, 8, 31, 7, 2)
    p(light, 8, 33, 7, 1)
    p(plum, 11, 30, 1, 3)
  })
const drawings = [drawing(false), drawing(true)]

const under = (it, w) =>
  w.awake.find(
    (one) =>
      one.what === 'bucket' &&
      one !== w.carried &&
      !!one.turned === !!it.turned &&
      Math.abs(one.x - it.x - spout.x) < 11 &&
      one.y > it.y - size.h &&
      one.y - one.h < it.y,
  )

const kind = {
  layer: -1,
  reach: 6,
  touchedBy: { bobbin: true, key: true },
  toolPoint: (it) => ({ x: it.x - 2, y: it.turned ? it.y - 2 : it.y - 32 }),
  start(it) {
    // Hang from the ceiling by the base, just as the pail does.
    if (it.turned) it.y = it.homeY + it.h
    it.on = 0
    it.caught = 0
    it.open = 0
  },
  prompt: (it, w) => !it.on && !!w.hero.turned === !!it.turned ? 'Turn on' : null,
  wants: (it, w, one) => (one.what === 'bucket' && !one.full ? 'Fill' : null),
  // The bucket before it comes first.
  first: (it, w) => w.hero.x < it.x - 9 ? 8 : -8,
  use(it, w) {
    it.on = runs
    w.call('splash', it.x, it.y - size.h / 2, it, 120)
    const base = it.turned ? it.y - it.h : it.y
    if (w.carried?.what === 'bucket' && Math.abs(w.hero.y - base) < size.h &&
        Math.abs(it.x - w.hero.x) <= size.w / 2 + kind.reach)
      refill(w, w.carried)
    return 'operate'
  },
  step(it, w, dt) {
    it.on = Math.max(0, it.on - dt)
    it.open += ((it.on > 0 ? 1 : 0) - it.open) * Math.min(1, dt * 9)
    if (it.on)
      w.hold('water', { id: it.id, gain: 0.5 * it.open, pitch: 4, x: it.x, y: it.y, range: 260 })
    // Of the two drops that land together, hear the one on her side of the room.
    if (
      it.open <= 0.05 &&
      !!it.turned === !!w.hero.turned &&
      Math.floor(dropAt(it, w.time)) !== Math.floor(dropAt(it, w.time - dt))
    )
      w.noise('plip', it.x + spout.x, it.turned ? it.y - size.h : it.y, {
        note: it.turned ? -2 : -5,
        volume: 0.36,
        range: 230,
      })
    if (w.ticks % 12) return
    const one = under(it, w)
    it.caught = one && !one.full ? it.caught + (it.on ? 0.5 : 0.1) : 0
    if (it.caught > drips) refill(w, one)
  },
  paint(it, b, w, t) {
    drawings[it.turned ? 1 : 0](b.ctx, it.x, it.y)
    const way = it.turned ? -1 : 1
    const foot = it.turned ? it.y - size.h : it.y
    const x = R(it.x + spout.x)
    const put = (tone, dx, up, wide, tall) =>
      b.d(tone, x + dx, way > 0 ? foot - up : foot + up - tall, wide, tall)
    if (it.open > 0.05) {
      const wide = 1 + R(3 * it.open)
      put('#ffb07a', -(wide >> 1), 21, wide, 21)
      put(cream, -(wide >> 1), 21, 1, 21)
      for (const n of [-6, -3, 2, 5]) put('#ffcc87', n, 3 + ((R(t * 12) + n * n) % 3), 2, 1)
      return
    }
    // One drop at a time, towards the floor it stands on.
    const phase = dropAt(it, t)
    const u = w.reduced ? 0.12 : phase - Math.floor(phase)
    const fallen = u < 0.4 ? 0 : 20 * ((u - 0.4) / 0.6) ** 2
    put(u < 0.3 ? '#ffb07a' : cream, 0, 21 - R(fallen), 1, 2)
  },
}

/** On the floor of its square, or with `turned: true, hang: true` on the ceiling over it. */
export const tap = (more = {}) => ({ kind, ...size, ...more })
/** How far beside the middle of a tap a bucket has to stand. */
export const beside = spout.x
