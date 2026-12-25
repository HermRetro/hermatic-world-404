import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { speck } from '../../kit/paint/raster.js'

// What the storeys of the tower have in common.
const R = Math.round
const [ink, dark, face, light, rim] = ['#2a2440', '#7e6258', '#b8926f', '#e6c28a', '#fff3bb']

/** A moulding that juts out at both ends of a roof, on small brackets. */
export function cornice({ d }, x, y, w) {
  for (const [side, u] of [
    [-1, x],
    [1, x + w],
  ]) {
    for (const [v, long] of [
      [0, 9],
      [4, 6],
      [8, 3],
    ]) {
      const from = side < 0 ? u - long : u
      d(ink, from - (side < 0 ? 1 : 0), y + v, long + 1, 5)
      d(v ? face : light, from, y + v, long, 4)
      d(v ? light : rim, from, y + v, long, 1)
    }
  }
  for (let u = 12; u < w - 8; u += 24) {
    d(dark, x + u, y + 11, 8, 5)
    d(light, x + u, y + 11, 8, 1)
  }
}

/** An oil lamp on a chain. Its flame stands as still as everything else and flickers by T. */
export function lamp({ d, ctx }, x, y, long, t) {
  d(ink, x - 1, y, 2, long)
  for (let v = 2; v < long; v += 4) d('#c99e78', x, y + v, 1, 2)
  const top = y + long
  d(ink, x - 8, top - 1, 16, 7)
  d('#a8664f', x - 7, top, 14, 5)
  d('#ffcc87', x - 7, top, 14, 1)
  d('#fff3bb', x - 4, top + 5, 8, 4)
  const lick = R(Math.sin(t * 7 + x) * 1)
  d('#ffcc87', x - 2 + lick, top + 9, 3, 2)
  emit(ctx, x, top + 8, 130, warm, 0.8)
}

/**
 * Beams and a chain under a storey that has been pulled off the one below. They give way when there is less than
 * `room` pixels under them.
 */
export function torn({ d }, x, y, w, t, room) {
  for (let n = 0; n < 9; n++) {
    const u = R(8 + ((n + speck(n, 4, 91) * 0.7) * (w - 20)) / 9)
    const long = Math.min(room, 4 + R(speck(n, 5, 91) * 15))
    const wide = 5 + R(speck(n, 6, 91) * 5)
    d(ink, x + u - 1, y, wide + 2, long + 1)
    d(dark, x + u, y, wide, long)
    d(face, x + u, y, 2, long - 1)
  }
  // The chain lags a little behind.
  const lean = Math.sin(t * 1.4) * 5
  for (let i = 0; i < Math.min(room, 34); i++) {
    const u = x + 60 + R(lean * (i / 34) ** 2)
    d(ink, u - 1, y + i, 3)
    if (i % 4 < 2) d('#c99e78', u, y + i)
  }
}
