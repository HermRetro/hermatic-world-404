import { roofOver } from '../kit/parts/movers/machinery.js'
import { at } from '../kit/place.js'
import { chalk, ink, light, silk, wood } from './look/tones.js'
import { toy } from './parts/toy.js'

// What only stands or hangs here and wants nothing.
const R = Math.round

// One of the lamps of the road has come down through the roof of the hall, long before anybody built the hall.
// It is still on, so the swallows have built their nests round its head: nowhere else is it as warm.
const nests = [
  [-10, 9, 7],
  [8, 7, 6],
  [-1, 2, 5],
]
const nestLamp = toy({
  id: 'nest-lamp',
  w: 40,
  h: 40,
  layer: -4,
  free: true,
  begin(it, w) {
    it.woken = -99
    it.stem = it.y - (roofOver(w, it.x, it.y) ?? it.y)
  },
  hears(it, w, { name }) {
    if (name !== 'bell' && name !== 'thud') return
    if (w.time - it.woken > 4) w.noise('swallow', it.x, it.y + 20, { volume: 0.7 })
    it.woken = w.time
  },
  shines: (it) => ({ x: it.x + 1, y: it.y + 17, radius: 84, hot: false }),
  draw({ d, disk }, { it, w, t }) {
    d(ink, -2, -it.stem, 5, it.stem)
    d(chalk[4], -1, -it.stem, 2, it.stem)
    d(ink, -3, -4, 7, 9)
    d(chalk[5], -2, -4, 5, 8)
    d(chalk[4], -2, -4, 1, 8)
    // Chalk has run down it, as wax does.
    for (const [u, long] of [
      [-6, 5],
      [-4, 9],
      [4, 7],
      [6, 3],
    ])
      d(chalk[4], u, -2, 2, long)
    d(ink, -10, 3, 21, 5)
    d(chalk[4], -9, 4, 19, 1)
    d(ink, -8, 8, 17, 14)
    d(silk[0], -7, 8, 15, 13)
    d(light, -4, 10, 9, 9)
    d(ink, 0, 8, 1, 14)
    d(ink, -6, 22, 13, 3)
    const awake = w.time - it.woken < 3
    for (const [n, [u, v, r]] of nests.entries()) {
      disk('#322c49', u, v, r + 1)
      disk(wood[3], u, v, r)
      disk(wood[2], u - 2, v - 1, r - 3)
      d('#241f38', u - 2, v - 1, 5, 3)
      // Whoever sits in there looks out when something falls, and now and then without a reason.
      const out = awake || (!w.reduced && (t + n * 5) % 13 > 11.6)
      if (out) {
        d(ink, u - 1, v - 3, 4, 4)
        d(silk[2], u, v - 1, 3, 2)
        d(chalk[0], u + 2, v - 3, 1, 1)
      }
      d(wood[0], u + 3, v + 2, 3 + n, 1)
      d(wood[1], u - 5, v + 3, 1, 4 + R(n * 1.5))
    }
  },
})

export const furniture = [at(75, 43, { ...nestLamp, dy: -14 })]
