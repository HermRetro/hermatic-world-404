import { ink } from '../../../art/brush.js'
import { size } from '../../kit/tiles.js'

// A name written directly on porcelain. Every plant has a clear place
// to stand beside it, facing the ceiling.
const kind = {
  layer: 1,
  reach: 6,
  prompt: () => 'Read',
  use(it, w) {
    w.say(it.words, it)
    return 'read'
  },
  paint(it, b) {
    const [x, y] = [Math.round(it.x), Math.round(it.y - it.h)]
    b.d(ink, x - 4, y + 1, 9, 7)
    b.d('#fff3bb', x - 3, y + 2, 7, 5)
    if (it.arrow) {
      b.d('#b34a5f', x, y + 3, 1, 3)
      b.d('#b34a5f', x - 1, y + 4, 3, 1)
    } else {
      b.d('#8f4d63', x - 2, y + 3, 5, 1)
      b.d('#8f4d63', x - 2, y + 5, 3, 1)
    }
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
