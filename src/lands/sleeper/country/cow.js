// The crossing's cow, whom Miss Marten knows by her spots.
import { ink, cream } from '../../../art/brush.js'

/** Seen from the side, her head to the left. The corner of her back is at `x`, `y`. */
export function cow(b, x, y) {
  const red = '#7a4a52'
  for (const [u, w] of [
    [5, 5],
    [12, 4],
    [41, 4],
    [48, 5],
  ]) {
    b.d(ink, x + u - 1, y + 18, w + 2, 17)
    b.d(u % 2 ? cream : '#b7a58c', x + u, y + 18, w, 14)
  }
  // Her back, which hangs a little, her belly and the rump.
  for (const more of [1, 0]) {
    const colour = more ? ink : cream
    b.disk(colour, x + 10, y + 11, 10 + more, 11 + more)
    b.disk(colour, x + 46, y + 10, 10 + more, 10 + more)
    b.d(colour, x + 9, y + 2 - more, 38, 20 + 2 * more)
    b.d(colour, x - 5 - more, y + 1 - more, 12, 11 + 2 * more)
    b.disk(colour, x - 8, y + 4, 7 + more, 6 + more)
    b.d(colour, x - 17 - more, y + 4 - more, 9, 8 + 2 * more)
  }
  b.disk('#b7a58c', x + 28, y + 21, 17, 2)
  b.disk('#d4826f', x + 40, y + 23, 5, 3)
  b.disk(red, x + 13, y + 8, 7, 6)
  b.disk(red, x + 33, y + 6, 8, 4)
  b.disk(red, x + 50, y + 13, 5, 5)
  b.d(red, x - 9, y - 1, 7, 6)
  // The muzzle, an eye, the ear, two horns, and the tail with its tuft.
  b.d('#d4826f', x - 17, y + 6, 5, 6)
  b.d(ink, x - 16, y + 8, 2, 2)
  b.d(ink, x - 8, y + 2, 2, 3)
  b.d(ink, x - 2, y - 2, 8, 5)
  b.d(red, x - 1, y - 1, 6, 3)
  for (const u of [-10, -4]) b.d('#e8c99a', x + u, y - 6, 2, 4)
  b.line(ink, x + 56, y + 5, x + 59, y + 22, 2)
  b.disk(ink, x + 59, y + 25, 2, 4)
}
