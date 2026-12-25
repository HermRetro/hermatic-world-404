import { size, leftOf, topOf } from '../../kit/tiles.js'

// The rail of the tram, high over everything, slung from the roof of the cave. Where the mountain was cut out
// of the roof it is cut as well, and nobody has mended it.
const R = Math.round
const [ink, dark, face, light] = ['#2a2440', '#5a3142', '#a8664f', '#ffcc87']

const kind = {
  always: true,
  layer: -6,
  start(it, w) {
    const { land } = it
    const [x0, x1] = [leftOf(land.col0 + it.from), leftOf(land.col0 + it.to)]
    const y = topOf(land.row0 + it.row)
    Object.assign(it, { x: (x0 + x1) / 2, y, w: x1 - x0, h: 6, x0, x1 })
    it.gap = it.cut.map((col) => leftOf(land.col0 + col))
    // Hangers wherever the roof is near enough. That of the attic is not, seen through its hole.
    it.hangers = []
    for (let x = x0 + 24; x < x1; x += 4 * size) {
      if (x > it.gap[0] - 6 && x < it.gap[1] + 6) continue
      let top = y - 4
      while (top > y - 4.5 * size && !w.plane.filled(x, top - 4, top)) top -= 4
      if (w.plane.filled(x, top - 4, top)) it.hangers.push([x, top - 4])
    }
  },
  paint(it, { d, ctx }) {
    const { e } = ctx.getTransform()
    const [left, right] = [Math.max(it.x0, -e), Math.min(it.x1, ctx.canvas.width - e)]
    for (const [x, top] of it.hangers) {
      if (x < left - 8 || x > right + 8) continue
      d(ink, x - 2, top, 4, it.y - top)
      d(face, x - 1, top, 1, it.y - top)
      d(ink, x - 5, it.y - 5, 10, 5)
      d(light, x - 4, it.y - 5, 8, 1)
    }
    for (const [from, to] of [
      [left, Math.min(right, it.gap[0])],
      [Math.max(left, it.gap[1]), right],
    ]) {
      if (to <= from) continue
      d(ink, from, it.y - 1, to - from, 7)
      d(dark, from, it.y, to - from, 5)
      d(face, from, it.y, to - from, 2)
      d(light, from, it.y, to - from, 1)
      for (let x = Math.ceil(from / 12) * 12; x < to; x += 12) d(ink, x, it.y + 3, 1, 2)
    }
    // The ends at the gap are bent down.
    for (const [x, way] of [
      [it.gap[0], 1],
      [it.gap[1], -1],
    ])
      for (let i = 0; i < 9; i++) d(i < 2 ? light : dark, R(x + way * i), it.y + R(i * i * 0.12), 1, 5)
  },
}

/** From one column of the land to another on the upper line of a row; `cut` are the columns it leaves out. */
export const rail = ({ from, to, row, cut }) => ({
  kind,
  id: 'rail',
  free: true,
  x: 0,
  y: 0,
  from,
  to,
  row,
  cut,
})
