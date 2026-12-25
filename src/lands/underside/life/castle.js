import { ink } from '../../../art/brush.js'
import { trinket } from '../parts/trinket.js'
import { brass, cream, rose } from './tones.js'

// A castle of sand that is never finished. Every touch makes it one tower larger, and it is still there on another
// day, because the tide comes from the other side.
const most = 9
// Where each tower stands, how wide and how high, in the order they are built.
const towers = [
  [22, 12, 16],
  [8, 10, 11],
  [38, 10, 12],
  [15, 8, 22],
  [32, 8, 24],
  [0, 8, 8],
  [48, 8, 8],
  [24, 6, 32],
  [26, 2, 42],
]
const sand = [brass[1], '#dd9a70', '#ffcc87', cream]
// Where each row of the heap it stands on begins, and how wide it is.
const heap = [
  [-4, 64],
  [0, 55],
  [7, 40],
]

function tower(p, n, up) {
  const [x, wide, tall] = towers[n]
  const high = Math.max(1, Math.round(tall * up))
  if (n === most - 1) {
    // The last of them is a flag.
    p(ink, x, 32, 1, Math.round(12 * up))
    if (up > 0.6) p(rose[2], x + 1, 39, 6, 4)
    return
  }
  p(ink, x - 1, 0, wide + 2, high + 1)
  p(sand[1], x, 0, wide, high)
  p(sand[2], x, 0, 2, high)
  p(sand[0], x + wide - 2, 0, 2, high)
  for (let u = 0; u < wide; u += 4) {
    p(ink, x + u - 1, high, 4, 3)
    p(sand[2], x + u, high, 2, 2)
  }
  if (tall > 14) p(ink, x + (wide >> 1) - 1, high - 7, 2, 3)
}

export const castle = (where) =>
  trinket({
    id: 'castle',
    wide: 56,
    tall: 20,
    lasts: 0.5,
    reach: 6,
    prompt: 'Build',
    sound: 'sand',
    asks: (it) => (it.land.kept.towers < most ? 'Build' : 'Admire'),
    touch(it, w) {
      const { kept } = it.land
      if (kept.towers >= most) return void w.noise('hum', it.x, it.y - 20)
      kept.towers++
      if (kept.towers === most) w.noise('applause', it.x, it.y, { volume: 0.3 })
    },
    moves(p, { u, it }) {
      const count = it.land.kept.towers
      // A low heap, before anybody has built on it.
      for (const [v, [from, wide]] of heap.entries()) {
        p(sand[v ? 1 : 0], from, v, wide, 1)
        p(sand[2], from + 2, v, wide - 8, 1)
      }
      for (let n = 0; n < count; n++) tower(p, n, n === count - 1 && u !== null ? u : 1)
    },
    ...where,
  })
