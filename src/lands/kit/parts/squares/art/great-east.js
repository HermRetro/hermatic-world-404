import { ink, violet, peach, cream } from '../../../../../art/brush.js'
import { speck } from '../../../paint/raster.js'
import { evening } from './great-west.js'
import { print, dots } from './print.js'

// Great pieces of the eastern half of the old road, of the grotto below it and of the sky.
const R = Math.round
const side = 80
const S = Math.sin

export function grotto(b) {
  const { d, disk } = b
  d('#1b1d3b', 0, 0, side, side)
  for (let x = 0; x < side; x++) {
    const a = R(20 + 6 * S(x * 0.07 + 1) + 2 * S(x * 0.21))
    d('#213855', x, a, 1, side - a)
    const c = R(46 + 5 * S(x * 0.06 + 3) + 2 * S(x * 0.17))
    d('#2a5069', x, c, 1, side - c)
  }
  // Teeth of the roof.
  for (const [x, w, h] of [
    [6, 5, 12],
    [15, 7, 18],
    [60, 6, 14],
    [70, 8, 20],
  ])
    for (let j = 0; j < h; j++) {
      const n = Math.max(1, R(w * (1 - j / h)))
      d('#2a5069', x - (n >> 1), j, n, 1)
      d('#478994', x - (n >> 1), j, 1, 1)
    }
  // Two arches lead further in.
  for (const [x, tall, wide] of [
    [23, 38, 13],
    [57, 34, 11],
  ]) {
    for (let j = 0; j < tall; j++) {
      const w = j < wide ? R(Math.sqrt(wide * wide - (wide - j) ** 2)) : wide
      const y = 64 - tall + j
      d(ink, x - w - 4, y, 2 * w + 8, 1)
      if ((y + 3) % 7) {
        d('#478994', x - w - 3, y, 3, 1)
        d('#356a80', x + w, y, 3, 1)
      }
      d('#141a34', x - w, y, 2 * w, 1)
      if (j > 12) d('#1b2a48', x - w, y, w, 1)
    }
    for (let n = -3; n <= 3; n++) d('#478994', x + n * 3 - 1, 61 - tall + Math.abs(n), 2, 3)
  }
  // The lamp between them has been left on.
  d(ink, 40, 0, 1, 24)
  d(ink, 36, 23, 9, 14)
  d('#8a5a3c', 37, 24, 7, 1)
  d('#ffb45c', 37, 25, 7, 10)
  d('#fff3bb', 39, 27, 3, 6)
  d('#8a5a3c', 37, 35, 7, 1)
  for (const [x, y, w] of [
    [31, 28, 3],
    [47, 30, 3],
    [33, 38, 4],
    [45, 39, 3],
  ])
    d('#5a6a70', x, y, w, 1)
  // Water, with one fish that has the whole of it.
  d('#1f5a7d', 0, 64, side, 16)
  d('#a7fff4', 0, 64, side, 1)
  d('#2f7f97', 0, 65, side, 3)
  for (const [x, y, w] of [
    [4, 70, 9],
    [60, 72, 12],
    [22, 77, 8],
    [47, 67, 9],
  ])
    d('#478994', x, y, w, 1)
  for (const [y, w] of [
    [67, 5],
    [70, 7],
    [73, 4],
    [76, 6],
  ])
    d('#d8a860', 40 - (w >> 1), y, w, 1)
  print(
    d,
    { o: ink, f: '#e98563', l: '#ffcf8c', t: '#a4463a' },
    ['...oooo...', 'to.olllfo.', 'ttoffffffo', '.toffffflo', 'ttoffffff.', 't..tooo...'],
    12,
    69,
  )
  d(ink, 19, 71)
  disk('#d8f3ea', 25, 67, 1.4)
}

export function ice({ d, line }) {
  d('#5b86b8', 0, 0, side, side)
  for (const [x0, w, tone, lean] of /** @type {[number, number, string, number][]} */ ([
    [-22, 26, '#4a72a6', 0.32],
    [8, 14, '#7ba6cc', 0.32],
    [30, 6, '#a9cfe2', 0.32],
    [44, 22, '#4a72a6', 0.32],
    [62, 12, '#7ba6cc', 0.32],
  ]))
    for (let y = 0; y < side; y++) d(tone, R(x0 + y * lean), y, w, 1)
  // A young pine, green for as long as it lasts.
  for (let j = 0; j < 52; j++) {
    const w = R(2 + (j % 13) * 1.05 + j * 0.13)
    d('#1f4058', 40 - w, 14 + j, 2 * w + 1, 1)
    d('#2f6a68', 41 - w, 14 + j, w, 1)
    if (j % 13 > 9) d('#d8ecf2', 40 - w, 14 + j, 3 + (j % 3), 1)
    if (j % 13 === 11) d('#d8ecf2', 40 + w - 5, 14 + j, 5, 1)
  }
  d('#4a3240', 39, 66, 3, 6)
  for (let x = 0; x < side; x++) {
    const y = R(70 - 3 * S(x * 0.08 + 1) - S(x * 0.31))
    d('#33543f', x, y, 1, side - y)
    d('#7fa860', x, y, 1, 2)
    if (speck(x, 1, 59) > 0.6) d('#a8cc74', x, y - 1)
    if (speck(x, 2, 59) > 0.8) d('#456f50', x, y + 4, 2, 2)
  }
  // Cracks, and bubbles that never got to the top.
  for (const [x, y, u, v] of [
    [0, 22, 15, 31],
    [15, 31, 22, 47],
    [15, 31, 28, 27],
    [79, 40, 66, 48],
    [66, 48, 61, 61],
    [66, 48, 58, 44],
  ])
    line('#e8f7fb', x, y, u, v)
  dots(d, '#e8f7fb', 8, 52, 9, 58, 7, 63, 70, 20, 71, 27, 69, 33, 28, 8, 54, 6)
  d('#d8ecf2', 0, 0, side, 2)
  for (const [x, h] of [
    [2, 9],
    [3, 14],
    [11, 6],
    [53, 8],
    [54, 12],
    [74, 7],
  ])
    d('#d8ecf2', x, 0, 1, h)
}

