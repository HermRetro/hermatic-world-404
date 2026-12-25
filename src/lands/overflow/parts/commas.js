import { speck } from '../../kit/paint/raster.js'

// Commas. They sit in rows on whatever is written, always a little after something, and go up all together when
// somebody comes. When it has been quiet for a while they settle again, each after something else.
const R = Math.round
const ink = '#0e1530'
const shy = 52
const calm = 3.5
const up = 0.9

const kind = {
  layer: 1,
  start(it) {
    it.flock = Array.from({ length: it.count }, (_, n) => ({
      n,
      seat: 0,
      from: null,
      left: -9,
      x: it.x + (speck(n, 1, it.seed) - 0.5) * it.w,
      y: it.y,
    }))
    it.scared = -9
  },
  hear(it, w, { name, x, y }) {
    if (!name.startsWith('tune:') && Math.hypot(x - it.x, y - it.y) < 150) scatter(it, w, x, true)
  },
  step(it, w) {
    const h = w.hero
    // Sitting she is part of the furniture.
    const near = Math.abs(h.y - it.y) < 60 && !(h.sit > 0.3)
    if (near) scatter(it, w, h.x, false)
    for (const one of it.flock) {
      if (!one.away || w.time < one.left + calm + one.n * 0.35) continue
      if (near && Math.abs(h.x - it.x) < it.w / 2 + shy) continue
      one.away = false
      one.seat++
      one.back = w.time
      one.x = it.x + (speck(one.n, one.seat * 7 + 1, it.seed) - 0.5) * it.w
    }
  },
  paint(it, b, w, t) {
    for (const one of it.flock) {
      const gone = (w.time - one.left) / up
      const home = (w.time - (one.back ?? -9)) / up
      if (one.away) {
        if (gone >= 1 || w.reduced) continue
        flying(b, one.x + one.way * 70 * gone, it.y - 90 * gone * (1.4 - 0.4 * gone), t + one.n)
      } else if (home < 1 && !w.reduced) {
        const k = 1 - home
        flying(b, one.x - 50 * k, it.y - 80 * k * k, t + one.n)
      } else sitting(b, R(one.x), R(it.y), w.reduced ? 0 : t * 0.8 + one.n * 1.7, one.n)
    }
  },
}

function scatter(it, w, x, all) {
  let heard = false
  for (const one of it.flock) {
    if (one.away || (!all && Math.abs(one.x - x) > shy)) continue
    one.away = heard = true
    one.left = w.time + (one.n % 3) * 0.05
    one.way = Math.sign(one.x - x) || 1
  }
  if (heard) w.noise('flutter', x, it.y - 10, { volume: 0.5 })
}

function sitting({ d }, x, y, t, n) {
  // A hop to the side now and then, and a peck at the next letter.
  const pecks = Math.sin(t) > 0.86 ? 1 : 0
  const way = n % 2 ? 1 : -1
  d(ink, x - 3, y - 7 + pecks, 6, 5)
  d('#c9c8dc', x - 2, y - 6 + pecks, 4, 3)
  d(ink, x + way * 2 - 1, y - 9 + pecks * 3, 4, 4)
  d('#f7f7ea', x + way * 2, y - 8 + pecks * 3, 2, 2)
  d(ink, x - way * 2 - 1, y - 3, 3, 2)
  d(ink, x - way * 4, y - 1, 2, 1)
}

function flying({ d }, x, y, t) {
  const wing = Math.sin(t * 16) > 0
  d(ink, R(x) - 2, R(y) - 3, 5, 4)
  d('#f7f7ea', R(x) - 1, R(y) - 2, 3, 2)
  d('#c9c8dc', R(x) - 5, R(y) - (wing ? 6 : 1), 4, 2)
  d('#c9c8dc', R(x) + 2, R(y) - (wing ? 6 : 1), 4, 2)
  d(ink, R(x) - 3, R(y) + 1, 2, 2)
}

/** `count` of them along `w` pixels of level floor, their square in the middle. `seed` seats them differently. */
export const commas = ({ count = 5, w = 96, seed = 1, ...more } = {}) => ({
  kind,
  count,
  seed,
  w,
  h: 12,
  ...more,
})
