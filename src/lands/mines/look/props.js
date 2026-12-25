import { ink } from '../../../art/brush.js'

// Pit props along the haulage way, one set in every fifteen squares, each with a hook that something of the
// loads used to brush.
const [light, face, dark] = ['#8a4650', '#5a3142', '#472a3c']
const roof = 80 + 69
const first = 315 + 19

export function props(b, s, k) {
  if (s.row !== roof || s.col < first || (s.col - first) % 15 || !(s.flags & k.solid)) return
  for (let n = 1; n < 5; n++) if (!s.open(0, n)) return
  const [x, y] = [s.x, s.y + 13]
  for (const side of [-1, 1]) {
    const lean = Math.round(s.chance() * 3)
    // Where the road is worn deeper the post is a longer one.
    const tall = s.open(side, 5) ? 85 : 69
    for (let n = 0; n < tall; n++) {
      const u = Math.round(x + side * (22 + (lean * n) / tall)) - 4
      b.d(ink, u, y + n, 9, 1)
      b.d(dark, u + 1, y + n, 7, 1)
      b.d(face, u + 1, y + n, 4, 1)
      b.d(light, u + 1, y + n, 1, 1)
    }
  }
  b.d(ink, x - 33, y - 5, 66, 11)
  b.d(face, x - 32, y - 4, 64, 9)
  b.d(light, x - 32, y - 4, 64, 2)
  for (const u of [-24, 21]) b.d('#c57351', x + u, y - 1, 2, 2)
  b.d(ink, x - 2, y + 5, 4, 7)
  b.d('#605878', x - 1, y + 5, 2, 6)
  b.d('#a9a2c0', x + 1, y + 9, 3, 2)
}
props.along = 6
props.across = 3
