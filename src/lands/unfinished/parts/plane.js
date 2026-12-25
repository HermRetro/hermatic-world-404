import { cream, ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'

// A sheet folded once, twice and out along the middle. It asks for nothing and always flies: it is the way home
// for whoever came in from above. A new sheet lies there as soon as it has gone.
const R = Math.round
const [lit, face, shade] = ['#fff3bb', '#c9d4dc', '#6f8fb8']

export const plane = ride({
  w: 46,
  h: 18,
  word: 'Fold',
  call: 'Take a sheet',
  ring: 'rustle',
  stance: 'sit',
  seat: { y: 5 },
  brisk: 1.2,
  pull: 0.3,
  sag: -30,
  oneway: true,
  run: 'rustle',
  stride: 90,
  paint(it, b) {
    const { d, line } = b
    const [x, y] = [R(it.x), R(it.y)]
    if (!it.trip) {
      // A stack of paper, the uppermost sheet with a crease in it already.
      d(ink, x - 17, y - 8, 34, 9)
      for (let v = 0; v < 7; v++) d(v % 2 ? shade : face, x - 16 + (v % 3), y - 7 + v, 31, 1)
      d(lit, x - 16, y - 7, 32, 1)
      line(shade, x - 8, y - 9, x + 9, y - 7)
      return
    }
    const way = Math.sign(it.tx * it.way) || -1
    const tip = R(it.ty * it.way * 7)
    const at = (u, v) => [x + way * u, y + v + R((u / 23) * tip)]
    for (let u = -20; u <= 22; u++) {
      const half = R(((22 - u) / 42) * 9)
      const [px, py] = at(u, -6)
      d(ink, px, py - half - 1, 1, half + 7)
      d(face, px, py - half, 1, half)
      d(shade, px, py, 1, R(half * 0.6) + 1)
      d(lit, px, py - half)
    }
    line(cream, ...at(-20, -6), ...at(22, -6))
  },
})
