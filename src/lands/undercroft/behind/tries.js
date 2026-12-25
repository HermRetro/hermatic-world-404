import { speck } from '../../kit/paint/raster.js'
import { xOf, yOf } from '../look/where.js'

// The great pale arrow has seen a house that lies askew. It draws a dashed line round it, as one does before one
// moves something, and turns the line upright. The house stays as it is. The arrow lets go.
const R = Math.round
const dash = '#fff3bb'
/** Which place in the world the house is seen behind. */
export const house = { x: xOf(58), y: yOf(30) }
const askew = -0.17
const [wide, tall] = [150, 132]
const [press, lets] = [4.6, 8.4]

function outline({ d }, x, y, a, t) {
  const [c, s] = [Math.cos(a), Math.sin(a)]
  const at = (u, v) => [R(x + u * c - v * s), R(y + u * s + v * c)]
  const round = 2 * (wide + tall)
  for (let n = R(t * 12) % 9; n < round; n += 9)
    for (let i = 0; i < 5; i += 1.5) {
      let k = (n + i) % round
      const [u, v] =
        k < wide
          ? [k, 0]
          : (k -= wide) < tall
            ? [wide, k]
            : (k -= tall) < wide
              ? [wide - k, tall]
              : [0, tall - (k - wide)]
      d(dash, ...at(u - wide / 2, v - tall / 2), 2, 2)
    }
  // Eight handles to take hold of, as if it were a picture.
  for (const u of [-1, 0, 1])
    for (const v of [-1, 0, 1]) {
      if (!u && !v) continue
      const [hx, hy] = at((u * wide) / 2, (v * tall) / 2)
      d('#1d1838', hx - 3, hy - 3, 7, 7)
      d(dash, hx - 2, hy - 2, 5, 5)
    }
}

/** Gives the arrow something to try. */
export function tries(cursor) {
  const { act } = cursor
  return {
    ...cursor,
    act: {
      ...act,
      paint(it, b, s) {
        const { age, at } = it
        if (s.w.reduced) outline(b, at.x, at.y, askew, 0)
        else if (age > press && age < lets) {
          const u = (age - press) / (lets - press)
          // It gives a little, again and again, and springs back.
          const pull =
            u < 0.2 || u > 0.92
              ? 0
              : 0.6 + 0.4 * Math.sin(u * 21) * (1 - u) - 0.1 * speck(R(u * 9), 1, 2)
          outline(b, at.x, at.y, askew * (1 - pull), age)
        }
        act.paint(it, b, s)
      },
    },
  }
}
