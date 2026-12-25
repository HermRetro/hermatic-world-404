import { ink } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'
import { size } from '../../kit/tiles.js'
import { lone } from './pair.js'

// The garden over the falls: its ground is its ceiling, so everything in it grows towards the stars, and a round
// window looks up into the lake above, from below.
const clay = ['#5c344a', '#a85c50', '#ed965b', '#ffcc87']
const leaf = ['#5a2a4b', '#93405a', '#e0706a', '#ffb29a']

function pot(p, x, wide, tall) {
  p(ink, x - 1, 0, wide + 2, tall + 1)
  for (let j = 0; j < tall; j++) {
    const less = Math.round((1 - j / tall) * 2)
    p(clay[1], x + less, j, wide - 2 * less, 1)
    p(clay[2], x + less, j, 2, 1)
  }
  p(clay[1], x - 1, tall - 3, wide + 2, 4)
  p(clay[3], x - 1, tall, wide + 2, 1)
  // A label on each. Somebody has given them names.
  p('#fff3bb', x + Math.round(wide / 2) - 2, 3, 5, 3)
}

const fern = {
  wide: 40,
  tall: 32,
  paint(p) {
    pot(p, 14, 12, 10)
    for (const [reach, up] of [
      [-18, 9],
      [-12, 17],
      [-4, 20],
      [6, 19],
      [13, 15],
      [18, 7],
    ])
      for (let n = 0; n < 24; n++) {
        const u = n / 23
        const [x, y] = [20 + reach * u, 11 + up * Math.sin(u * 2.3)]
        p(leaf[u > 0.8 ? 3 : 1], Math.round(x), Math.round(y), 1, 1)
        if (n % 3 === 0 && n > 3) p(leaf[2], Math.round(x) - 1, Math.round(y) - 2, 3, 2)
      }
  },
}
const barrel = {
  wide: 22,
  tall: 30,
  paint(p) {
    pot(p, 4, 14, 9)
    for (let j = 0; j < 16; j++) {
      const half = Math.round(8 * Math.sqrt(1 - ((j - 7.5) / 8.6) ** 2))
      p(leaf[1], 11 - half, 10 + j, 2 * half, 1)
      p(leaf[2], 11 - half, 10 + j, 2, 1)
      if (j % 3 === 1) for (let u = -half; u < half; u += 4) p(leaf[3], 11 + u, 10 + j)
    }
    p('#fff3bb', 9, 26, 4, 2)
    p('#a0e3c8', 10, 28, 2, 1)
  },
}
const tall = {
  wide: 26,
  tall: 44,
  paint(p) {
    pot(p, 5, 16, 12)
    for (let j = 0; j < 28; j++) p(leaf[0], 12 + Math.round(1.6 * Math.sin(j * 0.3)), 13 + j, 2, 1)
    for (let n = 0; n < 6; n++) {
      const way = n % 2 ? 1 : -1
      for (let u = 0; u < 9 - n; u++) {
        p(leaf[u > 5 - n ? 3 : 2], 13 + way * (u + 1), 16 + n * 4 + Math.round(u * 0.5), 1, 3)
        p(leaf[1], 13 + way * (u + 1), 15 + n * 4 + Math.round(u * 0.5), 1, 1)
      }
    }
    p('#ffcc87', 11, 40, 5, 3)
  },
}
const teeth = {
  wide: 30,
  tall: 36,
  paint(p) {
    pot(p, 9, 12, 10)
    for (let j = 0; j < 12; j++) p('#2a8f8d', 14 + Math.round(2 * Math.sin(j * 0.4)), 11 + j, 2, 1)
    // It would rather not be encouraged.
    for (let j = 0; j < 6; j++) {
      p(leaf[2], 4 + j, 27 - j, 22 - 2 * j, 1)
      p(leaf[1], 4 + j, 29 + j, 22 - 2 * j, 1)
    }
    for (let x = 6; x < 24; x += 4) p('#fff3bb', x, 28, 2, 1)
    p(leaf[3], 7, 26, 5, 1)
  },
}

const rim = ['#24152f', '#a85c50', '#ffcc87']
const [half, high] = [40, 19]
const view = {
  layer: -7,
  paint(it, b, w, t) {
    const [x, y] = [Math.round(it.x), Math.round(it.y - it.h / 2)]
    const across = (v, more) => Math.round((half + more) * Math.sqrt(1 - (v / (high + more + 0.5)) ** 2))
    for (const [n, more] of [4, 3, 0].entries())
      for (let v = -high - more; v <= high + more; v++)
        b.d(rim[n % 2], x - across(v, more), y + v, 2 * across(v, more), 1)
    for (let v = 1 - high; v < high; v++) {
      const wide = across(v, -1)
      // Light from the surface, far above, and the green dark in front of it.
      b.d(
        v < -10 ? '#5fb59a' : v < -2 ? '#3a8f82' : v < 8 ? '#276a69' : '#1b4d55',
        x - wide,
        y + v,
        2 * wide,
        1,
      )
      if (v < 9)
        for (const s of [-24, -3, 15]) {
          const u = s + Math.round(v * 0.4)
          if (Math.abs(u) + 6 < wide) b.d(v < -4 ? '#8cc7b0' : '#3a8f82', x + u, y + v, 5, 1)
        }
    }
    // Small things sink past it, slowly.
    for (let n = 0; n < 7; n++) {
      const v = ((speck(n, 4) * 60 + t * 0.05 * (1 + speck(n, 5))) % 34) - 17
      const u = (speck(n, 6) - 0.5) * 52
      if (Math.abs(u) < across(v, -4)) b.d('#dfe8c4', x + u, y + v, 1, 1)
    }
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      b.d(rim[2], x + Math.cos(a) * (half + 2) - 1, y + Math.sin(a) * (high + 2), 2, 1)
    }
  },
}

/** Pots under the ceiling of the garden, and its window. The planter at column 109 is ground. */
export const garden = (land) => [
  {
    id: 'garden-window',
    kind: view,
    x: land.at[0] + 113 * size,
    y: land.at[1] + 4 * size,
    w: 2 * half + 8,
    h: 46,
  },
  ...[
    [106.8, tall],
    [110.8, fern],
    [112.7, teeth],
    [114.9, barrel],
    [116.1, barrel],
  ].map(([col, shape], n) =>
    lone({ id: 'pot-' + n, land, col, row: 1, turned: true, .../** @type {object} */ (shape) }),
  ),
]
