import { once } from '../../kit/behind/marks.js'
import { alongOf, sound } from '../../kit/behind/stage.js'
import { speck } from '../../kit/paint/raster.js'

// What passes between her and whoever is watching: loose sheets in the draught, and now and then a wide piece of tracing
// paper. On it somebody has drawn her already, in white line, standing where she is not.
const R = Math.round
const S = Math.sin
const [wide, high] = [236, 460]
const wings = 420

const sheet = once(wide, high, ({ d }, w, h) => {
  // So thin that everything can still be read through it.
  d('#a9cdf01e', 0, 0, w, h)
  for (let y = 0; y < h; y++) d('#dfeeff66', R(1.5 + 1.5 * S(y * 0.21)), y, 1, 1)
  d('#dfeeff66', w - 1, 0, 1, h)
  for (const [x, y] of [
    [24, 60],
    [w - 26, 60],
    [24, h - 70],
    [w - 26, h - 70],
  ]) {
    d('#dfeeff99', x - 8, y, 17, 1)
    d('#dfeeff99', x, y - 8, 1, 17)
  }
})
// Her outline: hair, headphones, face, body, legs. x from the middle of her feet, y upwards below 0.
const her = [
  [-6, -17, -10, -20],
  [-10, -20, -11, -27],
  [-11, -27, -6, -34],
  [-6, -34, 4, -35],
  [4, -35, 10, -29],
  [10, -29, 9, -20],
  [9, -20, 5, -17],
  [5, -17, -6, -17],
  [-7, -28, 8, -27],
  [-10, -26, -14, -25],
  [-14, -25, -14, -20],
  [-14, -20, -10, -20],
  [-5, -17, -7, -7],
  [-7, -7, 6, -7],
  [6, -7, 4, -17],
  [-4, -7, -4, 0],
  [3, -7, 3, 0],
  [-6, -14, -11, -9],
]
const [down, waves] = [
  [[5, -14, 10, -8]],
  [
    [5, -14, 12, -19],
    [12, -19, 12, -26],
  ],
]

/** Once in a while, only where the ground is open. With reduced motion it hangs there for a moment. */
export const tracing = ({ rooms }) => ({
  depth: -0.25,
  act: {
    name: 'tracing',
    large: true,
    passes: true,
    fade: 0.8,
    lasts: 7,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 60 : wings)
      it.foot = w.hero.y
      it.waved = false
      sound(it, w, 'paper', { volume: 0.7 })
    },
    hold() {},
    step(it, w, dt) {
      const place = it.x - alongOf(it, w) * it.layer.rate
      // It slows down where she is, as if it had to be laid over her.
      it.x -= dt * (Math.abs(place) < 60 ? 46 : 96)
      if (place < 40) it.waved = true
      if (place < -wings) it.over = true
    },
    paint(it, b, s) {
      const x = R(it.x - wide / 2)
      const y = R((s.top + s.bottom) / 2 - high / 2)
      b.ctx.drawImage(sheet(), x, y)
      // She stands on the floor of the land, wherever the sheet has come to.
      const foot = R(it.foot - s.dy)
      const lines = it.waved ? [...her, ...waves] : [...her, ...down]
      for (const [u, v, U, V] of lines)
        b.line('#dfeeff', R(it.x) + u, foot + v, R(it.x) + U, foot + V, 1)
    },
  },
  comes: { rooms, after: 9, chance: 0.5, rest: 200 },
})

/** A few loose sheets that tumble past, dark and near. */
export const loose = ({ rooms }) => ({
  depth: -0.4,
  act: {
    name: 'loose',
    passes: true,
    fade: 0.5,
    lasts: 5,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + (w.reduced ? 0 : wings)
      it.t = 0
      sound(it, w, 'rustle', { volume: 0.8 })
    },
    hold() {},
    step(it, w, dt) {
      it.t += dt
      it.x -= 150 * dt
      if (it.x < alongOf(it, w) * it.layer.rate - wings - 160) it.over = true
    },
    paint(it, { d }, s) {
      for (let n = 0; n < 4; n++) {
        const x = R(it.x + n * 61 + 40 * speck(n, 1, 12))
        const u = it.t * (1.5 + speck(n, 2, 12)) + n * 2
        const y = R(s.bottom - 50 - 190 * speck(n, 3, 12) + 26 * S(u))
        // Each is bent like a wing, and turning over it is broad, then a line, then broad again.
        const tall = R(19 * Math.abs(Math.cos(u * 1.3))) + 2
        for (let v = 0; v < tall; v++) {
          const lean = R(v * 0.5 * S(u))
          const edge = v === 0 || v === tall - 1
          d(edge ? '#6f8fb8' : '#101a3a', x + lean, y + v, 26, 1)
          if (edge) continue
          d('#6f8fb8', x + lean, y + v)
          d('#6f8fb8', x + lean + 25, y + v)
          if (v % 4 === 2) d('#35588c', x + lean + 4, y + v, 11 + ((v * 7) % 9), 1)
        }
      }
    },
  },
  comes: { rooms, when: '!country', after: 5, chance: 0.6, rest: 70 },
})
