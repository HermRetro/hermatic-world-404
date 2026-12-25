import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush, ink } from '../../../art/brush.js'

// Balloons of orange silk. Round the neck of each lies one dark ring for every weight it can lift.
const R = Math.round
const [shade, silk, bright, glow] = ['#8f4346', '#e17c50', '#f39b57', '#ffcc87']

const images = new Map()
/** The bag alone, `r` wide and `tall` high from its middle; its neck is at the foot of the picture. */
function bag(r, tall) {
  const key = r + ',' + tall
  let image = images.get(key)
  if (image) return image
  const [w, h] = [2 * r + 5, 2 * tall + 6]
  image = canvas(w, h)
  const b = brush(image.getContext('2d'), 5)
  const x = r + 2
  for (let v = 0; v < h - 2; v++) {
    const part = (v + 0.5) / (h - 2)
    // Round above, and drawn together towards the neck.
    const wide = R(
      r *
        (part < 0.42
          ? Math.sqrt(1 - ((0.42 - part) / 0.42) ** 2)
          : 1 - ((part - 0.42) / 0.58) ** 1.9 * 0.86),
    )
    b.d(ink, x - wide - 1, v + 1, 2 * wide + 3, 1)
    b.d(silk, x - wide, v + 1, 2 * wide + 1, 1)
    // Seams run from pole to pole, light comes from the upper left.
    b.d(bright, x - R(wide * 0.8), v + 1, R(wide * 0.9), 1)
    b.d(shade, x + R(wide * 0.62), v + 1, Math.max(1, R(wide * 0.38)), 1)
    if (r > 12) {
      b.d(shade, x - R(wide * 0.4), v + 1, 1, 1)
      b.d(shade, x + R(wide * 0.3), v + 1, 1, 1)
    }
    if (part > 0.14 && part < 0.42) b.d(glow, x - R(wide * 0.62), v + 1, Math.max(1, R(r / 6)), 1)
  }
  b.d(ink, x - 2, 1, 5, 1)
  images.set(key, image)
  return image
}

/** A balloon whose neck is at `x`, `y`; `rings` lie below it, from the bag down. */
export function balloon(b, x, y, r, tall, rings) {
  const image = bag(r, tall)
  const top = y - rings * 4 - image.height + 1
  b.ctx.drawImage(image, x - r - 2, top)
  const wide = r > 12 ? 4 : 2
  b.d(ink, x - wide, y - rings * 4 - 1, 2 * wide + 1, rings * 4 + 2)
  for (let n = 0; n < rings; n++) {
    b.d(glow, x - wide + 1, y - rings * 4 + n * 4, 2 * wide - 1, 1)
    b.d(ink, x - wide - 1, y - rings * 4 + n * 4 + 1, 2 * wide + 3, 3)
    b.d('#4a2f56', x - wide, y - rings * 4 + n * 4 + 2, 2 * wide + 1, 1)
  }
}

/** Rags of silk where one has burst. */
export const tatters = (w, x, y) =>
  w.puff({
    x,
    y,
    vx: 0,
    vy: -20,
    spread: 120,
    wide: 10,
    count: 14,
    life: 0.8,
    colors: [silk, bright, glow],
  })

/** A grey cloth over something `wide` to each side and `tall` high, `part` of the way down. */
export function tarpaulin(b, x, top, wide, tall, part) {
  const long = R(tall * part)
  for (let v = 0; v < long; v++) {
    const own = R(wide * Math.min(1, 0.45 + v / 14) + (v > tall - 6 ? 2 : 0))
    b.d(ink, x - own - 1, top + v, 2 * own + 3, 1)
    b.d('#767e9c', x - own, top + v, 2 * own + 1, 1)
    b.d('#8d93ab', x - own, top + v, R(own * 1.1), 1)
    b.d('#cfc6b4', x - own, top + v, 2, 1)
    if (v > 5) for (const u of [-0.45, 0.2, 0.6]) b.d('#5a6284', x + R(own * u), top + v, 1, 1)
  }
  if (long > 3) b.d(ink, x - wide - 2, top + long, 2 * wide + 5, 1)
}
