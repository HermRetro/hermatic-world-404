import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { campfire } from '../../kit/parts/fire/campfire.js'
import { flame } from '../../kit/parts/fire/flames.js'

// The stove of the cabin, once its pipe is whole. It is a fire like the others, only that this one has a door in
// front of it: the flame is seen through a window two squares under the place its square lies in.
const R = Math.round
const [down, wide, tall] = [32, 13, 8]

const lit = (it, w) => it.lit && w.meets(it)

/** The square of it is the one over the stove, for that is where the pipe was missing. */
export function stoveFire(options) {
  const one = campfire(options)
  const kind = {
    ...one.kind,
    light: (it, w) =>
      lit(it, w)
        ? { x: it.x, y: it.y + down - 14, radius: 96, hot: Math.abs(w.hero.x - it.x) < 40 }
        : null,
    paint(it, b, w, t) {
      soot(b, R(it.x), R(it.y))
      if (!lit(it, w)) return
      const [x, y] = [R(it.x), R(it.y) + down - 10]
      b.d('#5c2430', x - 6, y - tall, wide, tall)
      b.ctx.save()
      b.ctx.beginPath()
      b.ctx.rect(x - 6, y - tall, wide, tall)
      b.ctx.clip()
      flame(b, x, y, 0.6, w.reduced ? 0 : t, 0)
      b.ctx.restore()
      for (let u = 2; u < 12; u += 3) b.d(ink, x - 6 + u, y - tall, 1, tall)
      emit(b.ctx, x, y - 4, 96, 0xffb45e, 1.1)
    },
  }
  // She may sit before it, and it still is beside her.
  return { ...one, kind, margin: 26 }
}

// Years of smoke round a square that was not there.
function soot({ d }, x, y) {
  for (const [u, v, w1, h1] of [
    [-11, -19, 22, 2],
    [-13, -15, 3, 12],
    [10, -17, 3, 13],
    [-10, 0, 6, 2],
    [5, 0, 5, 1],
    [-7, -23, 12, 2],
  ])
    d('#0f1024', x + u, y + v, w1, h1)
}
