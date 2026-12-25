// The four leaves of the visitors' book. On each somebody can draw with 28 by 12 squares, and the open one
// stands on the sheet, in the Picture. Three squares together are one sign for the save.
import { pack, unpack } from '../../../kit/world/pack.js'

export const [wide, tall, leaves] = [28, 12, 4]
const count = wide * tall
const per = 3

const inside = (u, v) => u >= 0 && u < wide && v >= 0 && v < tall

/** Everything drawn in the book, read from what `text()` once gave. */
export function book(text = '') {
  const cells = new Uint8Array(count * leaves)
  unpack(text, cells.length / per).forEach((three, n) => {
    for (let i = 0; i < per; i++) cells[n * per + i] = (three >> i) & 1
  })
  const at = (leaf, u, v) => leaf * count + v * wide + u
  return {
    has: (leaf, u, v) => inside(u, v) && cells[at(leaf, u, v)] === 1,
    set(leaf, u, v, on) {
      if (!inside(u, v) || cells[at(leaf, u, v)] === Number(on)) return false
      cells[at(leaf, u, v)] = Number(on)
      return true
    },
    /** One leaf as a list of 0 and 1, row by row. */
    leaf: (n) => cells.slice(n * count, (n + 1) * count),
    text: () =>
      pack(
        Array.from({ length: cells.length / per }, (_, n) =>
          [0, 1, 2].reduce((sum, i) => sum + (cells[n * per + i] << i), 0),
        ),
      ),
  }
}
