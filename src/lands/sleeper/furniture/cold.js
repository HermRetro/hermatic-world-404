import { ink, peach, cream } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { plank, set } from './set.js'

const ice = ['#f0f6ee', '#a9d3d8', '#7fb6c6', '#3f7f97']

// ---- The Cold Van

// Rails under the ceiling with hooks. Whoever hung these up meant to come back.
const rail = ({ d }, w) => {
  for (const x of [6, w - 9]) d('#8993ae', x, 0, 3, 5)
  d(ink, 0, 4, w, 5)
  d('#a9b4c4', 0, 5, w, 3)
}
const hook = ({ d }, x, long) => {
  d('#a9b4c4', x, 8, 2, long)
  d('#a9b4c4', x - 3, 8 + long, 5, 2)
}
const trout = (b, w) => {
  const { d, disk } = b
  rail(b, w)
  hook(b, 24, 7)
  for (let v = 0; v < 40; v++) {
    const half = Math.round(v < 32 ? 6 * Math.sin((Math.PI * (v + 3)) / 40) : 2 + (v - 32) * 0.8)
    d(ink, 24 - half, 17 + v, 2 * half + 2, 1)
    d(v % 5 ? '#7fb6c6' : '#e8a0a0', 25 - half, 17 + v, 2 * half, 1)
    d(ice[0], 25 - half, 17 + v, 1, 1)
  }
  // One mitten.
  hook(b, 62, 5)
  d(ink, 54, 15, 17, 22)
  d('#a45658', 55, 16, 15, 20)
  d(ice[0], 54, 13, 17, 5)
  disk('#a45658', 72, 26, 4, 5)
}
// A birthday cake in a net. Nobody has cut it.
const cake = (b, w) => {
  const { d } = b
  rail(b, w)
  const x = w / 2
  hook(b, x, 4)
  for (let v = 0; v < 12; v++) for (const way of [-1, 1]) d('#a5743c', x + way * (v * 1.7), 14 + v, 1, 1)
  d(ink, x - 23, 26, 46, 25)
  d(ice[1], x - 22, 37, 44, 13)
  d('#f0a0a8', x - 18, 27, 36, 10)
  d(cream, x - 22, 37, 44, 3)
  d(cream, x - 18, 27, 36, 3)
  for (const u of [-11, 0, 11]) d('#ffcc87', x + u, 20, 2, 7)
}

// Blocks of ice, sawn from some lake, in the last of them a leaf.
const blocks = ({ d, line }, w, h) => {
  for (const [x, y, wide, high] of [
    [0, h - 26, 46, 26],
    [47, h - 24, 40, 24],
    [16, h - 50, 44, 24],
  ]) {
    d(ink, x, y, wide, high)
    d(ice[2], x + 1, y + 1, wide - 2, high - 2)
    d(ice[1], x + 1, y + 1, wide - 2, 7)
    d(ice[0], x + 1, y + 1, wide - 2, 1)
    line(ice[1], x + 7, y + high - 5, x + 16, y + 10, 2)
    d(ice[3], x + wide - 5, y + 4, 3, high - 7)
  }
  // A leaf that was on the water when it froze.
  line('#5d8a5e', 62, h - 8, 72, h - 14, 4)
  d('#7c4650', 60, h - 7, 3, 2)
}

// The stove has been turned to the wall. They have discussed it.
const back = ({ d }, w, h) => {
  d(ink, 14, 0, 14, 20)
  d('#24476b', 15, 0, 12, 20)
  d(ink, 1, 18, w - 2, h - 22)
  d('#24476b', 2, 19, w - 4, h - 24)
  d('#a9d3d8', 1, 16, w - 2, 3)
  for (let y = 25; y < h - 8; y += 6) d('#152c48', 8, y, w - 16, 2)
  for (const x of [4, w - 10]) d(ink, x, h - 5, 6, 5)
}

