import { ink } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { at, wide } from './ground.js'

// What carries the parts of the country she can stand on (`solids.js`): the trestles, the great tree, the
// vault. With reduced motion it goes past with them, before a country that stands still.

// Foliage in tufts: a dark body with lit edges on the left and above.
function leaves(b, x, y, w, h, dark, light, seed) {
  for (let n = 0; n < 60; n++) {
    const [a, u] = [6.28 * drift(n * 7.3, seed, 71), Math.sqrt(drift(n * 3.9, seed, 72))]
    b.disk(dark, x + Math.cos(a) * u * w, y + Math.sin(a) * u * h, 17, 12)
  }
  for (let n = 0; n < 70; n++) {
    const [a, u] = [6.28 * drift(n * 5.3, seed, 73), Math.sqrt(drift(n * 2.9, seed, 74))]
    const [p, q] = [x + Math.cos(a) * u * w, y + Math.sin(a) * u * h]
    b.disk(light, p, q, 7, 4)
    b.d(n % 4 ? '#3f7f7a' : '#8fb48c', p - 5, q - 4, 7, 1)
  }
}

export const bearers = {
  h(b) {
    for (let x = 136; x < 512; x += 74) {
      for (const u of [0, 34]) {
        b.d(ink, x + u - 1, at(17.4), 8, at(33.4) - at(17.4))
        b.d('#5c344a', x + u, at(17.4), 6, at(33.4) - at(17.4))
        b.d('#a85c50', x + u, at(17.4), 2, at(33.4) - at(17.4))
      }
      for (let r = 18.2; r < 32; r += 4.6) {
        b.line('#5c344a', x + 3, at(r), x + 36, at(r + 4), 2)
        b.line('#3a2233', x + 36, at(r), x + 3, at(r + 4), 2)
        b.d('#7c4650', x - 3, at(r) - 2, 46, 3)
      }
    }
  },
  w(b) {
    // The great trunk, with its roots.
    for (let v = 0; v < at(33.6) - at(8); v++) {
      const u = v / (at(33.6) - at(8))
      const w = Math.round(38 - 12 * u + 34 * Math.max(0, 1 - v / 60) ** 2 + 6 * drift(v * 0.05, 1, 44))
      const x = 306 + Math.round(10 * Math.sin(v * 0.012))
      const y = at(33.6) - v
      b.d(ink, x - (w >> 1) - 1, y, w + 2, 1)
      b.d('#3a2233', x - (w >> 1), y, w, 1)
      for (let k = 0; k < w; k += 5)
        if (drift(k * 0.8 + v * 0.01, v * 0.03, 45) > 0.45)
          b.d(k < w / 3 ? '#a85c50' : '#5c344a', x - (w >> 1) + k, y, 2, 1)
    }
    // The crown, wider than a carriage is long.
    for (const [n, [x, r, w, h]] of [
      [110, 10.5, 78, 46],
      [210, 7.6, 92, 60],
      [330, 6.4, 112, 58],
      [446, 8, 90, 58],
      [532, 11, 70, 40],
      [300, 11.4, 200, 34],
    ].entries()) {
      leaves(b, x, at(r), w, h, '#16243c', '#1f3a4c', n)
    }
    b.disk(ink, 300, at(26), 13, 17)
    b.disk('#ed965b', 300, at(26), 10, 14)
    b.disk('#ffcc87', 299, at(26) + 3, 6, 8)
    b.d(ink, 299, at(25), 2, 30)
    b.d(ink, 290, at(26), 20, 2)
  },
  t({ d }) {
    for (let x = 0; x < wide; x++) {
      const mouth = Math.min(x, wide - 1 - x)
      const top = at(12.5)
      d(mouth < 4 ? '#5c344a' : '#0a0d1e', x, top, 1, at(38) - top)
      for (let y = top; y < at(36); y += 2)
        if (drift(x * 0.045, y * 0.09, 51) > 0.64) d('#151a35', x, y, 1, 2)
    }
    // Ribs of brick, and in every bay a small lamp that is out.
    for (let x = 24; x < wide; x += 74) {
      d('#1d2142', x, at(13), 9, at(35.4) - at(13))
      d('#2a2c55', x, at(13), 2, at(35.4) - at(13))
      for (let y = at(13); y < at(35); y += 9) d('#0a0d1e', x, y, 9, 1)
      d('#2a2c55', x + 38, at(27), 6, 8)
    }
  },
}
