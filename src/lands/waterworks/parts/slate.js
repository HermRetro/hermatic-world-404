import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { size } from '../../kit/tiles.js'
import { iron } from '../pieces/metal.js'

// A slate as large as a door, hung on two chains under the Swallow Shelf, for whoever wants to draw on the Nave.
const R = Math.round
const [wide, tall] = [112, 80]
const face = still(wide, tall, ({ d, rnd }) => {
  d(ink, 0, 4, wide, tall - 4)
  d('#7a4348', 1, 5, wide - 2, tall - 6)
  d('#ed965b', 1, 5, wide - 2, 1)
  d(ink, 5, 9, wide - 10, tall - 14)
  d('#16283a', 6, 10, wide - 12, tall - 16)
  // Wiped with a sleeve, many times.
  for (let n = 0; n < 26; n++)
    d('#1f3a4c', 8 + rnd() * (wide - 40), 12 + rnd() * (tall - 24), 8 + rnd() * 16, 1)
  for (const u of [14, wide - 18])
    (d(ink, u - 1, 0, 6, 6), d(iron.light, u, 1, 4, 4), d(ink, u + 1, 2, 2, 2))
})

const kind = {
  layer: -3,
  paint(it, b) {
    const [x, y] = [R(it.x), R(it.y)]
    for (const u of [-wide / 2 + 16, wide / 2 - 16])
      for (let v = 0; v < it.chain; v += 6) {
        b.d(ink, x + u - 2, y - tall - it.chain + v, 4, 5)
        b.d(iron.light, x + u - 1, y - tall - it.chain + v + 1, 2, 3)
      }
    face(b.ctx, x, y)
  },
}
/** `chain` squares from its upper edge to what it hangs from. */
export const slate = ({ chain, ...more }) => ({
  kind,
  chain: chain * size,
  w: wide,
  h: tall,
  free: true,
  ...more,
})
