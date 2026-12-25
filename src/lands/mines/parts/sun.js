import { ink } from '../../../art/brush.js'
import { chain, iron, sprite } from '../../kit/parts/rides/art.js'
import { size } from '../../kit/tiles.js'

// The Miner's Sun: a ring of iron with twelve lamps round a drum of glass, as wide as five squares. It has
// not burned for a long time. In its foot one square is missing.
const [wide, tall] = [84, 66]

const body = sprite(wide, tall, ({ d, line, disk }) => {
  const mid = wide / 2
  for (const side of [-1, 1]) {
    line(ink, mid, 2, mid + side * 36, 26, 4)
    line(iron.dark, mid, 2, mid + side * 36, 26, 2)
  }
  // The drum, black with old smoke.
  d(ink, mid - 13, 14, 26, 36)
  d('#17193a', mid - 12, 15, 24, 34)
  d('#262a4c', mid - 12, 15, 7, 34)
  d('#3a3656', mid - 10, 17, 2, 28)
  d('#605878', mid + 7, 20, 1, 12)
  d(ink, 2, 25, wide - 4, 9)
  d(iron.dark, 3, 26, wide - 6, 7)
  d(iron.face, 3, 26, wide - 6, 3)
  d(iron.light, 3, 26, wide - 6, 1)
  for (let n = 0; n < 6; n++) {
    const x = 9 + n * 13
    d(ink, x - 4, 33, 9, 12)
    d('#241f45', x - 3, 34, 7, 9)
    d('#3a3656', x - 3, 34, 2, 9)
    d(iron.face, x - 4, 33, 9, 2)
    disk(ink, x, 45, 3, 2)
  }
  // The foot: a square frame with nothing in it.
  d(ink, mid - 10, 48, 20, 18)
  d(iron.face, mid - 9, 48, 18, 17)
  d('#0a0b1a', mid - 7, 49, 14, 14)
  d(iron.light, mid - 9, 48, 18, 1)
})

const kind = {
  layer: -4,
  paint(it, b) {
    chain(b, it.x, it.y - tall - it.long * size + 4, it.y - tall + 4)
    body(b.ctx, it.x, it.y)
  },
}

/** Its square is the one its foot is in, `long` squares of chain hold it. */
export const sun = (options) => ({ kind, w: wide, h: tall, free: true, ...options })
