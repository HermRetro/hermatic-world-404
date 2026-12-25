import { once } from '../../kit/behind/marks.js'

// Every clock of the land is the same clock. Its scale has forty small marks, every fifth a long one, and
// before the first of them eight that are so pale that one takes them for wear. At the end the hand stands on
// top; so it would eight marks before the beginning.
const R = Math.round
const marks = 48
const before = 8
const [ink, shade, face, pale, mark, hand] = [
  '#2a2440',
  '#7e6258',
  '#f6e7bd',
  '#e6cf9f',
  '#5a3142',
  '#2a2440',
]

/** The direction of a time on the dial, as `[cos, sin]` on the picture. */
export function pointAt(t) {
  const a = ((t + before) / marks) * 2 * Math.PI - Math.PI / 2
  return [Math.cos(a), Math.sin(a)]
}

function plate({ d, disk }, r, back) {
  const c = r + 2
  disk(ink, c, c, r + 1)
  disk('#c99e78', c, c, r)
  disk(back ? '#c9b698' : face, c, c, r - 1)
  for (let n = 0; n < marks; n++) {
    const [x, y] = pointAt(n - before)
    const long = r > 14 ? (n % 5 === 3 ? 6 : 3) : n % 5 === 3 ? 3 : 1
    const color = n < before ? pale : back ? shade : mark
    for (let i = 0; i < long; i++) d(color, c + R(x * (r - 2 - i)), c + R(y * (r - 2 - i)))
  }
}

/** A dial with a radius, drawn once. Give `back` for one seen from behind, through its glass. */
export function dial(r, back = false) {
  const image = once(2 * r + 5, 2 * r + 5, (b) => plate(b, r, back))
  return (b, x, y, t) => {
    b.ctx.drawImage(image(), R(x) - r - 2, R(y) - r - 2)
    const [c, s] = pointAt(t)
    const turn = back ? -c : c
    for (let i = -R(r * 0.2); i < r - 3; i++) {
      const w = r > 14 && i < r * 0.6 ? 2 : 1
      b.d(hand, x + turn * i, y + s * i, w, w)
    }
    b.d('#c57351', R(x) - 1, R(y) - 1, 2, 2)
  }
}
