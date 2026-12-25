import { once } from '../kit/behind/marks.js'

// The marsh sends its own weather ahead. Where the two lands meet, its grey stands on the evening like a wall,
// so that one walks through something from one hour into the other.
const right = -12240 + 240 * 16
const top = -316 - 320
const [wide, tall] = [230, 960]
const R = Math.round
const S = Math.sin
const [night, deep, mid, lit, rim] = ['#33425a', '#3b4b5b', '#465765', '#5d6c7a', '#a3969c']

/** How far it reaches out over the hill, in long flat billows. */
const face = (v) =>
  R(
    64 +
      20 * Math.abs(S(v / 43 + 0.7)) +
      11 * Math.abs(S(v / 17 + 2)) +
      30 * S(v / 160 + 1) +
      5 * S(v * 0.31),
  )

const wall = once(wide, tall, ({ d, rnd }) => {
  for (let v = 0; v < tall; v += 2) {
    const u = wide - face(v)
    d(lit, u, v, wide - u, 2)
    d(mid, u + 9 + R(4 * S(v * 0.13)), v, wide, 2)
    d(deep, u + 24 + R(7 * S(v * 0.09 + 1)), v, wide, 2)
    d(rim, u, v, 2, 2)
    // Rags that have come loose and lie before it.
    const rag = S(v * 0.121 + 1) + 0.6 * S(v * 0.41)
    if (rag > 1.05) d(lit, u - R(14 + rag * 34), v, R(14 + rag * 16), 2)
  }
  for (let n = 0; n < 90; n++) {
    const v = 2 * R(rnd() * 470)
    const u = wide - face(v) + 26 + rnd() * 60
    d([night, mid, mid][n % 3], u, v, 20 + rnd() * 70, 2 + 2 * R(rnd() * 2))
  }
})

/** Behind the ground and before the evening. */
export function mist(ctx, { ox, W }) {
  if (ox + W < right - wide || ox > right) return
  ctx.drawImage(wall(), right - wide, top)
}
