import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// A name on a stick in a pot. Its pot stands on the ceiling, so the stick hangs, and the name with it.
const kind = {
  layer: 1,
  reach: 8,
  prompt: () => 'Read',
  use(it, w) {
    w.say(it.words, it)
    return 'read'
  },
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y - it.h)]
    b.d(ink, x - 1, y, 2, 15)
    b.d('#b34a5f', x - 1, y, 1, 14)
    b.d(ink, x - 7, y + 12, 15, 9)
    b.d('#fff3bb', x - 6, y + 13, 13, 7)
    b.d('#dd9a70', x - 6, y + 13, 13, 1)
    if (!it.arrow) {
      b.d('#41234b', x - 4, y + 15, 8, 1)
      b.d('#41234b', x - 4, y + 17, 5, 1)
      return
    }
    // Up is that way. No: that way. No.
    b.d('#dd9a70', x - 4, y + 16, 4, 1)
    b.d('#dd9a70', x - 5, y + 15, 2, 3)
    b.d('#b34a5f', x - 4, y + 15, 3, 3)
    b.d('#41234b', x + 3, y + 14, 1, 5)
    b.d('#41234b', x + 2, y + 15, 3, 1)
  },
}

/** In front of a pot whose middle is column `col`, on the lower face of `row`. */
export const nametag = ({ land, col, row, ...more }) => ({
  kind,
  x: land.at[0] + (col + 0.5) * size,
  y: land.at[1] + (row + 1) * size + 21,
  w: 15,
  h: 21,
  turned: true,
  ...more,
})
