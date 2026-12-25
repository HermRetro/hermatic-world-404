import { emit } from '../../../lighting/lights.js'
import { load } from '../../kit/parts/loads/load.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { arrow } from './arrow.js'

// The snail of the hillside. In the Margin hangs a frame with its name under it and nobody in it. Whoever
// carries it there has a picture that is alive, and beside it a shutter opens in the wall.
const R = Math.round
const ink = '#0e1530'

/** Something to carry, and always on its way: it goes round its meadow and is late. */
export const snail = (more = {}) =>
  load({
    name: 'snail',
    w: 14,
    h: 10,
    weight: 0.4,
    paint({ d, disk }) {
      disk(ink, 9, 4, 5, 5)
      disk('#c57351', 9, 4, 4, 4)
      d('#ffcc87', 7, 1, 3, 1)
      d('#8a4a4a', 8, 3, 3, 3)
      d('#ffcc87', 9, 4, 1, 1)
      d(ink, 0, 6, 14, 4)
      d('#c9b3b8', 1, 7, 12, 2)
      d('#fff3d6', 1, 7, 11, 1)
    },
    live(it, b, w, t, x, y) {
      // Its horns come out, one after the other, while nobody moves it.
      const held = it === w.carried
      const t1 = w.reduced ? 2 : t
      for (const [n, u] of [0, 3].entries()) {
        const long = held ? 2 : 4 + R(Math.sin(t1 * 0.7 + n * 1.7))
        b.d(ink, x - 7 + u, y - 3 - long, 2, long)
        b.d('#fff3d6', x - 7 + u, y - 3 - long, 1, 1)
      }
    },
    ...more,
  })

const [wide, tall] = [36, 20]
const opening = 1.2
const holder = rest({ takes: 'snail', keep: true, style: 'shelf', sets: undefined })

const picture = {
  ...holder.kind,
  layer: 1,
  reach: 18,
  start(it, w) {
    holder.kind.start(it)
    it.since = w.kept(it) ? -9 : null
    it.follows = 0
  },
  // It sits in the little picture in the frame, on the grass.
  seat: (it) => [R(it.x) + it.stamp[0], R(it.y) + it.stamp[1]],
  use(it, w) {
    const answer = holder.kind.use(it, w)
    w.keep(it)
    it.since = w.time
    w.noise('hinge', it.x, it.y - 50)
    w.event ??= 'found'
    return answer
  },
  step(it, w, dt) {
    holder.kind.step(it, w)
    if (it.since === null) return
    // On the rug she is the crumb: what the dot in there does, everything else does too.
    const h = w.hero
    const on = !!h.ground && Math.abs(h.x - it.rug[0]) < it.rug[1] && Math.abs(h.y - it.y) < 4
    it.follows = on ? (h.x - it.rug[0]) / it.rug[1] : it.follows
    if (!on || Math.abs(h.vx) < 10) return
    const one = it.land.things.find((each) => each.kind === arrow().kind)
    if (one) one.sways = w.time
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x) + it.shutter[0], R(it.y) + it.shutter[1]]
    const age = it.since === null ? 0 : Math.min(1, (w.time - it.since) / opening)
    // Until then there is only a line in the paper of the wall, too straight for a crack.
    if (!age) {
      b.d('#1f2850', x - wide / 2, y - tall, wide, 1)
      b.d('#1f2850', x + wide / 2, y - tall, 1, tall)
      b.d('#7a8ac0', x - wide / 2 - 4, y - tall + 2, 3, 3)
      b.d('#7a8ac0', x - wide / 2 - 4, y - 5, 3, 3)
      return
    }
    b.d(ink, x - wide / 2 - 1, y - tall - 1, wide + 2, tall + 2)
    b.d('#3b2234', x - wide / 2, y - tall, wide, tall)
    if (age > 0.4) inside(it, b, x, y)
    const leaf = R(wide * (1 - age))
    if (leaf > 1) b.d('#334074', x - wide / 2, y - tall, leaf, tall)
    b.d('#7a8ac0', x - wide / 2 - 4, y - tall, 3, tall)
  },
}

// The cabinet once more, no larger than a stamp, six saucers and all, and in it somebody who walks.
function inside(it, b, x, y) {
  const [left, top] = [x - 15, y - 14]
  b.d('#5a6fa8', left, top, 30, 5)
  b.d('#c9a08a', left, top + 5, 30, 5)
  b.d('#9f514b', left - 1, top - 1, 32, 1)
  b.d('#9f514b', left - 1, top + 10, 32, 2)
  for (const [u, v] of [[2, 2], [15, 7], [20, 2], [20, 7], [25, 2], [29, 5]]) b.d('#fff3d6', left + u - 1, top + v, 2, 1) // prettier-ignore
  const u = left + 14 + R(13 * it.follows)
  b.d('#0e1530', u, top + 8, 2, 2)
  b.d('#ffcc87', u, top + 8, 1, 1)
  emit(b.ctx, x, y - 9, 26, '#ffcc87', 0.5)
}

/**
 * The frame of the snail, kept as `<land>/<id>`. `stamp` is where in it the snail sits and `shutter` the middle
 * of the lower edge of what opens, both in pixels from its square; `rug` the middle and half the width of the
 * rug she walks on, in pixels of the world.
 */
export const snailFrame = (options) => ({
  ...holder,
  ...options,
  kind: picture,
  w: 40,
  h: 60,
  free: true,
})
