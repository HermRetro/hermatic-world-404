import { ink } from '../../../art/brush.js'

// The two things everything heavy is put together from here: a beam in any direction and a pole with iron bands.
export const [body, face, light] = ['#6d3945', '#9f514b', '#ed965b']

export function beam(b, x, y, X, Y, thick = 5) {
  b.line(ink, x, y, X, Y, thick + 2)
  b.line(body, x + 1, y + 1, X + 1, Y + 1, thick)
  b.line(face, x + 1, y + 1, X + 1, Y + 1, Math.max(1, thick - 3))
}

export function pole(b, x, from, to, thick = 7) {
  b.d(ink, x - 1, from, thick + 2, to - from)
  b.d(body, x, from, thick, to - from)
  b.d(face, x, from, Math.round(thick * 0.6), to - from)
  b.d(light, x, from, 1, to - from)
  for (let y = from + 21; y < to - 4; y += 48) {
    b.d(ink, x - 2, y, thick + 4, 5)
    b.d('#6b7ba6', x - 1, y + 1, thick + 2, 3)
  }
}
