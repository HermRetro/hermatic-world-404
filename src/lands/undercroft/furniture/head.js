import { speck } from '../../kit/paint/raster.js'
import { ink, piece } from './piece.js'

// The stone over the ear of the head: as large as a mill wheel, on a cushion, and a band goes over the hair from
// it. In the cave it is a ledge of old masonry. Seen from the other end of the room it is half of a headphone.
const [edge, light, face, low, dark] = ['#fbeadb', '#a9a0bd', '#857a9f', '#544b72', '#2a2544']
const R = Math.round

/** A slab with round ends: `bend` is how far they go in. */
function rounded(d, x, y, w, h, bend, tone) {
  for (let v = 0; v < h; v++) {
    const k = Math.abs((v + 0.5) / h - 0.5) * 2
    const cut = R(bend * (1 - Math.sqrt(1 - k * k)))
    d(tone(v), x + cut, y + v, w - 2 * cut)
  }
}

function disc({ d }, w, h) {
  // The cushion under it, in folds.
  rounded(d, 9, h - 17, w - 18, 17, 9, () => ink)
  rounded(d, 10, h - 16, w - 20, 15, 8, (v) => (v < 3 ? dark : v < 11 ? low : dark))
  for (let x = 20; x < w - 16; x += 7) d(dark, x + R(speck(x, 1, 5) * 2), h - 14, 1, 11)
  // The wheel itself: a rim, two turned grooves, moss where nobody steps.
  d(ink, 0, 0, w, 20)
  d(face, 1, 0, w - 2, 19)
  d(edge, 1, 0, w - 2)
  d(light, 1, 1, w - 2, 2)
  d(low, 1, 6, w - 2)
  d(light, 1, 7, w - 2)
  d(low, 1, 13, w - 2)
  d(light, 1, 14, w - 2)
  d(low, 1, 17, w - 2, 2)
  for (let n = 0; n < 7; n++) {
    const x = 6 + R(speck(n, 2, 6) * (w - 20))
    d(n % 2 ? '#3f6b70' : low, x, n % 2 ? 1 : 3 + (n % 3) * 4, 4 + (n % 3), 1)
    if (n % 2) d('#3f6b70', x + 1, 2, 2, 1 + (n % 3))
  }
  // A letter of its maker, worn away but for a corner.
  d(low, w - 34, 9, 7, 1)
  d(low, w - 34, 9, 1, 3)
}

export const head = [piece(59, 65, 86, 32, disc, { layer: 1 })]
