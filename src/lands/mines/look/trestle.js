import { ink } from '../../../art/brush.js'

// The legs under the old trestle: crossed timber, no two alike, and one of them mended with a pew.
const [light, face, dark] = ['#8a4650', '#5a3142', '#472a3c']
const deck = 80 + 44
const every = 7

/** One leg for every seventh board of the deck, down to the painted floor. */
export function trestle(b, s, k) {
  if (!(s.flags & k.ledge) || s.row !== deck || (s.col + 2) % every) return
  let below = 1
  while (below < 16 && s.open(0, below)) below++
  const [x, top, foot] = [s.x, s.y + 7, s.y + below * 16 + 3]
  const lean = 13 + Math.round(s.chance() * 5)
  const bar = (tone, u, v, U, V, thick) => {
    b.line(ink, u, v, U, V, thick + 2)
    b.line(tone, u, v, U, V, thick)
  }
  b.d(ink, x - 21, top - 1, 42, 8)
  b.d(face, x - 20, top, 40, 6)
  b.d(light, x - 20, top, 40, 1)
  const tall = foot - top - 6
  // A cross between the legs, now and then with one arm only.
  const [one, other] = [s.chance(), s.chance()]
  if (one < 0.85) bar(dark, x - lean + 2, foot - 24, x + 6, top + tall * 0.42, 2)
  if (other < 0.7) bar(dark, x + lean - 2, foot - 24, x - 6, top + tall * 0.42, 2)
  for (const side of [-1, 1]) {
    bar(face, x + side * 6, top + 6, x + side * lean, foot, 4)
    b.line(light, x + side * 6 - 1, top + 6, x + side * lean - 1, foot, 1)
  }
  b.d(ink, x - 13, top + tall * 0.42 - 1, 26, 6)
  b.d(face, x - 12, top + tall * 0.42, 24, 4)
  b.d(light, x - 12, top + tall * 0.42, 24, 1)
  for (const side of [-1, 1]) {
    b.d(ink, x + side * lean - 5, foot - 5, 11, 6)
    b.d('#605878', x + side * lean - 4, foot - 4, 9, 4)
    b.d('#a9a2c0', x + side * lean - 4, foot - 4, 9, 1)
  }
}
trestle.along = 16
trestle.across = 3
