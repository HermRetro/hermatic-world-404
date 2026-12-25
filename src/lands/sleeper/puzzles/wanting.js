import { cream, ink, peach } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { halt } from '../parts/halt.js'
import { wanting } from '../parts/wanting.js'

// The picture Mr. Amble took: everybody in a row under the moon, somebody with headphones among them, and quite
// at the back somebody with a lantern whom nobody remembers.
/** @type {[number, number, string][]} */
const heads = [
  [5, 9, '#d8dcec'],
  [10, 10, '#c9a0a8'],
  [16, 7, '#a5643c'],
  [23, 11, cream],
  [29, 8, '#77708c'],
  [35, 9, '#e8c99a'],
  [41, 6, '#8993ae'],
  [47, 11, '#c78258'],
  [52, 9, '#a9a2c0'],
]
const photograph = {
  layer: -1,
  paint(it, b, w) {
    if (!w.on(it.land, 'photograph')) return
    const { d, disk } = b
    const [x, y] = [Math.round(it.x) - 31, Math.round(it.y) - 42]
    d(ink, x - 1, y - 1, 64, 42)
    d('#ed965b', x, y, 62, 40)
    d(peach, x, y, 62, 1)
    d(ink, x + 3, y + 3, 56, 34)
    d('#4a5078', x + 4, y + 4, 54, 32)
    disk('#e8e4d8', x + 47, y + 10, 4)
    d('#c9b0a0', x + 4, y + 31, 54, 5)
    for (const [u, v, tone] of heads) {
      disk(ink, x + u, y + 31 - v, 3)
      disk(tone, x + u, y + 31 - v, 2)
      d(ink, x + u - 3, y + 33 - v, 6, v - 2)
      d(tone, x + u - 2, y + 34 - v, 4, v - 3)
    }
    // She is the one in black and white.
    d(ink, x + 20, y + 17, 7, 5)
    d(cream, x + 22, y + 19, 4, 3)
    // Far behind all of them, on the edge of the light.
    d('#2a2f52', x + 55, y + 21, 3, 9)
    d('#ffdf85', x + 53, y + 25, 2, 2)
  },
}

export const arrival = (land) => [
  wanting(land),
  halt(land),
  at(206, 29, { id: 'photo', kind: photograph, w: 64, h: 44, free: true, era: 'now' }),
]
