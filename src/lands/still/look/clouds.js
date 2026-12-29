import { once, rolling } from '../../kit/behind/marks.js'
import { spark } from '../tower/times.js'
import { part } from './tones.js'
import { speck } from '../../kit/paint/raster.js'

// Clouds that hang like coats. Their undersides are gold, for the light comes from below the edge of the world.
const R = Math.round
const [body, shade, gold, bright] = ['#5e5470', '#4c4666', '#c99e78', '#f6e7bd']
const long = 760

function cloud(w, h, seed) {
  return once(w, h, ({ d }) => {
    const top = rolling(
      w * 2,
      [
        [3, 5],
        [7, 3],
        [13, 2],
      ],
      seed,
    )
    const foot = rolling(
      w * 2,
      [
        [2, 2],
        [9, 1.5],
      ],
      seed + 9,
    )
    for (let x = 0; x < w; x++) {
      // Thick in the middle, and drawn out thin to both sides.
      const u = (2 * x) / w - 1
      const thick = Math.sqrt(1 - u * u)
      const y0 = R(h * 0.62 - thick * (h * 0.46) - top(x) * thick)
      const y1 = R(h * 0.62 + thick * (h * 0.24) + foot(x) * thick)
      if (y1 <= y0) continue
      d(body, x, y0, 1, y1 - y0)
      d(shade, x, y0 + R((y1 - y0) * 0.5), 1, Math.ceil((y1 - y0) * 0.5))
      const rim = 1 + R(2.4 * thick * (0.5 + 0.5 * Math.sin(x * 0.07 + seed)))
      d(gold, x, y1 - rim, 1, rim)
      if (thick > 0.5 && speck(R(x / 5), seed, 3) > 0.4) d(bright, x, y1 - 1)
    }
  })
}

// Image, height above the horizon, place, and how fast it goes along with T.
/** @type {[() => any, number, number, number, number, number][]} */
const all = [
  [cloud(240, 58, 1), 214, 40, 1.6, 240, 58],
  [cloud(150, 38, 2), 156, 330, 1.1, 150, 38],
  [cloud(310, 70, 3), 286, 470, 2, 310, 70],
  [cloud(110, 28, 4), 118, 640, 0.8, 110, 28],
  [cloud(190, 44, 5), 246, 700, 1.7, 190, 44],
]

// Like the crack on the seventh stone. One cloud shows it first, then
// its neighbours. The storm travels back along the same cracks on a rewind.
function charge(b, x, y, w, h, t) {
  if (t < spark.from - 3 || t > spark.until) return
  const age = t - (spark.from - 3 + (w % 6) * 0.38)
  const many = R(7 * part(age, 0, 0.95))
  let a = x + R(w * 0.38)
  let c = y + R(h * 0.53)
  for (let n = 0; n < many; n++) {
    const u = a + (n % 2 ? -6 : 11)
    const v = c + (n % 2 ? 0 : 6)
    b.line(t < spark.from ? '#8cc6d0' : '#f6e7bd', a, c, u, v, 1)
    a = u
    c = v
  }
}

export function clouds() {
  return {
    period: 1280,
    up: 1,
    down: 1,
    over: null,
    under: null,
    ground: () => 0,
    paint() {},
    live(b, s) {
      const t = s.w.lands.get('still').kept.t
      for (const [image, above, at, pace, w, h] of all) {
        const y = s.foot - above
        if (y > s.bottom || y + h < s.top) continue
        const first = at + (s.w.reduced ? 0 : R(t * pace))
        for (let x = first + Math.floor((s.left - w - first) / long) * long; x < s.right; x += long)
          if (x + w > s.left) {
            b.ctx.drawImage(image(), x, y)
            charge(b, x, y, w, h, t)
          }
      }
    },
  }
}
