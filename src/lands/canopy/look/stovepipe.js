import { ink, peach } from '../../../art/brush.js'
import { col0, row0 } from '../squares.js'

// The fire of the market draws through a pipe that goes straight up through everything: hall, floor, loft, Hill.
// What sticks out up there is in parts/chimney.js.
const [column, hood, highest] = [99, 33, 14]
const [dark, iron, light] = ['#2a2036', '#5b4458', '#a45658']

export function stovepipe(b, s, k) {
  const r = s.row - row0
  if (s.col - col0 !== column || r < highest || r > hood || s.flags & k.solid) return
  const { x, y } = s
  if (r === hood) {
    for (let v = 0; v < 12; v++) {
      const half = 5 + v
      b.d(ink, x - half - 1, y + v, half * 2 + 3)
      b.d(iron, x - half, y + v, half * 2 + 1)
      b.d(light, x - half + 1, y + v, 3)
      b.d(dark, x + half - 5, y + v, 5)
    }
    b.d(ink, x - 18, y + 12, 37, 4)
    b.d(light, x - 17, y + 13, 35, 1)
    b.d(peach, x - 17, y + 13, 9, 1)
    return
  }
  b.d(ink, x - 6, y, 13, 16)
  b.d(iron, x - 5, y, 11, 16)
  b.d(light, x - 4, y, 2, 16)
  b.d(dark, x + 3, y, 3, 16)
  // A joint in every third square, and a plate where it goes through a floor.
  const through = !s.open(0, -1)
  if (through || r % 3 === 0) {
    const wide = through ? 11 : 7
    b.d(ink, x - wide - 1, y - 1, wide * 2 + 3, 6)
    b.d(iron, x - wide, y, wide * 2 + 1, 4)
    b.d(light, x - wide, y, wide + 3, 1)
  }
}
stovepipe.along = stovepipe.across = 1
