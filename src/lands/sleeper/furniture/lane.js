import { ink, peach, cream } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { plank, set } from './set.js'

const pine = ['#fff3bb', '#c57351']

// ---- Upper Lane

const table = ({ d }, w, h) => {
  plank(d, ink, 1, h - 22, w - 2, 4, pine)
  for (const x of [5, w - 9]) {
    d(ink, x, h - 18, 5, 18)
    d('#a85c50', x + 1, h - 18, 3, 18)
  }
  // Two cups, though only one of them is ever used.
  for (const x of [15, 30]) {
    d(ink, x - 1, h - 29, 9, 7)
    d(cream, x, h - 28, 7, 5)
  }
  d('#5d8a5e', 42, h - 32, 2, 9)
  d('#f0a0a8', 40, h - 36, 6, 5)
}
const harmonium = ({ d }, w, h) => {
  plank(d, ink, 1, 1, w - 2, h - 2, ['#ffcc87', '#7c4650'])
  d('#4b2a3d', 5, 5, w - 10, 13)
  for (let x = 8; x < w - 8; x += 5) d('#d4825f', x, 6, 2, 11)
  d(ink, 1, 21, w - 2, 8)
  d(cream, 3, 22, w - 6, 5)
  for (let x = 6; x < w - 6; x += 4) d(ink, x, 22, 2, 3)
  d(ink, 8, h - 8, w - 16, 5)
  d('#c57351', 9, h - 7, w - 18, 2)
}

const cabbages = ({ d, disk }, w, h) => {
  for (let n = 0; n < 4; n++) {
    const x = 12 + n * 22
    disk(ink, x, h - 7, 10, 8)
    disk('#4f8a78', x, h - 7, 9, 7)
    disk('#a9c48a', x - 1, h - 9, 5, 4)
    d('#c9e0b8', x - 6, h - 12, 4, 1)
    d('#2f6b5f', x + 3, h - 8, 4, 1)
  }
}
const butt = ({ d }, w, h) => {
  d(ink, 1, 2, w - 2, h - 2)
  d('#7c4650', 2, 3, w - 4, h - 4)
  for (let x = 6; x < w - 3; x += 6) d('#5c344a', x, 4, 1, h - 5)
  for (const y of [8, h - 9]) d('#8993ae', 1, y, w - 2, 2)
  d('#2f7f97', 4, 2, w - 8, 3)
  d('#a9d3d8', 6, 2, 7, 1)
}
// A paling along the edge of the wagon, to keep the garden in.
const paling = ({ d }, w, h) => {
  for (const y of [h - 22, h - 9]) d('#a85c50', 0, y, w, 3)
  for (let x = 2; x < w - 5; x += 11) {
    const high = 28 + Math.round(4 * drift(x * 0.2, 1, 85))
    d(ink, x - 1, h - high, 8, high)
    d('#ffcc87', x, h - high + 1, 6, high - 1)
    d('#d4825f', x + 4, h - high + 1, 2, high - 1)
    d(cream, x, h - high + 1, 6, 2)
  }
}
const step = ({ d }, w, h) => {
  d(ink, 0, h - 9, w, 9)
  d('#a85c50', 1, h - 8, w - 2, 7)
  d(peach, 1, h - 8, w - 2, 1)
}
// The chimney smokes to the right: up here it is always the same wind.
const chimney = ({ d }, w, h) => {
  for (let x = 3; x < 27; x++) {
    // It stands on the slope of the roof.
    const foot = h - 28 + x
    d(ink, x, 6, 1, foot - 6)
    if (x === 3 || x === 26) continue
    for (let y = 8; y < foot; y++) {
      const course = Math.floor(y / 5)
      if (y % 5 && (x + (course % 2) * 4) % 8) d((course + x) % 3 ? '#a85c50' : '#8a4148', x, y, 1, 1)
    }
  }
  plank(d, ink, 1, 3, 28, 4, ['#ffcc87', '#c57351'])
}
const smoke = (it, b, w, t) => {
  const before = b.ctx.globalAlpha
  for (let n = 0; n < 7; n++) {
    const k = (t * 0.09 + n / 7) % 1
    b.ctx.globalAlpha = before * 0.42 * (1 - k)
    const size = 4 + Math.round(9 * k)
    b.disk(
      '#c9a0a8',
      Math.round(it.x + 74 * k ** 1.4 + 5 * Math.sin(k * 9)),
      Math.round(it.y - it.h - 34 * k),
      size,
      Math.round(size * 0.7),
    )
  }
  b.ctx.globalAlpha = before
}

