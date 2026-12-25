import { size } from '../../tiles.js'
import { speck } from '../../paint/raster.js'
import { airs } from '../tones.js'
import { poses, trailing } from '../marks.js'

// Backgrounds for places that have come apart.
const S = Math.sin
const period = 1280

/**
 * The bare squares everything is made of, row upon row. `gaps` is how many are missing, `loose` how many
 * have slid out of their row. A few still carry a bit of what they were.
 */
export function squares({ air = airs.deep.far, gaps = 0.16, loose = 0.05, seed = 0 } = {}) {
  const high = 640
  const kept = [
    ['#23446055', '#2e6d86'],
    ['#6d394555', '#9f514b'],
    ['#4a365766', '#6b457f'],
  ]
  return {
    period,
    seed,
    endless: true,
    up: high,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    paint({ d }) {
      d(air.shade, 0, -high, period, high)
      for (let r = 0; r < high / size; r++)
        for (let c = 0; c < period / size; c++) {
          const x = c * size
          const y = r * size - high
          // Whole patches fall out together, not single teeth.
          const patch = speck(c >> 2, r >> 1, seed + 1) * 0.65 + speck(c, r, seed + 2) * 0.35
          if (patch < gaps) continue
          const off = speck(c, r, seed + 3) < loose ? 3 : 0
          const tone = speck(c >> 1, r, seed + 4)
          d(tone < 0.5 ? air.body : air.back, x + off, y + off, size - 1, size - 1)
          d(air.rim, x + off, y + off, size - 1)
          d(air.rim, x + off, y + off, 1, size - 1)
          const was = speck(c, r, seed + 5)
          if (was < 0.045) {
            const [fill, edge] = kept[Math.floor(was * 66) % 3]
            d(fill, x + off + 1, y + off + 1, size - 2, size - 2)
            d(edge, x + off + 1, y + off + 5 + (c % 5), size - 2, 2)
            d(edge, x + off + 4, y + off + 9, 4, 2)
          }
        }
    },
  }
}

/**
 * An old page as high as a tower: lines of words nobody can read any more, a picture, a button. Give the
 * layer `rise: -6` and it scrolls by itself.
 */
export function page({ air = airs.dusk.far, words = '#8a7ba0', link = '#6f8fc4', seed = 0 } = {}) {
  const high = 900
  const wide = 640
  return {
    period,
    seed,
    endless: true,
    up: high,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    paint(b) {
      const { d, rnd } = b
      d(air.shade, 0, -high, period, high)
      for (let c = 0; c < 2; c++) {
        const x = c * wide + 60
        d('#0f1229', x + 7, -high, 500, high)
        d(air.back, x, -high, 500, high)
        d(air.rim, x, -high, 1, high)
        d(air.body, x + 496, -high, 4, high)
        let y = -high + 18
        while (y < -80) {
          const what = rnd()
          if (what < 0.2) {
            // A headline, two lines high.
            let u = x + 34
            for (let n = 0; n < 3 + rnd() * 3; n++) {
              const w = 24 + rnd() * 54
              d(words, u, y, w, 10)
              d(air.back, u + 5 + rnd() * 9, y + 3, w * 0.4, 3)
              u += w + 9
            }
            y += 30
          } else if (what < 0.34) {
            const side = rnd() < 0.5 ? 34 : 270
            d(air.shade, x + side, y, 196, 96)
            d(air.body, x + side + 3, y + 3, 190, 90)
            // The picture in it never came.
            for (let n = 0; n < 190; n += 2) {
              d(air.rim, x + side + 3 + n, y + 3 + (n * 90) / 190, 2)
              d(air.rim, x + side + 191 - n, y + 3 + (n * 90) / 190, 2)
            }
            for (let n = 0; n < 7; n++) line(x + (side > 100 ? 34 : 246), y + 4 + n * 13, 206)
            trailing(b, x + side + 20 + rnd() * 150, y + 94, 16 + rnd() * 20, air.shade, words)
            y += 118
          } else if (what < 0.44) {
            d('#0f1229', x + 34, y, 74, 18)
            d(link, x + 34, y, 72, 16)
            d(air.back, x + 46, y + 6, 46, 4)
            y += 36
          } else {
            const lines = 2 + Math.floor(rnd() * 5)
            for (let n = 0; n < lines; n++) line(x + 34, y + n * 13, n === lines - 1 ? 180 : 420)
            y += lines * 13 + 17
          }
        }
        function line(x0, y0, long) {
          for (let u = 0; u < long;) {
            const w = 6 + rnd() * 30
            // Some words have dropped a little below their line.
            const fell = rnd() < 0.04 ? 3 + rnd() * 5 : 0
            d(
              rnd() < 0.05 ? link : words + (rnd() < 0.3 ? '88' : 'bb'),
              x0 + u,
              y0 + fell,
              Math.min(w, long - u),
              4,
            )
            u += w + 5
          }
        }
      }
    },
  }
}

/**
 * Snow on a dead channel. It changes twice a second and a pale bar wanders slowly down through it;
 * with reduced motion it stands still.
 */
export function noise({ air = airs.deep.near, thick = 0.4, seed = 0 } = {}) {
  const field = 256
  const frames = poses(
    field,
    field,
    ({ d }, n) => {
      const half = field / 2
      for (let y = 0; y < field; y += 2)
        for (let x = 0; x < field; x += 2) {
          const a = speck(x >> 1, y >> 1, seed + n * 7)
          if (a > thick) continue
          const long = 2 + (a < thick * 0.2 ? 4 : 0)
          d(
            a < thick * 0.12 ? air.rim : a < thick * 0.5 ? air.mist : air.body,
            x - half,
            y - half,
            long,
            2,
          )
        }
    },
    field / 2,
  )
  return {
    period,
    seed,
    endless: true,
    up: 320,
    down: 0,
    over: null,
    under: null,
    ground: () => 0,
    paint({ d }) {
      d(air.shade, 0, -320, period, 320)
    },
    live({ ctx, d }, s) {
      const n = Math.floor(s.t * 2) % 4
      const x0 = Math.floor(s.left / field) * field
      const y0 = Math.floor(s.top / field) * field
      for (let y = y0; y < s.bottom; y += field)
        for (let x = x0; x < s.right; x += field) frames(ctx, x + field / 2, y + field / 2, n)
      const bar = s.top + ((s.t * 22) % (s.bottom - s.top + 90)) - 60
      d(air.rim + '22', s.left, bar, s.right - s.left, 34)
      d(air.rim + '30', s.left, bar + 26, s.right - s.left, 5 + S(s.t))
    },
  }
}
