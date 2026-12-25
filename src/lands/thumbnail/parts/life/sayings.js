import { ink, peach } from '../../../../art/brush.js'
import { write } from '../../../kit/text/write.js'
import { still } from '../../../kit/paint/decor.js'

// A window painted on the rock. The sign below it was painted on two boards, and one of them has been put back a
// square too far to the side.
const R = Math.round
const [wide, high] = [54, 58]
const frame = still(wide, high, ({ d }) => {
  d(ink, 6, 0, 42, 36)
  d('#e9dfc4', 7, 1, 40, 34)
  d('#3d5480', 10, 4, 34, 28)
  d('#4b6591', 10, 4, 34, 9)
  d('#e9dfc4', 26, 4, 2, 28)
  d('#e9dfc4', 10, 17, 34, 2)
  // The paint has run at one corner.
  d('#e9dfc4', 44, 35, 2, 7)
  d('#b8a888', 7, 34, 40, 1)
  d(ink, 3, 35, 48, 4)
  d('#b0805a', 4, 36, 46, 1)
})
/** @type {any} */
const letters = { font: 'plain', align: 'center', color: '#3a2a4a' }

const kind = {
  layer: -3,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    frame(b.ctx, x, y)
    const top = y - 16
    // The lower half first, and the upper half under it and one square aside.
    for (const [half, v, shift] of [[1, 0, 0], [0, 8, 16]]) {
      const left = x - 28 + shift
      b.d(ink, left - 1, top + v - 1, 58, 10)
      b.d('#d9b58a', left, top + v, 56, 8)
      b.d(peach, left, top + v, 56, 1)
      b.ctx.save()
      b.ctx.beginPath()
      b.ctx.rect(left, top + v, 56, 8)
      b.ctx.clip()
      write(b, it.text, x + shift, top + v + (half ? -4 : 4), letters)
      b.ctx.restore()
    }
  },
} // prettier-ignore
/** `text` is what stands on it, cut through the middle. */
export const paintedWindow = (options) => ({
  kind,
  w: wide,
  h: high,
  free: true,
  says: options.text,
  ...options,
})
