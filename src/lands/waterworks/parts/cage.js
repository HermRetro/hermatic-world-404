import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// The lamps of the house: a bulb in a cage on a bracket of brass, screwed to the wall.
const kind = decor({
  w: 22,
  h: 24,
  layer: -3,
  light: { x: 0, y: -10, radius: 66, color: 0xffb46a, power: 0.85 },
  paint({ d, disk }, w, h) {
    const x = w / 2
    d(ink, x - 6, 0, 12, 6)
    d('#a85c50', x - 5, 1, 10, 4)
    d('#ffcc87', x - 5, 1, 10, 1)
    disk(ink, x, 13, 8, 9)
    disk('#ed965b', x, 13, 7, 8)
    disk('#ffcc87', x, 13, 5, 6)
    disk('#fff3bb', x, 13, 3, 4)
    for (const u of [-4, 0, 4]) d('#6d3945', x + u, 5, 1, 16)
    for (const v of [9, 16]) d('#6d3945', x - 7, v, 15, 1)
    d(ink, x - 3, h - 3, 6, 3)
    d('#a85c50', x - 2, h - 3, 4, 2)
  },
})

/** Its square is a place on the wall, two or three rows above the lowest open one. */
export const cage = (more = {}) => ({ kind, w: 22, h: 24, free: true, ...more })
