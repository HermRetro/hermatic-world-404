import { groundAt } from '../../../kit/behind/stage.js'
import { hull, poses } from '../../../kit/behind/marks.js'

// Behind the frosted window, on the terrace, and in the country that stands.
const R = Math.round
const ink = '#1d2a44'

const man = poses(48, 70, ({ d, disk, line }, near) => {
  // Farther away he has no face yet.
  const k = [0.4, 0.62, 0.95, 1.2][near]
  const ball = (y, r) => {
    disk('#5a7096', 0, y * k, r * k + 1)
    disk('#cfe0e6', 0, y * k, r * k)
    disk('#f4f8f4', -r * 0.25 * k, (y - r * 0.2) * k, r * 0.6 * k)
  }
  ball(-13, 15)
  ball(-34, 11)
  ball(-49, 8)
  line(ink, -9 * k, -36 * k, -19 * k, -45 * k, 1)
  line(ink, 9 * k, -36 * k, 18 * k, -28 * k, 1)
  if (near < 1) return
  for (const u of [-3, 3]) d(ink, u * k - 0.5, -51 * k, 2, 2)
  d('#ed965b', 0, -48 * k, 5 * k, 2)
  if (near < 2) return
  for (const v of [-38, -32]) d(ink, 0, v * k, 2, 2)
  // He has been listening to something.
  for (let n = 0; n < 30; n++) {
    const a = Math.PI * (1 + n / 29)
    d('#101526', 9 * k * Math.cos(a) - 1, -49 * k + 9 * k * Math.sin(a), 2, 2)
  }
  for (const u of [-10, 7]) d('#101526', u * k, -52 * k, 4 * k, 7 * k)
})
/** Somebody has built him on the slope. He is a little nearer on every visit, until he is near enough. */
export const snowman = (more) => ({
  act: {
    name: 'snowman',
    paint(it, { ctx, d }, s) {
      const near = Math.min(3, Math.max(0, s.w.visits('clockwork') - 1))
      const x = it.x + [34, 18, 6, -8][near]
      const y = groundAt(it, x) + 3 + near * 9
      d('#7f96b0', x - 12, y - 1, 24, 2)
      man(ctx, x, y, near)
      // His tracks lead down the hill. There is only one of them, as wide as he is.
      for (let n = 1; n < 9; n++) d('#8fa5c0', x + n * 7, y - n * (near + 1.2), 5, 1)
    },
  },
  ...more,
})

const [dark, edge] = ['#1e2740', '#5a6c90']
const wide = 96
const places = 5
/**
 * Somebody has jumped, in the country that stands, and is on the way. On every visit a little farther. On the last
 * one there is nobody, only the lamp in the window over there is lit.
 */
export const leaper = (more) => ({
  act: {
    name: 'leaper',
    paint(it, b, s) {
      const { d } = b
      const [x, y] = [R(it.x), R(it.y)]
      for (const [u, h] of [
        [-26, 76],
        [wide, 66],
      ]) {
        // prettier-ignore
        d(dark, x + u, y - h, 34, h + 60)
        d(edge, x + u, y - h, 34, 1)
        d(edge, x + u, y - h, 1, h + 60)
        d(dark, x + u - 3, y - h - 3, 40, 4)
        d(edge, x + u - 3, y - h - 3, 40, 1)
      }
      const at = Math.min(places, s.w.visits('clockwork') - 1)
      const home = at >= places
      d(home ? '#ffcc87' : '#141b30', x + wide + 12, y - 48, 9, 12)
      if (home) return s.shine(x + wide + 16, y - 42, 26, 0xffb978, 0.6)
      const u = 0.12 + (Math.max(0, at) / places) * 0.86
      const [p, q] = [x + 8 + u * (wide - 8), y - 80 - 116 * u * (1 - u) + 6 * u]
      const tone = '#c3cfdf'
      // Arms out, one leg before the other, a scarf that has not come down.
      hull(b, '#26304b', [[p - 4, q - 14], [p + 4, q - 15], [p + 6, q - 4], [p - 3, q - 2]]) // prettier-ignore
      b.line(tone, p + 4, q - 3, p + 13, q + 3, 2)
      b.line(tone, p - 1, q - 2, p - 10, q + 5, 2)
      b.line(tone, p + 3, q - 13, p + 12, q - 19, 2)
      b.line(tone, p - 3, q - 12, p - 12, q - 17, 2)
      b.disk('#101526', p + 2, q - 20, 5)
      d(tone, p + 2, q - 21, 4, 4)
      b.line('#c5553f', p - 1, q - 15, p - 17, q - 24, 2)
      b.line('#c5553f', p - 17, q - 24, p - 23, q - 22, 1)
    },
  },
  ...more,
})
