import { ink } from '../../../art/brush.js'
import { spring } from '../../kit/parts/movers/spring.js'

// What the eraser has left behind, swept into a heap. It is soft, and throws whoever lands on it.
const tones = ['#6b5a78', '#8b8fa8', '#b98a94', '#c9747a']
const made = spring({ style: 'mattress' })
const kind = {
  ...made.kind,
  paint(it, { d }) {
    const [x, y] = [Math.round(it.x), Math.round(it.y)]
    const flat = Math.max(0, Math.round(it.flat))
    for (let u = -21; u <= 21; u++) {
      const high =
        Math.round((15 - flat) * Math.cos((u / 21) * 1.45) ** 0.7) + ((u * 7) % 3 === 0 ? 1 : 0)
      d(ink, x + u, y - high - 1, 1, high + 1)
      d(tones[0], x + u, y - high, 1, high)
      if ((u * 5) % 7 < 3) d(tones[1], x + u, y - high, 2, 1)
      if ((u * 11) % 5 === 0) d(tones[2], x + u, y - Math.max(1, high - 4), 2, 1)
      if ((u * 13) % 9 === 0) d(tones[3], x + u, y - Math.max(1, high - 8), 1, 2)
    }
  },
}
/** `w` how wide it lies, `power` squares it throws her. */
export const heap = (options) => ({ ...made, ...options, kind })
