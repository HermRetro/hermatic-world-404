import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../../art/brush.js'
import { shining } from '../../../../lighting/lights.js'
import { speck } from '../../paint/raster.js'

// A cloud large enough to change the world in: from below a bank with a soft edge, inside nothing but
// pale shapes that drift past.
const day = {
  body: '#f0dccb',
  light: '#fff3e2',
  soft: '#f8e7d6',
  shade: '#dcc0bd',
  edge: ['#8f7492', '#c79ca3', '#e4c5bb'],
}
const night = {
  body: '#666a94',
  light: '#8286ad',
  soft: '#7478a2',
  shade: '#565a84',
  edge: ['#2f3460', '#474c78', '#575b86'],
}

// Evening is as pale as day up here: the sun is still to be seen from a cloud.
export const tonesAt = (hour) => (hour > 20.5 || hour < 5.5 ? night : day)

// What the pale shapes look like, if one looks long enough.
const shapes = [
  [
    [40, 20, 34, 12],
    [62, 14, 22, 12],
    [90, 22, 30, 9],
  ],
  // A sheep
  [
    [44, 22, 24, 13],
    [62, 18, 18, 11],
    [82, 14, 9, 7],
    [36, 38, 3, 6],
    [62, 38, 3, 6],
  ],
  // A whale
  [
    [60, 24, 42, 13],
    [106, 16, 12, 5],
    [114, 9, 5, 8],
    [40, 34, 26, 5],
  ],
  [
    [36, 26, 28, 8],
    [70, 22, 38, 11],
  ],
  // A house with a chimney
  [
    [60, 30, 26, 11],
    [60, 18, 17, 8],
    [72, 8, 4, 8],
    [30, 38, 24, 5],
  ],
]
const drawn = new Map()

function shape(n, tones) {
  const key = n + tones.body
  let image = drawn.get(key)
  if (image) return image
  drawn.set(key, (image = canvas(130, 50)))
  const b = brush(image.getContext('2d'))
  for (const [x, y, w, h] of shapes[n]) b.disk(tones.shade, x + 1, y + 3, w, h)
  for (const [x, y, w, h] of shapes[n]) b.disk(tones.soft, x, y, w, h)
  for (const [x, y, w, h] of shapes[n]) b.disk(tones.light, x - w * 0.15, y - h * 0.4, w * 0.6, h * 0.45)
  return image
}

const wrap = (value, long) => ((value % long) + long) % long
const every = 38

// One row of round heaps along the lower edge, always the same ones at the same place of the world.
function heaps(b, left, wide, y, tone, salt, drop) {
  const first = Math.floor((left - 50) / every)
  for (let i = first; i * every < left + wide + 50; i++) {
    const r = 17 + 15 * speck(i, 1, salt)
    b.disk(tone, i * every + 14 * speck(i, 2, salt), y - r * 0.55 + drop, r, r * 0.72)
  }
}

/** Lamps do not shine through what hides them: puts out all light down to `y` pixels in the picture. */
export function smother(ctx, y = Infinity) {
  const lights = shining(ctx)
  for (let i = lights.length - 1; i >= 0; i--) if (lights[i].y < y) lights.splice(i, 1)
}

/**
 * Covers the picture from above, `veil` from 0 to 1. `roll` is how far whoever is in it has risen, for
 * the shapes inside.
 */
export function cloud(b, veil, roll, hour) {
  if (veil <= 0) return
  const { ctx } = b
  const { e, f } = ctx.getTransform()
  const { width: W, height: H } = ctx.canvas
  const [left, top] = [-e, -f]
  const tones = tonesAt(hour)
  const low = Math.round(top - 60 + (H + 130) * veil)
  if (veil < 1)
    for (const [n, tone] of tones.edge.entries())
      heaps(b, left, W, low + 26 - n * 11, tone, 40 + n, 4 - n)
  b.d(tones.body, left, top, W, Math.max(0, Math.min(H, low - top)))
  smother(ctx, low - top)
  ctx.save()
  ctx.beginPath()
  ctx.rect(left, top, W, Math.max(0, low - top - 8))
  ctx.clip()
  const [across, along] = [W + 150, H + 90]
  for (let i = 0; i < 9; i++) {
    const depth = 0.5 + 0.7 * speck(i, 5, 44)
    const x = wrap(speck(i, 3, 44) * across + i * 61 - roll * 0.06, across) - 140
    const y = wrap(speck(i, 4, 44) * along + i * 47 + roll * depth, along) - 60
    ctx.drawImage(shape(i % shapes.length, tones), Math.round(left + x), Math.round(top + y))
  }
  ctx.restore()
}

/** What of it lies before her: a few wisps around her feet, as long as she is in it. */
export function wisps(b, x, y, veil, roll, hour) {
  if (veil < 0.6) return
  const tones = tonesAt(hour)
  for (let i = 0; i < 4; i++) {
    const u = wrap(i * 53 + roll * 0.3, 212) - 106
    b.disk(tones.soft, x + u, y + 7 + 4 * speck(i, 6, 45), 20 + 9 * speck(i, 7, 45), 5)
    b.disk(tones.light, x + u - 4, y + 5 + 4 * speck(i, 6, 45), 13, 2)
  }
}
