import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'
import { note } from '../../kit/parts/notes/note.js'

// The drawing over the mouse's bed: two jugs that share a side, both full, and only one of them has a ring.
let image = null
function make() {
  image = canvas(34, 24)
  const { d, line } = brush(image.getContext('2d'))
  d(ink, 0, 0, 34, 24)
  d('#dcd9cf', 1, 1, 32, 22)
  d('#fff3bb', 1, 1, 32, 1)
  d('#2f649c', 6, 9, 11, 11)
  d('#2f649c', 17, 9, 11, 11)
  for (const way of [-1, 1]) {
    const x = (u) => 17 + way * u
    line(ink, x(3), 5, x(3), 8)
    line(ink, x(8), 5, x(8), 8)
    line(ink, x(8), 8, x(11), 11)
    line(ink, x(11), 11, x(11), 18)
    line(ink, x(11), 18, x(9), 20)
    line(ink, x(9), 20, x(0), 20)
    line(ink, x(3), 8, x(0), 10)
    line(ink, x(11), 11, x(14), 13)
    line(ink, x(14), 13, x(12), 17)
  }
  line(ink, 17, 10, 17, 20)
  d('#fff3bb', 9, 13, 5, 5)
  d(ink, 10, 14, 3, 3)
  d('#fff3bb', 11, 15)
  d('#e17c50', 16, 1, 3, 3)
}

/** Pinned to the wall and read where it hangs. */
export function jugs(options) {
  const it = note({ ...options, stays: true })
  const kind = {
    ...it.kind,
    paint(one, { ctx }) {
      if (!image) make()
      ctx.drawImage(image, Math.round(one.x) - 17, Math.round(one.y) - 24)
    },
  }
  return { ...it, h: 24, free: true, kind }
}
