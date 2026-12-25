import { night } from '../waters.js'

// Where a cave opens to the sky its wall does not end like a sheet of paper: it wears out in the opening, wider
// under its roof and over its floor, with a little light on the edge. What was built ends in a post.
const S = Math.sin
const [dark, body, rim] = ['#10313d', '#163f4b', '#2a8f8d']
const post = ['#24152f', '#5f3258', '#8f4d63', '#ffe2b0']

export function mouths({ left, top }) {
  const [col0, row0] = [left / 16, (top - 4) / 16]
  function pass(b, s, k) {
    // What is covered up keeps its secret.
    if (s.flags & (k.solid | k.air | k.veil | k.hidden)) return
    // Down there the water is in front of every wall.
    if (s.row - row0 >= night.top) return
    const x = s.x - 8
    for (const way of [-1, 1]) {
      if (!s.is(way, 0, k.air) || !s.open(way, 0)) continue
      const edge = way > 0 ? x + 16 : x
      if (s.row - row0 > 7 && s.row - row0 < 14 && s.col - col0 > 80) {
        for (const [n, tone] of post.entries()) b.d(tone, way > 0 ? edge + n : edge - n - 1, s.y, 1, 16)
        continue
      }
      for (let v = 0; v < 16; v++) {
        const y = s.y + v
        const roof = s.open(0, -1) ? 0 : Math.max(0, 11 - v)
        const floor = s.open(0, 1) ? 0 : Math.max(0, v - 8)
        const wide = Math.round(4 + 2.4 * S(y * 0.23) + 1.6 * S(y * 0.61 + 1) + roof + floor)
        const from = way > 0 ? edge : edge - wide
        b.d(body, from, y, wide, 1)
        b.d(dark, way > 0 ? from + wide - 3 : from, y, 3, 1)
        b.d(rim, way > 0 ? from + wide - 1 : from, y, 1, 1)
      }
    }
    if (s.row - row0 > 6 || !s.is(0, 1, k.air) || !s.open(0, 1)) return
    for (let u = 0; u < 16; u++) {
      const tall = Math.round(5 + 2.6 * S((x + u) * 0.19) + 1.7 * S((x + u) * 0.53 + 2))
      b.d(body, x + u, s.y + 16, 1, tall)
      b.d(dark, x + u, s.y + 13 + tall, 1, 3)
      b.d(rim, x + u, s.y + 16 + tall, 1, 1)
    }
  }
  pass.along = pass.across = 2
  return pass
}
