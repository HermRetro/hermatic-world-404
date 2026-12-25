import { poses } from '../../kit/behind/marks.js'
import { behindOf } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'
import { appears, passed } from './hearing.js'

// Thirty pairs of eyes in the dark behind the gallery. They hang with their heads down. Where a ring goes over
// them they shut, row by row, so the ring itself is seen going on through the dark.
const [ink, fur] = ['#0c0f24', '#2b2850']
const bat = poses(18, 22, ({ d, disk }, n) => {
  // Hung up by the feet, the wings wrapped round it.
  d(ink, -2, -20, 1, 4)
  d(ink, 1, -20, 1, 4)
  for (let y = 0; y < 13; y++) {
    const half = 4 + (n ? 1 : 0) - Math.abs(y - 5) * 0.35
    d(ink, -half - 1, -17 + y, 2 * half + 2)
    d(fur, -half, -17 + y, half)
  }
  disk(ink, 0, -3, 4, 3)
  for (const side of [-1, 1]) d(ink, side * 3 - 1, -1, 2, 3)
})

export const batsEyes = ({ many = 30, wide = 150, high = 76, ...options }) => {
  const pairs = Array.from({ length: many }, (_, n) => {
    const row = n % 5
    return {
      x: ((Math.floor(n / 5) + 0.5 + 0.5 * (row % 2)) / Math.ceil(many / 5) - 0.5) * wide,
      y: (row / 4 - 0.5) * high + 7 * speck(n, 3, 5),
      late: speck(n, 1, 5),
      big: speck(n, 2, 5) > 0.7 ? 1 : 0,
    }
  })
  for (const one of pairs) one.x += 11 * (one.late - 0.5)
  return {
    act: {
      name: 'bats-eyes',
      start: (it) => (it.lids = pairs.map(() => 1)),
      hold(it, w, dt) {
        this.step(it, w, dt)
      },
      step(it, w, dt) {
        for (const [n, one] of pairs.entries()) {
          const { x, y } = appears(it, w, one.x, one.y)
          const shut = passed(w, x, y) < 0.55 + 0.5 * one.late
          it.lids[n] = Math.max(0, Math.min(1, it.lids[n] + (shut ? -9 : 1.6) * dt))
        }
      },
      paint(it, { d, ctx }, s) {
        const { hero } = s.w
        const goal = s.w.quiet >= 1 && it.hint ? it.hint : { x: hero.x, y: hero.y - 20 }
        const spot = behindOf(it, s.w, goal)
        for (const [n, one] of pairs.entries()) {
          const [x, y] = [Math.round(it.x + one.x), Math.round(it.y + one.y)]
          bat(ctx, x, y + 3, one.big)
          const lid = it.lids[n]
          const blink = s.t > 0 && (s.t + 9 * one.late) % (5 + 4 * one.late) < 0.14
          const look = Math.sign(Math.round((spot.x - x) / 60))
          for (const side of [-3, 2]) {
            if (lid < 0.5 || blink) d('#6b5a4a', x + side, y, 2, 1)
            else {
              d('#ffe08a', x + side, y - 1, 2, 2)
              d('#8a5a3c', x + side + (look > 0 ? 1 : 0), y - (spot.y < y ? 1 : 0), 1, 1)
            }
          }
          if (lid >= 0.5) s.shine(x, y, 12, '#ffe08a', 0.42)
        }
      },
    },
    ...options,
  }
}
