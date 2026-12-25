import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { brass, iron, slab } from '../furniture/piece.js'

const R = Math.round
export const [w, h] = [52, 66]

const cage = still(w, h, (b) => {
  const { d } = b
  const mid = w >> 1
  // Roof of iron in three steps, the pane between four bars, a foot with a drop of brass.
  for (const [far, y, tall] of [[9, 4, 6], [16, 9, 6], [24, 14, 5]]) slab(b, mid - far, y, 2 * far, tall, iron) // prettier-ignore
  d(ink, 5, 20, w - 10, 36)
  d('#232448', 7, 20, w - 14, 34)
  d('#2d3057', 9, 22, 13, 30)
  d('#4d5a8e', 10, 23, 2, 20)
  d('#4d5a8e', 14, 23, 1, 12)
  // The wick, white as on the first day.
  d(ink, mid - 4, 44, 8, 10)
  d(brass[2], mid - 3, 46, 6, 7)
  d('#f4e3d2', mid - 1, 40, 2, 6)
  for (const x of [5, 23, w - 8]) {
    d(ink, x - 1, 19, 5, 37)
    d(iron[2], x, 19, 3, 36)
    d(iron[3], x, 19, 1, 36)
  }
  slab(b, 3, 54, w - 6, 5, iron)
  slab(b, mid - 4, 60, 8, 4, brass)
})

const kind = {
  // Behind the socket in its roof.
  layer: -2,
  start: (it, world) => (it.warm = world.meets(it) ? 1 : 0),
  step(it, world, dt) {
    if (world.meets(it)) it.warm = Math.min(1, it.warm + dt / 1.8)
  },
  light: (it) =>
    it.warm > 0.05 ? { x: it.x, y: it.y - 28, radius: 60 + 250 * it.warm, hot: false } : null,
  paint(it, b, world, t) {
    const [x, y] = [R(it.x), R(it.y)]
    cage(b.ctx, x, y)
    if (!it.warm) return
    const { d } = b
    const k = it.warm
    const left = x - (w >> 1)
    const top = y - h
    for (const [u, wide] of [
      [8, 15],
      [26, 16],
    ]) {
      // prettier-ignore
      d(k > 0.7 ? '#ffcc87' : '#c57351', left + u, top + 20, wide, 34)
      d(k > 0.7 ? '#ffe29c' : '#ed965b', left + u + 2, top + 26, wide - 3, 24)
    }
    const breath = world.reduced ? 0 : Math.sin(t * 1.3)
    d(cream, x - 3, top + 30 - R(breath), 6, 16 + R(breath))
    d(peach, x - 1, top + 26 - R(breath), 2, 4)
    d(iron[2], x - 3, top + 20, 3, 10)
    emit(b.ctx, x, y - 28, 60 + 130 * k, 0xffd9a0, 0.9 * k)
    emit(b.ctx, x, y - 28, 40, 0xfff3bb, 0.7 * k)
  },
}

/** The lantern under the roof of the hall. It hangs there on both pages and burns while `when` holds. */
export const deadLantern = (options) => ({ kind, w, h, free: true, always: true, ...options })
