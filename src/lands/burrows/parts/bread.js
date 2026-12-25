import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { entrust, holderOf } from '../../kit/parts/loads/holders.js'
import { load } from '../../kit/parts/loads/load.js'

const loafed = (b) => {
  b.d(ink, 2, 1, 12, 8)
  b.d(ink, 1, 3, 14, 5)
  b.d('#c57351', 2, 3, 12, 4)
  b.d('#d08a5c', 3, 2, 10, 3)
  b.d('#ffcc87', 4, 2, 7, 1)
  b.d('#fff3bb', 2, 7, 12, 1)
  for (const u of [5, 8, 11]) b.d('#fff3bb', u, 3, 1, 2)
}
// A slice, browned on both sides, with a bite somebody took while it was in there.
const toasted = (b) => {
  b.d(ink, 2, 0, 12, 9)
  b.d(ink, 1, 1, 14, 4)
  b.d('#7b4442', 2, 1, 12, 7)
  b.d('#c57351', 3, 1, 10, 6)
  b.d('#a65d4a', 5, 3, 6, 3)
  b.d('#ffcc87', 4, 1, 6, 1)
  b.d(ink, 11, 0, 3, 3)
}

/** A loaf. Through the root over the fire it becomes toast, and `it.what` says which of the two it is. */
export const bread = (more = {}) =>
  load({
    name: 'loaf',
    w: 16,
    h: 9,
    weight: 0.5,
    floats: true,
    paint: [loafed, toasted],
    start(it) {
      it.pose = 0
      it.what = 'loaf'
      it.warm = 0
    },
    step(it, w, dt) {
      if (!it.warm) return
      it.warm = Math.max(0, it.warm - dt)
      if (w.ticks % 24 === 0) w.puff({ x: it.x, y: it.y - 9, vy: -18, spread: 6, count: 1, life: 1.1, gravity: -12, colors: ['#d6b28c', '#fff3bb'] }) // prettier-ignore
    },
    ...more,
  })

export function toast(it, w, one) {
  if (one.what !== 'loaf') return
  one.what = 'toast'
  one.pose = 1
  one.warm = 12
  w.noise('spring', one.x, one.y)
}

const drawn = still(40, 30, (b) => {
  // A table for somebody half as high as she is, a plate, and a chair pushed back.
  b.d(ink, 5, 10, 24, 5)
  b.d('#a65d4a', 6, 11, 22, 3)
  b.d('#ffcc87', 6, 11, 22, 1)
  for (const u of [7, 24]) {
    b.d(ink, u - 1, 14, 5, 16)
    b.d('#7b4442', u, 14, 3, 16)
  }
  b.d(ink, 9, 8, 17, 3)
  b.d('#c9d7e8', 10, 8, 15, 2)
  b.d(ink, 32, 6, 5, 24)
  b.d('#7b4442', 33, 7, 3, 23)
  b.d(ink, 28, 18, 9, 4)
  b.d('#a65d4a', 29, 19, 7, 2)
})
const table = {
  layer: -1,
  reach: 12,
  start: (it) => (it.has = null),
  step(it, w) {
    if (it.has || w.ticks % 12) return
    const one = it.land.things.find((other) => other.name === it.holds)
    if (!one || one.gone || one === w.carried || holderOf(one) || one.what !== 'loaf') return
    if (Math.abs(one.x - one.homeX) < 1 && Math.abs(one.y - one.homeY) < 3) entrust(w, one, it)
  },
  seat: (it) => [it.x - 3, it.y - 21],
  prompt: () => null,
  paint: (it, b) => drawn(b.ctx, it.x, it.y),
}
export const supper = ({ holds, ...more }) => ({ kind: table, holds, w: 34, h: 30, ...more })
