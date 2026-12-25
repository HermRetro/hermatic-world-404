import { ink } from '../../../art/brush.js'
import { decor } from '../../kit/paint/decor.js'

// What stands under the glass bell in the Rain Room: a dry pine in a pot and a bench as long as a finger.
const [wide, tall] = [44, 34]
const dry = ['#54442f', '#7a5f3a', '#a07c48']
const fresh = ['#1f6355', '#3f9a77', '#9fe0a0']
const R = Math.round

function tree({ d }, x, y, tones) {
  d(ink, x - 5, y - 8, 11, 8)
  d('#a85c50', x - 4, y - 7, 9, 7)
  d('#ed965b', x - 4, y - 7, 9, 2)
  d(ink, x - 1, y - 13, 3, 6)
  for (const [n, half] of [7, 6, 4, 2].entries()) {
    const v = y - 15 - n * 5
    d(ink, x - half - 1, v - 1, 2 * half + 3, 5)
    d(tones[0], x - half, v, 2 * half + 1, 3)
    d(tones[1], x - half + 1, v, 2 * half - 2, 2)
    d(tones[2], x - half + 1, v, half, 1)
  }
  d(ink, x - 1, y - 34, 3, 3)
  d(tones[2], x, y - 33, 1, 3)
}

const kind = decor({
  w: wide,
  h: tall,
  layer: -2,
  paint(b) {
    const { d } = b
    const y = tall
    d(ink, 28, y - 9, 15, 3)
    d('#c57351', 29, y - 8, 13, 1)
    d(ink, 28, y - 14, 15, 3)
    d('#ed965b', 29, y - 13, 13, 1)
    for (const u of [29, 40]) d(ink, u, y - 12, 2, 12)
  },
  live(it, b, w) {
    // Nobody sees it turn green. Once the glass has gone it simply is.
    tree(b, R(it.x) - 14, R(it.y), w.meets(it) ? fresh : dry)
  },
})
/** `when` it is green again. */
export const pine = (more = {}) => ({ kind, w: wide, h: tall, ...more })