export const lane = [
  set(174, 34, 54, 38, table, { top: [22, 1] }),
  set(185, 34, 42, 44, harmonium),
  set(165, 33, 96, 18, cabbages, { dx: 0 }),
  set(171, 34, 28, 34, butt, { top: [32, 2], dx: -4 }),
  set(191, 34, 88, 34, paling, { layer: -3 }),
  set(188, 34, 24, 10, step, { dx: 4 }),
  set(184, 22, 30, 84, chimney, { layer: -3, live: smoke }),
]

// ---- The Dining Car

const cloth = ({ d }, w, h) => {
  d(ink, w / 2 - 6, h - 18, 12, 18)
  d(ink, w / 2 - 13, h - 4, 26, 4)
  d('#7c4650', w / 2 - 5, h - 18, 10, 15)
  d(ink, 1, h - 31, w - 2, 5)
  d(cream, 2, h - 30, w - 4, 3)
  for (let x = 2; x < w - 2; x++) {
    const long = 9 + Math.round(3 * Math.sin(x * 0.42))
    d(x % 9 < 3 ? '#c9b8c0' : '#e8dce0', x, h - 27, 1, long)
  }
  for (const x of [11, w - 19]) {
    d('#a9d3d8', x, h - 40, 6, 6)
    d('#a9d3d8', x + 2, h - 34, 2, 4)
    d('#ffffff', x, h - 40, 1, 5)
  }
  d('#c57351', w / 2 - 4, h - 34, 8, 4)
  d('#fff3bb', w / 2 - 1, h - 38, 3, 4)
}
const tealight = { y: -36, radius: 46, color: 0xffb060, power: 0.8 }

const chair =
  (way) =>
  ({ d }, w, h) => {
    const back = way > 0 ? 2 : w - 9
    d(ink, back - 1, 0, 9, h)
    d('#7a4260', back, 1, 7, h - 14)
    d('#c57351', back, 1, 7, 2)
    d(ink, 1, h - 17, w - 2, 7)
    d('#9f514b', 2, h - 16, w - 4, 5)
    for (const x of [3, w - 6]) d(ink, x, h - 11, 3, 11)
  }

// Curtains on brass, tied back.
const curtains = ({ d }, w, h) => {
  d(ink, 0, 0, w, 5)
  d('#ffcc87', 0, 1, w, 2)
  for (let y = 4; y < h; y++) {
    const n = y / h
    const deep = Math.round(24 * (1 - 0.72 * Math.sin(Math.PI * Math.min(1, n * 0.72)) ** 2))
    for (const way of [0, 1])
      for (let u = 0; u < deep; u++) {
        const x = way ? w - 1 - u : u
        d(u === deep - 1 ? ink : Math.sin(u * 1.1) > 0.3 ? '#9f514b' : '#7a4260', x, y, 1, 1)
      }
  }
  for (const x of [0, w - 9]) d('#ffcc87', x, Math.round(h * 0.68), 9, 3)
}

// The kitchen is through there. A bell, and eleven plates that have been polished.
const counter = ({ d, disk }, w, h) => {
  plank(d, ink, 1, h - 34, w - 2, 5, ['#ffcc87', '#a85c50'])
  plank(d, ink, 4, h - 28, w - 8, 28, ['#7c4650', '#5c344a'])
  for (let x = 10; x < w - 12; x += 21) {
    d(ink, x, h - 24, 17, 19)
    d('#6d3f48', x + 1, h - 23, 15, 17)
  }
  for (let n = 0; n < 11; n++) d(n % 2 ? '#c9b8c0' : cream, 12 + (n % 3), h - 36 - n * 2, 24, 2)
  disk(ink, 60, h - 38, 8, 6)
  disk('#ffcc87', 60, h - 38, 7, 5)
  d(ink, 50, h - 36, 21, 2)
  d(peach, 59, h - 46, 3, 3)
}

export const dining = [
  set(211, 34, 54, 42, cloth, { light: tealight, dx: 8, top: [31, 2] }),
  set(223, 34, 54, 42, cloth, { light: tealight, top: [31, 2] }),
  set(220, 34, 24, 42, chair(1), { top: [17, 2], dx: 8 }),
  set(226, 34, 24, 42, chair(-1), { top: [17, 2] }),
  set(231, 34, 100, 62, counter, { top: [34, 1], dx: 8 }),
  ...[211, 218, 225].map((col) => set(col, 34, 92, 62, curtains, { up: 14, layer: -3 })),
  ...[219, 223].map((col) => set(col, 27, 60, 72, curtains, { up: 30, layer: -3, dx: 0 })),
]
