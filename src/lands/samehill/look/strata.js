import { speck, tint } from '../../kit/paint/raster.js'

// Inside the ground lie the hills that were there before, one under the other, each as a thin line of old
// turf in the shape of this one. Nobody says how many. Seen from very far away they are the lines on a shell.
const [left, top] = [-12240, -316]
const size = 16
const period = 80 * size
const middle = 60 * size

/** Height of the hill in the ring, without its steps, for a place counted from the left edge of the land. */
export function crown(x) {
  const u = Math.abs(((((x - middle) % period) + period * 1.5) % period) - period / 2) / size
  const v = Math.min(1, Math.max(0, (u - 5) / 21))
  return (20 + 4 * (1 - Math.cos(Math.PI * v))) * size
}

/** Height of the n-th old hill below that, in world pixels. They grow flatter as they lie deeper. */
export const oldHill = (x, n) => {
  const h = crown(x - left)
  const flat = 28 * size
  return top + flat + (h - flat) * 0.93 ** n + n * 38
}

const [dark, dusk, line, warm] = ['#11172f', '#151c38', '#222b4d', '#33264a'].map((one) => tint(one))

export function inside(x, y) {
  // Towards the bottom of the land they are lost in the dark, one flake after the other.
  if (y - top > 610 + 9 * Math.sin(x * 0.03) - 26 * speck(x >> 3, y >> 1, 93)) return dark
  for (let n = 0; n < 12; n++) {
    const d = y - oldHill(x, n) - 1.5 * Math.sin(x * 0.11 + n)
    if (d < 0) return dark
    if (d < 38) {
      if (d < 2) return speck(x >> 2, n, 91) < 0.82 ? (n % 3 === 2 ? warm : line) : dark
      if (d < 5 && speck(x, n, 92) < 0.16) return line
      return d < 12 ? dusk : dark
    }
  }
  return dark
}

/** The same rock as before near the open, and old hills where it was only dark. */
export function layered(rock) {
  const nothing = tint(rock.deep)
  return {
    ...rock,
    stones: null,
    tone(x, y, up, down, across) {
      const tone = rock.tone(x, y, up, down, across)
      return tone === nothing && Math.min(up, down, across) > 12 ? inside(x, y) : tone
    },
  }
}

/** Walls that sink into the rock: a little behind their face there is no joint any more. */
export const sunk = (wall) => ({
  ...wall,
  tone: (x, y, up, down, across) =>
    Math.min(up, down, across) > 30 ? inside(x, y) : wall.tone(x, y, up, down, across),
})
