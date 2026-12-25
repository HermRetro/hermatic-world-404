import { size } from '../../kit/tiles.js'
import { edgeAt } from './edge.js'

// Somebody has walked here on the ceiling, in the sand, from the pond a few steps out, once round, and no further.
const tone = ['#5a2a4b', '#8f4d63']

const kind = {
  always: true,
  layer: 1,
  start(it) {
    it.steps = null
  },
  paint(it, b, w) {
    it.steps ??= it.marks
      .map((u) => [u, edgeAt(w.plane, u, it.y, -1, [1, 4])])
      .filter(([, y]) => y !== null)
    for (const [n, [u, y]] of it.steps.entries()) {
      b.d(tone[n % 2], u - 3, y - 3, 5, 2)
      b.d(tone[n % 2], u + 3, y - 3, 2, 1)
    }
  },
}

/** Footprints under the ceiling whose lowest solid row is `face`, between two columns. */
export function prints({ id, land, from, to, face }) {
  const marks = []
  const [left, right] = [land.at[0] + from * size, land.at[0] + to * size]
  for (let u = left; u < right; u += 13) marks.push(u)
  // Round and round, and that is the end of it.
  for (const u of [5, 9, 16, 19, 25]) marks.push(right + u)
  return {
    id,
    kind,
    marks,
    x: (left + right) / 2,
    y: land.at[1] + (face + 1) * size,
    w: right - left,
    h: size,
  }
}
