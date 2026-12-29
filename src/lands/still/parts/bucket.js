import { answer } from './answer.js'
import { prints } from '../texts.js'

// It stands where the roof lets water through, and a drop comes when the time is right. What it says when it is
// knocked against stands on it for as long as a drop falls.
const R = Math.round
const every = 2.5
const high = 82
const [ink, zinc, light, water] = ['#2a2440', '#7f6474', '#d5c3a4', '#fff3bb']

const kind = {
  layer: -4,
  // One drop is always on its way or about to be.
  paint(it, { d }, w) {
    const age = ((it.land.kept.t % every) + every) % every
    const [x, y] = [R(it.x), R(it.y)]
    const top = y - high
    const fall = age - (every - 0.55)
    if (fall < 0) d(water, x, top, 1, 1 + R(2 * (age / every)))
    else d(water, x, R(top + (high - 14) * (fall / 0.55) ** 2), 1, 3)
    if (age < 0.25 && !w.reduced)
      for (const s of [-1, 1]) d(water, x + s * R(3 + 14 * age), y - 17 - R(9 * age), 1, 1)
  },
}

export const bucket = () => [
  { kind, w: 8, h: high },
  answer({
    says: 'Knock',
    touchedBy: { bobbin: true },
    voice: 'cup',
    w: 24,
    h: 18,
    does: (it, w) => w.say([prints.bucket], it),
    draw({ d }, x, y, age) {
      for (let v = 0; v < 14; v++) {
        const half = 8 - R(v * 0.17)
        d(ink, x - half - 1, y - 15 + v, 2 * half + 2, 1)
        d(zinc, x - half, y - 15 + v, 2 * half, 1)
        d(light, x - half + 1, y - 15 + v, 2, 1)
      }
      d(ink, x - 9, y - 16, 18, 2)
      d(light, x - 8, y - 16, 16, 1)
      d(ink, x - 6, y - 1, 13, 1)
      // The handle has been knocked over to the other side.
      const over = age < 0 ? -1 : 1
      for (let n = 0; n < 7; n++)
        d(ink, x + over * (9 + R(2 * Math.sin((n / 6) * Math.PI))), y - 15 + n, 1, 1)
    },
  }),
]
