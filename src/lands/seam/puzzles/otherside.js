import { at } from '../../kit/place.js'
import { prints } from '../texts.js'
import { between, sewing } from '../parts/between.js'
import { lentCase } from '../parts/case.js'
import { dry, wet } from '../parts/line.js'
import { until } from '../parts/until.js'
import { cloth, volume } from '../parts/volume.js'
import { sequel, wetOwl } from '../parts/wetowl.js'

// Puzzle 9. What does not change when the line goes over it is not from here: five volumes, in plain sight all
// over the land, and one bookcase in the tunnel with five gaps. Behind it lies what is neither of the two sides,
// and a ticket. With that on her head-band whatever she carries stays what it is, and an owl gets its book.

/** The fourth stands in plaster while the last shelf is sea: one sees its back through the slit of the wall. */
const slit = {
  layer: 1,
  paint(it, { d }, w) {
    it.volume ??= it.land.things.find((one) => one.volume === 4)
    if (!it.volume?.page) return
    d(cloth.shade, it.x - 2, it.y - 26, 4, 14)
    d(cloth.light, it.x - 2, it.y - 26, 1, 14)
    d(cloth.thread, it.x - 2, it.y - 16, 4, 1)
  },
}

export const otherSide = [
  at(112, 17, volume({ volume: 1 })),
  at(34, 43, volume({ volume: 2 })),
  at(45, 48, volume({ volume: 3 })),
  at(193, 29, volume({ volume: 4, page: dry })),
  at(191, 30, { kind: slit, w: 4, h: 28, page: wet, free: true }),
  at(191, 57, volume({ volume: 5 })),
  at(143, 51, lentCase({ id: 'lent', sets: 'between' })),
  at(149, 51, between({ id: 'room-between' })),
  at(151, 51, sewing({ id: 'sewing' })),
  at(119, 27, wetOwl({ id: 'wet-owl', dx: -6, free: true })),
  at(119, 27, until('whale-two', sequel({ title: prints.sequel, dx: -15, dy: -9, free: true }))),
]
