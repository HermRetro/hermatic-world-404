import { ink } from '../../../art/brush.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { measure, write } from '../../kit/text/write.js'
import { signs } from '../texts.js'

// What somebody sees of the starlings before they see what those do.
const R = Math.round

// A sign with a figure that crawls. It is older than the birds, and its paint has come off in places.
const [wide, tall, post] = [92, 40, 26]
const crawler = [
  '..........###.......',
  '.........#####......',
  '..###############...',
  '.#####.######.####..',
  '###..##..##.....####',
]
const plate = still(wide, tall + post, ({ d }) => {
  for (const x of [16, wide - 19]) {
    d(ink, x, tall - 2, 5, post + 2)
    d('#7d7497', x + 1, tall - 2, 3, post + 1)
    d('#d9d3e6', x + 1, tall - 2, 1, post + 1)
  }
  d(ink, 0, 0, wide, tall)
  d('#d9b45c', 1, 1, wide - 2, tall - 2)
  d('#fff3bb', 1, 1, wide - 2, 1)
  d('#3a2c34', 3, 3, wide - 6, 1)
  d('#3a2c34', 3, tall - 4, wide - 6, 1)
  for (const [y, row] of crawler.entries())
    for (const [x, sign] of [...row].entries())
      if (sign === '#') d('#3a2c34', 16 + x * 3, 7 + y * 3, 3, 3)
  for (let n = 0; n < 26; n++)
    d(
      n % 3 ? '#a97b45' : '#7f5a45',
      4 + R(speck(n, 3) * (wide - 10)),
      5 + R(speck(n, 8) * (tall - 11)),
      2,
      1,
    )
})
export const crawlSign = (options) => ({
  kind: {
    layer: -3,
    paint(it, b) {
      plate(b.ctx, it.x, it.y)
      const long = measure(signs.starlings)
      write(b, signs.starlings, R(it.x - long / 2), R(it.y) - post - 13, { color: '#3a2c34' })
    },
  },
  w: wide,
  h: tall + post,
  clears: 40,
  ...options,
})

// Feathers that lie where the birds sit over it. A step stirs them, and they settle a little further on.
const feather = still(10, 6, ({ d }) => {
  for (const more of [1, 0]) {
    // The one light tone that the snow lets through as it is.
    const tone = more ? ink : '#f7f8fb'
    d(tone, 1 - more, 3 - more, 3 + 2 * more, 1 + 2 * more)
    d(tone, 3 - more, 2 - more, 5 + 2 * more, 2 + 2 * more)
    d(tone, 6 - more, 1 - more, 3 + 2 * more, 2 + 2 * more)
  }
})
export const feathers = (options) => ({
  kind: {
    layer: 2,
    start(it) {
      it.lying = Array.from({ length: it.many }, (_, n) => ({
        u: (n + 0.5) * (it.w / it.many) - it.w / 2,
        up: 0,
        v: 0,
      }))
    },
    step(it, w, dt) {
      const h = w.hero
      const by = Math.abs(h.y - it.y) < 12 && Math.abs(h.vx) > 60
      for (const [n, one] of it.lying.entries()) {
        const x = it.x + one.u
        if (by && !one.up && Math.abs(h.x - x) < 8) {
          one.v = 34 + 8 * n
          one.way = Math.sign(h.vx)
        }
        if (!one.v && !one.up) continue
        one.v = Math.max(-14, one.v - 60 * dt)
        one.up = Math.max(0, one.up + one.v * dt)
        const side = one.u + (one.way ?? 0) * 12 * dt
        if (Math.abs(side) < it.w / 2) one.u = side
        if (!one.up && one.v < 0) one.v = 0
      }
    },
    paint(it, b) {
      for (const one of it.lying)
        feather(b.ctx, it.x + one.u + (one.up ? Math.sin(one.up * 0.5) * 3 : 0), it.y - one.up)
    },
  },
  h: 8,
  free: true,
  many: 3,
  ...options,
})
