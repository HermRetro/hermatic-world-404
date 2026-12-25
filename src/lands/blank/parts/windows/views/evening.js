// The same evening in every window at once: the lake, the cabin and the first fire of the game.
import { bands, dots, ridge, wide } from './strokes.js'

const R = Math.round

export const evening = {
  still(b) {
    bands(b, [
      ['#41335f', 0],
      ['#8a4f63', 9],
      ['#d9805a', 18],
      ['#ffbe74', 25],
    ])
    b.disk('#fff3bb', 27, 29, 7)
    ridge(b, '#5a3a5e', (u) => 27 - 4 * Math.sin(u * 0.05 + 2), { to: 31, from: 38 })
    for (let u = 0; u < 82; u += 6) {
      const h = 8 + ((u * 7) % 9)
      if (u > 14 && u < 44) continue
      for (let n = 0; n < h; n++) b.d('#33244a', u - (n >> 2), 32 - h + n, 1 + 2 * (n >> 2), 1)
    }
    b.d('#8a4f63', 0, 32, wide, 10)
    for (let v = 32; v < 42; v += 2) b.d('#ffbe74', 27 - 7 + ((v * 3) % 4), v, 12, 1)
    b.d('#241a33', 0, 42, wide, 6)
    b.d('#c57351', 0, 42, wide, 1)
    // The cabin on the shore, its window lit.
    b.d('#241a33', 57, 33, 15, 9)
    for (let n = 0; n < 6; n++) b.d('#33203a', 55 + n, 33 - n, 19 - 2 * n, 1)
    b.d('#ffcc87', 61, 36, 3, 3)
    b.d('#6d3945', 67, 35, 3, 7)
  },
  live(p, t) {
    dots(
      p,
      '#fff3bb',
      [
        [24 + (R(t * 1.4) % 8), 35],
        [22 + (R(t) % 9), 39],
      ],
      4,
    )
    p.d('#6d3945', 46, 41, 6, 1)
    p.d('#ed965b', 47, 38 - (R(t * 2) % 2), 4, 3)
    p.d('#fff3bb', 48, 39, 2, 2)
  },
}
