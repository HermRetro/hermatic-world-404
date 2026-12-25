import { speck } from '../../kit/paint/raster.js'
import { ink, R } from '../look/tones.js'

// What small things do when they are touched. Everything takes the age of the touch, so that a cloud of dust hangs in
// the air while she stands, and goes back to where it came from.

/** Bits that fly up and come down again and lie there. `up` and `wide` in pixels, `floor` how far below they stop. */
export function burst(
  { d },
  x,
  y,
  age,
  { n = 7, up = 18, wide = 26, floor = 0, tones, large = 2, salt = 1 },
) {
  if (age < 0) return
  for (let i = 0; i < n; i++) {
    const side = (speck(i, salt, 3) - 0.5) * 2
    const high = up * (0.6 + 0.6 * speck(i, salt, 4))
    // So long it is on its way up.
    const top = 0.35
    const a = Math.min(age, 6)
    const v = R(-high + high * ((a - top) / top) ** 2)
    const lands = top * (1 + Math.sqrt(1 + floor / high))
    const u = R(((side * wide) / 2) * Math.min(1, a / lands) ** 0.7)
    d(tones[i % tones.length], x + u, y + Math.min(floor, v), i % 3 ? large : 1, i % 3 ? large : 1)
  }
}

/** Light things: they go up at once and take their time to come down, to and fro. */
export function drifts(
  { d },
  x,
  y,
  age,
  { n = 6, up = 26, wide = 34, falls = 9, tones, long = 3, salt = 2 },
) {
  if (age < 0) return
  for (let i = 0; i < n; i++) {
    const rises = Math.min(1, age / 0.4)
    const high = up * (0.5 + 0.6 * speck(i, salt, 5)) * (1 - (1 - rises) ** 2)
    const v = Math.min(0, -high + Math.max(0, age - 0.4) * falls * (0.7 + 0.6 * speck(i, salt, 6)))
    const sway = v < 0 ? 4 * Math.sin(age * 1.7 + i * 2) : 0
    const u = R((speck(i, salt, 7) - 0.5) * wide * rises + sway)
    d(tones[i % tones.length], x + u, y + R(v), long, 1)
    if (long > 2) d(tones[(i + 1) % tones.length], x + u + 1, y + R(v) - 1, 1, 1)
  }
}

/** A thread of smoke or steam, from a point upwards. */
export function wisp({ d }, x, y, age, { tone = '#d5c3a4', high = 26, lasts = 5 } = {}) {
  if (age < 0 || age > lasts) return
  const long = Math.min(high, age * 40)
  const from = Math.max(0, (age - lasts * 0.5) * high * 0.4)
  for (let v = from; v < long; v += 2) d(tone, x + R(2.4 * Math.sin(v * 0.3 + age * 2)), y - R(v), 1, 2)
}

/** Three short strokes on either side of something that sounds. */
export function rings({ d }, x, y, age, { r = 8, tone = '#fff3bb', lasts = 1.4 } = {}) {
  if (age < 0 || age > lasts) return
  const far = r + R(5 * Math.min(1, age * 2))
  for (const side of [-1, 1]) {
    d(tone, x + side * far, y - 2, 1, 5)
    d(tone, x + side * (far - 1), y - 4, 1, 2)
    d(tone, x + side * (far - 1), y + 3, 1, 2)
  }
}

/** Something round with an outline. */
export function ball({ disk }, x, y, r, tone) {
  disk(ink, x, y, r + 1)
  disk(tone, x, y, r)
}
