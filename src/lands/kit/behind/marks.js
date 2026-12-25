import { canvas } from '@hermretro/hermatic-engine/core/pixels'
import { brush } from '../../../art/brush.js'
import { speck } from '../paint/raster.js'

const R = Math.round
const S = Math.sin

/** A closed outline filled row by row, on whole pixels. */
export function hull({ d }, color, points) {
  let top = Infinity
  let bottom = -Infinity
  for (const [, y] of points) {
    top = Math.min(top, y)
    bottom = Math.max(bottom, y)
  }
  const cuts = []
  for (let y = Math.ceil(top); y < bottom; y++) {
    cuts.length = 0
    let [x0, y0] = points.at(-1)
    for (const [x1, y1] of points) {
      if (y0 <= y !== y1 <= y) cuts.push(R(x0 + ((y - y0) * (x1 - x0)) / (y1 - y0)))
      x0 = x1
      y0 = y1
    }
    cuts.sort((a, b) => a - b)
    for (let i = 1; i < cuts.length; i += 2) d(color, cuts[i - 1], y, Math.max(1, cuts[i] - cuts[i - 1]))
  }
}

/** A tapering stroke through points `[x, y, half width]`: a root, a neck, an arm. */
export function limb({ d, disk }, color, points, grow = 0, dx = 0) {
  for (let i = 1; i < points.length; i++) {
    const [x0, y0, r0] = points[i - 1]
    const [x1, y1, r1] = points[i]
    const steps = Math.max(
      1,
      Math.ceil(Math.hypot(x1 - x0, y1 - y0) / Math.max(1, Math.min(r0, r1) * 0.22)),
    )
    for (let n = 0; n <= steps; n++) {
      const u = n / steps
      const r = r0 + (r1 - r0) * u + grow
      const x = x0 + (x1 - x0) * u + dx
      const y = y0 + (y1 - y0) * u
      if (r < 1.2) d(color, x, y, Math.max(1, r * 2), Math.max(1, r * 2))
      else disk(color, x, y, r)
    }
  }
}

/** A line of hills that meets itself after `period` pixels. Waves are `[how many, how high]`. */
export function rolling(period, waves, salt = 0) {
  const parts = waves.map(([n, high], i) => [(n * 2 * Math.PI) / period, high, 6.3 * speck(i, salt, 81)])
  return (u) => {
    let y = 0
    for (const [turn, high, phase] of parts) y += high * S(u * turn + phase)
    return y
  }
}

/**
 * Copies a tall drawing row by row, each row moved sideways by `lean(v)`. Rows
 * that move alike are copied together, so a swaying trunk costs next to nothing.
 */
export function bent(ctx, image, x, y, lean) {
  const { width, height } = image
  let from = 0
  let shift = R(lean(0))
  for (let v = 1; v <= height; v++) {
    const next = v < height ? R(lean(v)) : NaN
    if (next === shift) continue
    ctx.drawImage(image, 0, from, width, v - from, R(x) + shift, R(y) + from, width, v - from)
    from = v
    shift = next
  }
}

/** The same for something long that lies flat: each column moves up or down. */
export function rippled(ctx, image, x, y, rise) {
  const { width, height } = image
  let from = 0
  let shift = R(rise(0))
  for (let u = 1; u <= width; u++) {
    const next = u < width ? R(rise(u)) : NaN
    if (next === shift) continue
    ctx.drawImage(image, from, 0, u - from, height, R(x) + from, R(y) + shift, u - from, height)
    from = u
    shift = next
  }
}

/**
 * Drawings of the same thing in several poses, made when they are first shown.
 * `paint(b, n)` works around the middle of the foot at (0, 0); the result is
 * drawn with `show(ctx, x, y, n, mirrored)`.
 */
export function poses(w, h, paint, foot = h - 1) {
  const images = new Map()
  return (ctx, x, y, n = 0, mirrored = false) => {
    let image = images.get(n)
    if (!image) {
      image = canvas(w, h)
      const own = image.getContext('2d')
      own.translate(w >> 1, foot)
      paint(brush(own, 71), n)
      images.set(n, image)
    }
    if (!mirrored) return ctx.drawImage(image, R(x) - (w >> 1), R(y) - foot)
    ctx.save()
    ctx.translate(R(x), R(y) - foot)
    ctx.scale(-1, 1)
    ctx.drawImage(image, -(w >> 1), 0)
    ctx.restore()
  }
}

/** Rows of signs as pixels. `inks` names the colour of each sign, a dot stays empty. */
export function stamp({ d }, rows, inks, x, y) {
  for (const [j, row] of rows.entries())
    for (let i = 0; i < row.length; i++) {
      if (row[i] === '.') continue
      let end = i
      while (row[end + 1] === row[i]) end++
      d(inks[row[i]], x + i, y + j, end - i + 1)
      i = end
    }
}

/** A drawing that is made when somebody first sees it. `paint(b, w, h)` works in its own pixels. */
export function once(w, h, paint) {
  let image = null
  return () => {
    if (!image) {
      image = canvas(w, h)
      paint(brush(image.getContext('2d'), 37), w, h)
    }
    return image
  }
}

/** @type {[number, string][]} */
const glow = [
  [1, '12'],
  [0.68, '1c'],
  [0.38, '30'],
]
const rings = new Map()
/** The stepped glow every lamp here has, laid under whatever is nearer. */
export function halo(ctx, x, y, r, color) {
  const key = color + r
  let image = rings.get(key)
  if (!image) {
    image = canvas(2 * r + 1, 2 * r + 1)
    const { disk } = brush(image.getContext('2d'))
    for (const [part, alpha] of glow) disk(color + alpha, r, r, R(r * part))
    rings.set(key, image)
  }
  ctx.drawImage(image, R(x) - r, R(y) - r)
}

/** Something green or dry hanging down, dim enough for far away. */
export function trailing({ d }, x, y, long, stem, leaf) {
  for (let j = 0; j < long; j++) {
    const u = x + R(S(j * 0.3 + x))
    d(stem, u, y + j, j < long * 0.4 ? 2 : 1)
    if (j % 5 === 2) d(leaf, u + (j % 2 ? 1 : -2), y + j, 2, 2)
  }
}

export const smooth = (u) => (u <= 0 ? 0 : u >= 1 ? 1 : u * u * (3 - 2 * u))
/** Moves a number towards a goal, never faster than `step`. */
export const toward = (n, goal, step) => n + Math.max(-step, Math.min(step, goal - n))
