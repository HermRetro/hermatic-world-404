import { ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'

// What there is in the cellar: one chair, because every cellar has one, and light only while its lid is open.
const wood = ['#6d3945', '#9f514b']
const stool = decor({
  w: 26,
  h: 34,
  paint({ d }) {
    for (const x of [5, 17]) {
      d(ink, x - 1, 16, 5, 18)
      d(wood[0], x, 16, 3, 17)
    }
    d(ink, 2, 14, 20, 5)
    d(wood[1], 3, 15, 18, 3)
    d(peach, 3, 15, 18, 1)
    d(ink, 1, 0, 5, 18)
    d(wood[1], 2, 1, 3, 16)
    d(ink, 1, 3, 4, 1)
  },
})
export const chair = () => ({ kind: stool })

// It falls in slanting and lies in a pool where the pot stands.
const deep = 172
const kind = {
  always: true,
  layer: -1,
  paint(it, b) {
    if (!it.land.things.find((one) => one.name === it.through)?.real) return
    const { ctx } = b
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    ctx.save()
    for (const [alpha, slim] of [
      [0.1, 0],
      [0.08, 9],
    ]) {
      ctx.globalAlpha = alpha
      for (let v = -14; v < deep; v += 2)
        b.d(
          '#ffe9b0',
          x - 22 + slim + Math.round(v * 0.45),
          y + v,
          46 - 2 * slim + Math.round(v * 0.12),
          2,
        )
    }
    ctx.restore()
    emit(ctx, x + 84, y + deep - 12, 70, 0xffe0a0, 0.6)
  },
}
/** `through` the outline that is a hole. */
export const daylight = (options) => ({ kind, free: true, ...options })
