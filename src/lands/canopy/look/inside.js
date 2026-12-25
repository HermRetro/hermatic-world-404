import { left, top } from '../squares.js'
import { rooms } from '../rooms/index.js'

// How deep inside a trunk or a crown a place is. The kit counts straight up, down and across, which is right for
// layers of earth; round things want the way to the nearest air, whichever direction that is.
const [cols, rows] = [200, 80]
const fine = 4
const [wide, high] = [(cols * 16) / fine, (rows * 16) / fine]
const whole = '#@&%=+,?'

const signs = []
for (const { at, map } of rooms)
  for (const [j, line] of map.trim().split('\n').entries())
    for (const [i, sign] of [...line.trim()].entries())
      signs[(at[1] * 20 + j) * cols + at[0] * 40 + i] = sign

/** The sign of a square of the land; outside of it and where nothing is built, bark. */
export const signAt = (c, r) => (c < 0 || c >= cols ? '#' : (signs[r * cols + c] ?? '#'))

/** Two rooms of the frame were never built; the air under the long limb lies there. */
export const bare = (c, r) => c >= 120 && r >= 60

// Past the edge of the maps a tree goes on for about this many pixels, see parts/hem.js.
const past = 22
const last = (c, r) => bare(c, r) || !c || !r || c === cols - 1 || r === rows - 1

let field = null
function measure() {
  const far = new Float32Array(wide * high)
  for (let y = 0; y < high; y++)
    for (let x = 0; x < wide; x++) {
      const [c, r] = [(x * fine) >> 4, (y * fine) >> 4]
      far[y * wide + x] = !whole.includes(signAt(c, r)) ? 0 : last(c, r) ? past : 999
    }
  // Once from the upper left and once back: near enough to the true way for a shade of brown.
  const [near, slant] = [fine, fine * 1.4]
  const pull = (i, j, way) => {
    if (j >= 0 && j < far.length) far[i] = Math.min(far[i], far[j] + way)
  }
  const sweep = (d) => (i) => {
    pull(i, i - d, near)
    pull(i, i - d * wide, near)
    pull(i, i - d * (wide + 1), slant)
    pull(i, i - d * (wide - 1), slant)
  }
  const [down, up] = [sweep(1), sweep(-1)]
  for (let i = 0; i < far.length; i++) down(i)
  for (let i = far.length - 1; i >= 0; i--) up(i)
  return far
}

/** Pixels to the nearest air from a place in the world. */
export function depth(x, y) {
  field ??= measure()
  const u = Math.max(0, Math.min(wide - 1.01, (x - left) / fine - 0.5))
  const v = Math.max(0, Math.min(high - 1.01, (y - top) / fine - 0.5))
  const i = (v | 0) * wide + (u | 0)
  const [a, b] = [u % 1, v % 1]
  const over = field[i] + (field[i + 1] - field[i]) * a
  return over + (field[i + wide] + (field[i + wide + 1] - field[i + wide]) * a - over) * b
}
