import { speck } from '../../kit/paint/raster.js'

// Water as it runs over the old road once the pieces are home: along the ground, and in the open air.
export const water = {
  skin: '#eafff6',
  light: '#a5f3ee',
  face: '#5fb7c6',
  dark: '#2f7f97',
  deep: '#1f4f73',
}
const R = Math.round

/** A narrow stream from `from` to `to`, its skin at `level(x)`, `deep` pixels of it to be seen. */
export function rill({ d }, from, to, level, deep, t) {
  for (let x = from; x < to; x += 2) {
    const y = level(x)
    d(water.deep, x, y, 2, deep)
    d(water.dark, x, y, 2, deep - 2)
    d(water.face, x, y, 2, 2)
  }
  const run = R(t * 64)
  for (let n = 0, x = from; x < to; n++, x += 17) {
    const u = from + ((x - from + run + R(speck(n, 3) * 9)) % (to - from))
    const long = 4 + R(speck(n, 4) * 7)
    if (u + long < to) d(n % 3 ? water.light : water.skin, u, level(u) + (n % 2), long, 1)
  }
}

/** A fall as wide as from `left` to `right`, between the heights `top` and `foot`. */
export function fall({ d, ctx }, left, right, top, foot, t) {
  const wide = right - left
  const long = foot - top
  const alpha = ctx.globalAlpha
  ctx.globalAlpha = alpha * 0.8
  // Its edges fray, and the frayed places fall with it.
  const step = 14
  const slip = R(t * 170)
  for (
    let v = -(((-slip % step) + step) % step), n = -Math.floor(slip / step);
    v < long;
    v += step, n++
  ) {
    const from = Math.max(0, v)
    const [a, z] = [R(speck(n & 63, 6) * 3), R(speck(n & 63, 7) * 3)]
    d(water.dark, left + a, top + from, wide - a - z, Math.min(long, v + step) - from)
  }
  ctx.globalAlpha = alpha
  for (let u = 0, n = 0; u < wide; n++) {
    const size = 2 + R(speck(n, 11) * 3)
    const own = speck(n, 5)
    const gap = 46 + R(own * 40)
    const run = R(t * (150 + own * 110) + own * 300 + n * 53) % gap
    if (own > 0.4 && u > 2 && u + size < wide - 1) d(water.face, left + u, top, size, long)
    for (let v = run - gap; v < long; v += gap) {
      const from = Math.max(0, v)
      const to = Math.min(long, v + 16 + own * 22)
      if (to > from)
        d(own > 0.6 ? water.skin : water.light, left + u, top + from, 1 + (size >> 2), to - from)
    }
    u += size
  }
}

/** Foam where a fall comes down. */
export function foam({ d }, x, y, wide, t) {
  const beat = Math.floor(t * 6)
  for (let n = 0; n < wide / 4; n++) {
    const u = R(x + (speck(n, beat) - 0.5) * wide)
    d(n % 3 ? water.light : water.skin, u - 2, y - R(speck(n, beat, 4) * 6), 4 + (n % 3), 2)
  }
}
