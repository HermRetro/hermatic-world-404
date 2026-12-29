import { ink, peach } from '../../../../art/brush.js'
import { write } from '../../../kit/text/write.js'
import { still } from '../../../kit/paint/decor.js'

// The painter left a brass plate on the sill.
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
    b.d(ink,x-26,y-20,52,18)
    b.d('#d9b58a',x-25,y-19,50,16)
    b.d(peach,x-25,y-19,50,1)
    write(b,it.text,x,y-15,letters)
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
