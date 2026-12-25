import { cream, ink } from '../../../art/brush.js'

// What is left where the great square hung: its outline in dots, and a card on which there is nothing yet.
const kind = {
  layer: -6,
  paint(it, { d }) {
    const big = it.land.things.find((one) => one.name === it.of)
    if (!big?.done && !big?.trip) return
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    for (let n = 0; n < 80; n += 6)
      for (const [u, v] of [
        [x - 40 + n, y - 90],
        [x - 40 + n, y - 11],
        [x - 40, y - 90 + n],
        [x + 39, y - 90 + n],
      ])
        d('#6fa4d8', u, v, 2, 2)
    d(ink, x - 13, y - 18, 26, 18)
    d('#dcd9cf', x - 12, y - 17, 24, 16)
    d(cream, x - 12, y - 17, 24, 1)
  },
}
/** `of` the great square whose place it is. */
export const blank = (options) => ({ kind, ...options })
