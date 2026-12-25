import { ink, peach, cream } from '../../../art/brush.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { mountains, tones } from '../country/ground.js'
import { plank, set } from './set.js'

// ---- The Works

// The next evening is on the easel. It has got as far as the hills.
const easel = ({ d, line, disk }, w, h) => {
  line('#7c4650', 14, h - 1, 30, 4, 3)
  line('#7c4650', w - 16, h - 1, w - 32, 4, 3)
  d(ink, 2, 8, w - 4, 52)
  d('#e8c99a', 3, 9, w - 6, 50)
  const c = tones(['#d4744a', '#8a3a5c'], 3)
  for (let x = 5; x < w - 5; x++) {
    const edge = 34 + Math.round(5 * drift(x * 0.2, 1, 87))
    for (let y = 11; y < edge; y++) d(y < 20 ? c.high : c.glow, x, y, 1, 1)
    if (x < w - 34) d(c.range, x, 26 + ((mountains('m', 40 + x * 2) >> 2) % 14), 1, 24)
  }
  disk('#ffd79a', 50, 22, 6)
  plank(d, ink, 4, 60, w - 8, 3, ['#ffcc87', '#a85c50'])
  for (const [n, tone] of ['#d4744a', '#3f8a7a', cream].entries()) d(tone, 14 + n * 9, 56, 6, 4)
}

// Country that is not needed just now, rolled up.
const rolls = ({ d, disk }, w, h) => {
  for (const [n, [x, high]] of [
    [6, 58],
    [21, 44],
    [36, 62],
    [51, 50],
  ].entries()) {
    const tone = ['#a9706a', '#d4a27c', '#8a6a80', '#c9a07a'][n]
    d(ink, x - 1, h - high, 15, high)
    d(tone, x, h - high + 1, 13, high - 1)
    d('#e8c99a', x, h - high + 1, 3, high - 1)
    d(['#d4744a', '#3f8a7a', '#8fa8d0', '#dca440'][n], x, h - high + 18, 13, 4)
    disk(ink, x + 6, h - high + 1, 6, 3)
    disk('#e8c99a', x + 6, h - high + 1, 4, 2)
  }
}

const paints = ({ d }, w, h) => {
  for (let n = 0; n < 6; n++) {
    const x = 1 + n * 13
    const tone = ['#d4744a', '#8a62a0', '#3f8a7a', '#dca440', '#cc4a50', '#8fa8d0'][n]
    const high = 11 + (n % 3) * 2
    d(ink, x, h - high, 12, high)
    d('#8993ae', x + 1, h - high + 1, 10, high - 1)
    d(tone, x + 1, h - high, 10, 3)
    d(tone, x + 3 + (n % 3) * 2, h - high + 3, 2, 3 + (n % 4))
  }
}

// Clouds, hung up to dry.
const washing = ({ d, disk }, w) => {
  d('#a5743c', 0, 2, w, 1)
  for (const [x, long, tone] of /** @type {[number, number, string][]} */ ([
    [22, 15, '#c9d8f0'],
    [66, 18, '#f0c0a0'],
    [112, 14, '#c9b0e0'],
  ])) {
    for (const u of [-9, 9]) d('#a5743c', x + u, 2, 1, 14)
    for (const [u, v, r] of [
      [-12, 2, 8],
      [0, -3, 11],
      [13, 2, 9],
    ])
      disk(ink, x + u, 24 + v, r + 1)
    for (const [u, v, r] of [
      [-12, 2, 8],
      [0, -3, 11],
      [13, 2, 9],
    ])
      disk(tone, x + u, 24 + v, r)
    d(ink, x - 20, 31, 42, 1)
    for (let n = 0; n < 3; n++) d(tone, x - 10 + n * 9, 32 + ((n * long) % 5), 1, 4)
  }
}

export const works = [
  set(336, 34, 92, 78, easel, { dx: 0 }),
  set(323, 34, 70, 70, rolls, { dx: 8 }),
  set(349, 23, 80, 20, paints, { dx: 8 }),
  set(346, 25, 80, 20, paints, { dx: 8 }),
  set(340, 34, 136, 44, washing, { up: 48, dx: 0, layer: -3 }),
]

// ---- The Engine

const dials = ({ d, disk, line }, w, h) => {
  d('#a5643c', 4, 14, w - 8, 3)
  for (const [n, [x, r]] of [
    [13, 11],
    [38, 9],
    [62, 12],
  ].entries()) {
    d('#a5643c', x - 1, 14, 3, h - 14)
    disk(ink, x, 14, r + 1)
    disk('#ffcc87', x, 14, r)
    disk(cream, x, 14, r - 2)
    // They all say that there is nothing to be said.
    line('#a45658', x, 14, x - 5 + n, 14 + 4, 1)
    d(ink, x - 1, 13, 2, 2)
  }
}

const quilt = ({ d, disk }, w, h) => {
  // Head and foot of the bed, of brass.
  for (const [x, high] of [
    [2, 38],
    [w - 7, 28],
  ]) {
    d(ink, x - 1, h - high, 7, high)
    d('#ed965b', x, h - high, 5, high)
    d('#ffcc87', x, h - high, 2, high)
    disk(ink, x + 2, h - high, 5)
    disk('#ffcc87', x + 2, h - high, 4)
  }
  d(ink, 6, h - 14, w - 12, 9)
  d(cream, 7, h - 20, w - 14, 10)
  const cloth = ['#a45658', '#dca440', '#3f8a7a', '#8a62a0', '#d4825f', '#4a6a9a', '#e8dcc0']
  for (let x = 26; x < w - 8; x++) {
    const top = h - 23 - Math.round(4 * Math.sin((x - 26) * 0.055) ** 2)
    d(ink, x, top - 1, 1, 1)
    for (let y = top; y < h - 5; y++) {
      const [u, v] = [Math.floor(x / 10), Math.floor((y - top) / 7)]
      const seam = x % 10 === 0 || (y - top) % 7 === 0
      d(seam ? '#3a2233' : cloth[Math.floor(speck(u, v, 88) * 6.99)], x, y, 1, 1)
    }
  }
  disk(ink, 17, h - 23, 10, 6)
  disk(cream, 17, h - 23, 9, 5)
}

// Two pairs, side by side, both pointing at the door.
const slippers = ({ d }, w, h) => {
  for (const [x, tone] of /** @type {[number, string][]} */ ([
    [1, '#a45658'],
    [11, '#a45658'],
    [24, '#4a6a9a'],
    [34, '#4a6a9a'],
  ])) {
    d(ink, x, h - 6, 10, 6)
    d(tone, x + 3, h - 5, 6, 4)
    d(peach, x + 1, h - 3, 8, 2)
  }
}

export const engine = [
  set(365, 34, 78, 40, dials, { up: 104, dx: 8 }),
  set(384, 32, 96, 44, quilt, { top: [24, 8], dx: 0 }),
  set(389, 32, 46, 8, slippers, { dx: 0 }),
]
