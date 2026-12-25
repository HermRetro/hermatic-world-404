import { ink, rose, peach } from '../../../../art/brush.js'
import { load } from './load.js'

export const wood = { deep: '#6d3746', mid: '#975049' }

function paintCrate({ d, line }, w, h) {
  d(ink, 0, 0, w, h)
  d(wood.deep, 1, 1, w - 2, h - 2)
  for (const x of [3, 7, 11]) d(wood.mid, x, 3, 3, h - 6)
  line(ink, 3, h - 4, w - 5, 3, 2)
  line(rose, 3, h - 5, w - 5, 3)
  line(peach, 5, h - 7, 8, h - 10)
  for (const x of [1, w - 3]) {
    d(rose, x, 1, 2, h - 2)
    d('#7d404a', x + 1, 3, 1, h - 5)
  }
  d(rose, 1, 1, w - 2, 2)
  d(rose, 1, h - 3, w - 2, 2)
  d(peach, 1, 1, w - 2)
  d(peach, 1, h - 3, 5)
  for (const x of [2, w - 3]) for (const y of [2, h - 2]) d(ink, x, y)
  d(ink, 10, 0, 2)
}

/** A wooden box of exactly one square. It floats, and she can stand on it. */
export const crate = (more = {}) =>
  load({ name: 'crate', w: 16, h: 16, paint: paintCrate, floats: true, solid: true, ...more })