// Frost has grown out of the corners.
const frost =
  (way) =>
  ({ d }, w, h) => {
    for (let x = 0; x < w; x++) {
      const u = way > 0 ? x : w - 1 - x
      const n = 1 - u / w
      const high = Math.round(h * n ** 1.8 * (0.55 + 0.45 * drift(u * 0.11, 1, 82)))
      d(ice[1], x, h - high, 1, high)
      d(ice[0], x, h - high, 1, 2)
      if (speck(u, 2, 82) > 0.7) d(ice[2], x, h - high + 5, 1, Math.max(0, high - 9))
    }
  }

const icicles = ({ d }, w, h) => {
  for (let x = 0; x < w; x += 3) {
    const long = Math.round(3 + (h - 3) * drift(x * 0.06, 3, 83) ** 2.2)
    d(ice[1], x, 0, 3, long)
    d(ice[0], x, 0, 1, long)
    d(ice[2], x + 2, 0, 1, Math.max(1, long - 3))
  }
}

export const cold = [
  set(102, 34, 88, 57, trout, { up: 119, dx: 8, layer: -3 }),
  set(92, 34, 64, 52, cake, { up: 124, layer: -3 }),
  set(114, 34, 88, 51, blocks, { top: [25, 2] }),
  set(108, 34, 42, 52, back),
  set(86, 34, 74, 70, frost(1), { dx: 0 }),
  set(86, 34, 86, 34, icicles, { up: 142, dx: 4, layer: -3 }),
  set(111, 34, 150, 20, icicles, { up: 76, dx: 0, layer: -3 }),
]

// ---- The Mail Van

// Ninety holes, and nearly all of them have been waiting longer than their letters.
const holes = ({ d }, w, h) => {
  plank(d, ink, 1, 1, w - 2, h - 2, ['#d4825f', '#6d3945'])
  for (let row = 0; row < 6; row++)
    for (let col = 0; col < 15; col++) {
      const [x, y] = [5 + col * 14, 5 + row * 9]
      d('#21162a', x, y, 12, 7)
      const k = speck(col, row, 84)
      if (k > 0.35)
        d(k > 0.9 ? '#c75b55' : k > 0.75 ? '#a9d3d8' : '#e8dcc0', x + 2, y + 2, 7 + (k > 0.6 ? 2 : 0), 5)
      if (k > 0.35 && k < 0.6) d('#a5743c', x + 3, y + 4, 4, 1)
    }
}

const sack = ({ d, disk }, w, h) => {
  for (const [x, wide, high, tone] of /** @type {[number, number, number, string][]} */ ([
    [22, 40, 34, '#8a6a58'],
    [54, 36, 27, '#a5805f'],
  ])) {
    for (let v = 0; v < high; v++) {
      const half = Math.round(
        (wide / 2) * Math.min(1, 0.45 + 0.75 * Math.sin((Math.PI * (v + 4)) / (high * 1.35))),
      )
      d(ink, x - half - 1, h - high + v, 2 * half + 2, 1)
      d(tone, x - half, h - high + v, 2 * half, 1)
      d('#d4a27c', x - half, h - high + v, 2, 1)
    }
    d(ink, x - 7, h - high + 5, 14, 2)
    disk('#c75b55', x, h - high + 6, 2)
  }
  d(cream, 66, h - 5, 13, 5)
  d(peach, 67, h - 4, 11, 1)
}

const scale = ({ d, disk }, w, h) => {
  d(ink, 4, h - 6, 22, 6)
  d('#a5643c', 5, h - 5, 20, 4)
  disk(ink, 15, h - 14, 9)
  disk(cream, 15, h - 14, 7)
  d(ink, 15, h - 19, 1, 6)
  plank(d, ink, 3, h - 27, 24, 2, ['#ffcc87', '#c57351'])
}

export const mail = [
  set(133, 26, 218, 62, holes, { dx: -8 }),
  set(143, 34, 84, 40, sack, { dx: 8, top: [28, 10] }),
  set(124, 34, 84, 40, sack, { dx: -4, top: [28, 10] }),
  set(132, 30, 30, 30, scale),
]
