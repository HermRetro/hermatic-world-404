import { cream, peach } from '../../../art/brush.js'
import { speck } from '../../kit/paint/raster.js'

// The evening itself: the sky, a low red sun, clouds lit from below, and the hills behind the last house.
const R = Math.round
const S = Math.sin

export const wide = 384
export const sun = { x: 150, y: 41, r: 15 }

const tones = [
  '#262650',
  '#373262',
  '#4f3d6f',
  '#6f4a74',
  '#955a74',
  '#bb686e',
  '#d97e66',
  '#f09a64',
  '#ffbd7a',
  '#ffd596',
]
const deep = 13

function dusk({ d, disk }) {
  for (const [i, tone] of tones.entries()) d(tone, 0, i * deep - 4, wide, 150)
  // One tone is brushed into the next.
  for (let i = 1; i < tones.length; i++)
    for (let x = 0; x < wide; x++) {
      const y = i * deep - 4
      const long = R(speck(x >> 2, i, 21) * 5 + speck(x, i, 22) * 3)
      if ((x + i) % 2 === 0) d(tones[i - 1], x, y, 1, long)
      if (speck(x, i, 23) > 0.6) d(tones[i], x, y - 2, 1, 2)
    }
  // Round the sun the evening is further along.
  for (const [r, tone, gap] of /** @type {[number, string, number][]} */ ([
    [38, '#955a74', 3],
    [33, '#bb686e', 2],
    [28, '#d97e66', 1],
    [21, '#f09a64', 1],
  ]))
    for (let v = -r; v <= r; v++) {
      const half = R(Math.sqrt(r * r - v * v) * 1.25 + S(v * 0.9) * 2)
      if (gap === 1 || (v + 90) % gap === 0) d(tone, sun.x - half, sun.y + v, 2 * half + 1)
    }
  disk('#ffd596', sun.x, sun.y, sun.r + 1)
  disk('#f4613f', sun.x, sun.y, sun.r)
  disk('#ff8450', sun.x - 1, sun.y - 2, sun.r - 4)
  for (const [x, y, large] of [
    [208, 9, 1],
    [271, 6, 0],
    [297, 15, 1],
    [313, 5, 0],
    [378, 11, 1],
    [371, 31, 0],
    [203, 27, 0],
    [170, 6, 0],
    [126, 4, 0],
    [84, 5, 0],
    [277, 58, 0],
    [349, 4, 0],
  ]) {
    if (large) d('#a98aa0', x - 1, y, 3, 1)
    if (large) d('#a98aa0', x, y - 1, 1, 3)
    d(cream, x, y)
  }
}

function cloud({ d }, x, y, long, tall, [tone, dark, light]) {
  for (let u = 0; u < long; u++) {
    const bow = S((u / long) * Math.PI)
    const top = R(bow * (tall - 1) + 1.7 * S(u * 0.23 + x) * bow + S(u * 0.71) * bow)
    if (top < 1) continue
    d(tone, x + u, y - top, 1, top + 1)
    d(dark, x + u, y - top, 1, 1)
    // The sun is lower than they are.
    if (speck(u >> 2, x, 24) > 0.15) d(light, x + u, y, 1, 1)
    if (speck(u >> 2, x, 25) > 0.55) d(light, x + u, y - 1, 1, 1)
  }
}

function hills({ d }) {
  const far = (x) => 104 - R(9 * Math.exp(-(((x - 318) / 40) ** 2)) + 6 * S(x * 0.017 + 1) + S(x * 0.13))
  const near = (x) => 114 - R(5 * S(x * 0.03 + 2) + S(x * 0.21))
  for (let x = 100; x < wide; x++) {
    d('#c9736c', x, far(x), 1, 50)
    d('#ffbd7a', x, far(x), 1, 1)
    d('#8f5670', x, near(x), 1, 50)
    if (x % 3) d('#bb686e', x, near(x), 1, 1)
  }
  // Pines on the last of them.
  for (const [x, tall] of [
    [112, 11],
    [119, 15],
    [126, 10],
    [207, 13],
    [214, 9],
    [303, 10],
    [309, 16],
    [316, 12],
    [368, 14],
    [375, 18],
    [382, 13],
  ])
    for (let v = 0; v < tall; v++) {
      const half = R((v / tall) * tall * 0.26 + (v % 4) * 0.4)
      d('#6b4262', x - half, near(x) + 3 - tall + v, 2 * half + 1, 1)
    }
}

/** A lamp in a far house. Each is one of the windows that Una counts. */
const lamps = [
  [109, 111],
  [117, 116],
  [124, 110],
  [128, 118],
  [111, 121],
  [121, 123],
  [114, 105],
  [105, 117],
  [222, 112],
  [227, 119],
  [216, 119],
  [230, 107],
  [300, 109],
  [311, 104],
  [318, 98],
  [331, 91],
  [343, 98],
  [334, 97],
  [363, 99],
  [371, 94],
  [379, 101],
  [377, 109],
  [338, 106],
  [319, 107],
  [362, 91],
  [365, 108],
  [301, 118],
  [347, 105],
  [371, 103],
  [311, 113],
  [357, 101],
]

export function sky(p, lit) {
  dusk(p)
  cloud(p, 196, 45, 62, 8, ['#a4617a', '#7d4f78', '#ffb27a'])
  cloud(p, 288 - 34, 64, 176, 9, ['#8a5a94', '#6b4a88', '#e08a86'])
  cloud(p, 70, 26, 60, 5, ['#7d5278', '#5f4574', '#d9827a'])
  hills(p)
  for (const [x, y] of lamps) {
    p.d('#6b4262', x - 2, y - 2, 6, 7)
    p.d('#54365a', x - 2, y - 3, 6, 1)
    p.d(peach, x, y, 2, 2)
    lit.push([x, y])
  }
}