export function dome(b) {
  const { d } = b
  evening(b)
  dots(d, cream, 6, 8, 71, 5, 14, 16, 76, 19)
  const [cx, foot, wide, high] = [40, 52, 47, 45]
  for (let y = foot - high; y < foot; y++) {
    const v = (foot - y) / high
    const w = wide * Math.sqrt(1 - v * v)
    const [x0, x1] = [R(cx - w), R(cx + w)]
    d(ink, x0 - 1, y, x1 - x0 + 3, 1)
    d('#3c7a70', x0, y, x1 - x0 + 1, 1)
    d('#55998a', x0, y, R(w * 1.25), 1)
    d('#8cc9ac', x0, y, R(w * 0.42), 1)
    // Old copper runs in streaks.
    for (const u of [-0.83, -0.12, 0.3, 0.86]) {
      const x = R(cx + u * w)
      if (speck(R(u * 100), y >> 3, 60) > 0.42) d('#b5dcc0', x, y)
      if (speck(R(u * 100), y >> 2, 61) > 0.7) d('#2c6260', x + 3, y)
    }
    for (const u of [-0.97, -0.55, 0.06, 0.62, 0.97]) d('#f9af67', R(cx + u * w), y, 2, 1)
  }
  for (const y of [22, 38]) {
    const w = wide * Math.sqrt(1 - ((foot - y) / high) ** 2)
    d('#2c6260', R(cx - w), y, R(2 * w), 1)
    for (let u = -0.9; u < 1; u += 0.2) d('#b5dcc0', R(cx + u * w), y + 2)
  }
  d(ink, 38, 0, 5, 8)
  d(peach, 39, 0, 3, 7)
  // The cornice, and the tops of the windows below it.
  d(ink, 0, foot, side, 9)
  d('#f9af67', 0, foot + 1, side, 2)
  d('#1b1836', 0, foot + 3, side, 3)
  d('#f9af67', 0, foot + 6, side, 1)
  d('#454573', 0, foot + 8, side, 20)
  for (const x of [2, 25, 50, 73]) {
    d(violet, x, foot + 8, 5, 20)
    d('#8882ae', x, foot + 8, 2, 20)
  }
  for (const x of [11, 35, 60]) {
    d(ink, x, foot + 12, 11, 16)
    d('#ffcb79', x + 1, foot + 13, 9, 15)
    d('#fff3bb', x + 1, foot + 13, 4, 8)
    d('#454573', x + 5, foot + 13, 1, 15)
    d('#454573', x + 1, foot + 21, 9, 1)
  }
}

export function moon({ d, disk }) {
  d('#171837', 0, 0, side, side)
  d('#1d2246', 0, 44, side, 36)
  dots(d, cream, 62, 9, 73, 27, 55, 70, 70, 61, 48, 4, 76, 48, 66, 74)
  d('#93a7e0', 73, 25, 1, 5)
  d('#93a7e0', 71, 27, 5, 1)
  // Its left half never came down.
  disk('#3a3f70', 0, 40, 42.4, 39.4)
  disk('#6a6f98', 0, 40, 40.4, 38.4)
  disk('#e0d2b0', 0, 40, 39.4, 37.4)
  disk('#fff8da', -3, 39, 39.4, 35.4)
  for (const [x, y, r] of [
    [9, 19, 5],
    [20, 34, 7],
    [5, 48, 6],
    [19, 57, 4],
    [30, 47, 3],
    [27, 22, 2],
  ]) {
    disk('#e9dcb4', x, y, r + 0.4)
    disk('#d3c39c', x - 1, y - 1, r - 0.6)
    disk('#efe4c0', x, y + 1, r - 1.6)
  }
  dots(d, '#d3c39c', 14, 10, 33, 36, 12, 66, 3, 30, 24, 68, 35, 30, 11, 38)
  for (const [y, w] of [
    [44, 33],
    [52, 30],
    [61, 26],
    [68, 20],
  ])
    d('#f3e6c0', 0, y, w, 1)
}
