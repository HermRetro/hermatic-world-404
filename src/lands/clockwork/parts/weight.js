import { ink } from '../../../art/brush.js'
import { ride } from '../../kit/parts/rides/ride.js'
import { still } from '../../kit/paint/decor.js'

// The going weight of the great clock: as large as a wardrobe, and flat on top. While the clock stands it hangs
// at the top and fills its hole in the floor of the Face.
const R = Math.round
const [deep, dark, face, light, rim] = ['#4a2836', '#8a4d45', '#a8624a', '#d98a52', '#fff0c0']
const tall = 62

const weight = still(64, tall, ({ d }) => {
  d(ink, 0, 0, 64, 10)
  d(light, 1, 1, 62, 7)
  d(rim, 1, 1, 62, 1)
  d(face, 1, 5, 62, 3)
  d(ink, 3, 9, 58, tall - 9)
  d(dark, 4, 10, 56, tall - 12)
  d(face, 4, 10, 42, tall - 12)
  d(light, 6, 10, 8, tall - 12)
  d(rim, 8, 10, 2, tall - 14)
  for (const y of [18, 44]) {
    d(ink, 3, y, 58, 8)
    d(light, 4, y + 1, 56, 5)
    d(rim, 4, y + 1, 44, 1)
    for (let u = 8; u < 60; u += 12) d(deep, u, y + 3, 2, 2)
  }
})

export const goingWeight = ride({
  w: 60,
  h: 24,
  word: 'Ride',
  call: 'Pull',
  seat: { y: 0 },
  deck: { half: 32, up: 0 },
  bore: null,
  pull: 0.1,
  run: 'chain',
  stride: 32,
  live(it, b) {
    // Two chains over its corners. She stands between them.
    const top = Math.min(it.ends[0].y, it.ends[1].y) - 150
    for (const side of [-1, 1]) {
      const x = R(it.x) + side * 26
      b.d(ink, x - 2, top, 5, it.y - top)
      for (let y = top + (((R(it.y) % 8) + 8) % 8); y < it.y - 6; y += 8) {
        b.d(light, x - 1, y, 3, 5)
        b.d(ink, x, y + 1, 1, 3)
        b.d(dark, x, y + 5, 1, 3)
      }
    }
  },
  paint: (it, b) => weight(b.ctx, it.x, it.y + tall),
  post(b, end, it) {
    if (end.which) return
    // The pulleys the chains go over, on a beam between two posts.
    const y = end.y - 150
    b.d(ink, end.x - 46, y - 2, 92, 9)
    b.d(dark, end.x - 45, y - 1, 90, 7)
    b.d(light, end.x - 45, y - 1, 90, 2)
    for (const side of [-1, 1]) {
      const x = end.x + side * 26
      b.disk(ink, x, y + 2, 9)
      b.disk(face, x, y + 2, 7)
      b.disk(light, x, y + 1, 5)
      const a = it.y / 9
      b.d(ink, x + 4 * Math.cos(a) - 1, y + 2 + 4 * Math.sin(a) - 1, 3, 3)
      b.d(ink, end.x + side * 42 - 3, y + 6, 6, 144)
      b.d(face, end.x + side * 42 - 2, y + 6, 4, 144)
      b.d(light, end.x + side * 42 - 2, y + 6, 1, 144)
    }
  },
})
