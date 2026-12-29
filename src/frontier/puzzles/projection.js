import { cream, ink, peach } from '../../art/brush.js'
import { glint } from './details.js'

// One chart for the three brass finders and their combined projection.
// The etched path stays fixed. A bright point wraps with its column.
export const trail = [1, 0, 1, 2, 1]
export const rows = [0, 1, 3, 5, 6]

export function projection({ line, d, disk }, x, state) {
  const column = (i) => x + (i - 1) * 51
  const row = (j, offset = 0) => 103 - ((rows[j] + offset) % 7) * 10
  for (let i = 0; i < 3; i++) {
    const a = column(i)
    line('#a6dbff41', a, 43, a, 105)
    line('#a6dbff41', a, 105, x + (i - 1) * 140, 147)
    for (let j = 0; j < 7; j++) d('#dbedff74', a - 2, 43 + j * 10, 5)
  }
  for (let j = 1; j < trail.length; j++) {
    line('#372c45', column(trail[j - 1]) - 1, row(j - 1) - 1, column(trail[j]) - 1, row(j) - 1, 3)
    line(peach, column(trail[j - 1]), row(j - 1), column(trail[j]), row(j))
  }
  for (const [j, i] of trail.entries()) {
    const u = column(i),
      h = row(j)
    disk(ink, u, h, 6)
    disk(peach, u, h, 5)
    disk(ink, u, h, 4)
  }
  for (const [j, i] of trail.entries()) {
    const u = column(i),
      h = row(j, state[i])
    const c = state[i] === 0 ? glint : cream
    disk('#88e5ff36', u, h, 7)
    d(ink, u - 4, h - 1, 9, 3)
    d(ink, u - 1, h - 4, 3, 9)
    d(c, u - 3, h, 7)
    d(c, u, h - 3, 1, 7)
    d('#fff', u - 1, h - 1, 3, 3)
  }
}
