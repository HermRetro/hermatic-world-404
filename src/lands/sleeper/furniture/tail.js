import { ink, peach, cream } from '../../../art/brush.js'
import { plank, set } from './set.js'

const oak = ['#d4825f', '#7c4650']
const dark = ['#a85c50', '#4b2a3d']

// ---- The Guard's Van

// The fire burns in an iron stove; its pipe goes out through the roof.
const stove = ({ d, disk }, w, h) => {
  d(ink, 24, 0, 14, h - 40)
  d('#4d5a86', 25, 0, 12, h - 40)
  d('#8993ae', 25, 0, 2, h - 40)
  for (const y of [30, 66]) d(ink, 22, y, 18, 3)
  d(ink, 4, h - 44, 54, 40)
  d('#303a63', 5, h - 43, 52, 38)
  d('#8993ae', 2, h - 46, 58, 3)
  d(ink, 2, h - 43, 58, 1)
  d('#0b0f24', 12, h - 32, 38, 26)
  d('#c57351', 12, h - 33, 38, 1)
  for (const x of [7, 49]) d(ink, x, h - 5, 7, 5)
  // The kettle.
  disk(ink, 15, h - 52, 8, 7)
  disk('#a5643c', 15, h - 52, 7, 6)
  d(ink, 6, h - 55, 5, 2)
  d('#ffcc87', 11, h - 57, 6, 1)
}

// What people have left behind: every shelf has its kind of thing.
const lost = ({ d, disk, line }, w, h) => {
  plank(d, ink, 1, 1, w - 2, h - 2, dark)
  d('#2f1b30', 5, 3, w - 10, h - 5)
  d(ink, 4, 23, w - 8, 3)
  d('#a85c50', 4, 23, w - 8, 1)
  for (const [n, x] of [10, 24, 40, 54, 66].entries()) {
    const tone = ['#7a4260', '#a5743c', '#4a6a72'][n % 3]
    d(ink, x, 14, 11, 9)
    d(tone, x + 1, 10 + (n % 2) * 3, 9, 12 - (n % 2) * 3)
    d(ink, x - 2, 16, 15, 3)
  }
  line('#c57351', 12, 28, 18, h - 4, 3)
  line('#4a6a72', 24, 29, 20, h - 4, 3)
  disk('#ffcc87', 40, 38, 7)
  disk('#2f1b30', 40, 38, 4)
  d('#ffcc87', 45, 34, 22, 3)
  d('#ffcc87', 65, 30, 4, 11)
}

const desk = ({ d, disk, line }, w, h) => {
  plank(d, ink, 2, h - 24, w - 4, 4, oak)
  d(ink, 6, h - 20, 22, 20)
  d('#6d3945', 7, h - 20, 20, 19)
  for (const y of [15, 7]) {
    d(ink, 7, h - y, 20, 1)
    d(peach, 15, h - y - 4, 4, 2)
  }
  d(ink, w - 10, h - 20, 5, 20)
  // His papers, all square to the edge, and the punch in its stand.
  d(cream, 14, h - 27, 20, 3)
  d('#a9d3d8', 15, h - 29, 18, 2)
  d(ink, 46, h - 34, 2, 10)
  line('#d4a27c', 46, h - 40, 54, h - 26, 1)
  disk('#8993ae', 60, h - 27, 5, 3)
}

const stool = ({ d }, w, h) => {
  plank(d, ink, 1, 2, w - 2, 5, ['#9f514b', '#7a4260'])
  d(ink, 9, 8, 4, h - 8)
  d('#7c4650', 10, 8, 2, h - 8)
  d(ink, 3, h - 3, 16, 3)
}

// The hours of all trains. Every line of it has been crossed out and written again above.
const hours = ({ d, disk }, w, h) => {
  plank(d, ink, 1, 1, w - 2, h - 2, oak)
  d(cream, 5, 5, w - 10, h - 10)
  for (let y = 9; y < h - 8; y += 5) {
    d('#a5743c', 8, y, w - 22, 1)
    if (y % 2) d('#c75b55', 7, y + 1, w - 28, 1)
  }
  disk('#c57351', w - 10, 10, 2)
}

export const van = [
  set(14, 34, 62, 162, stove, { top: [46, 4], layer: -3 }),
  set(18, 34, 82, 47, lost),
  set(26, 28, 74, 44, desk, { top: [24, 2] }),
  set(23, 28, 22, 18, stool, { top: [16, 1] }),
  set(33, 34, 40, 50, hours, { up: 8, dx: -8 }),
]

// ---- Third Class

const bench = ({ d }, w, h) => {
  for (const x of [4, w - 9]) {
    d(ink, x, 2, 6, h - 2)
    d('#7c4650', x + 1, 3, 4, h - 3)
  }
  for (const y of [1, 9, 17]) plank(d, ink, 1, y, w - 2, 5, oak)
  plank(d, ink, 1, h - 17, w - 2, 5, ['#ed965b', '#8a4650'])
}

// On the racks: hats, a birdcage with a cloth over it, things in string.
const hatbox = ({ d, disk }, w, h) => {
  disk(ink, 15, 5, 11, 5)
  disk('#8a4650', 15, 5, 10, 4)
  d(ink, 1, 6, 28, h - 6)
  d('#a5743c', 2, 7, 26, h - 8)
  for (let x = 4; x < 27; x += 6) d('#e0b070', x, 8, 2, h - 10)
  d(ink, 1, 11, 28, 2)
  d(ink, 34, 7, 32, h - 7)
  d('#4a6a72', 35, 8, 30, h - 9)
  d('#7fa0a0', 35, 8, 30, 1)
  d('#202a44', 42, 8, 3, h - 9)
  d('#202a44', 55, 8, 3, h - 9)
}
const cage = ({ d, disk }, w, h) => {
  d(ink, 12, 0, 2, 5)
  disk(ink, 13, 15, 12, 11)
  disk('#7a4260', 13, 15, 11, 10)
  d(ink, 1, 15, 25, h - 16)
  d('#7a4260', 2, 15, 23, h - 18)
  for (let x = 4; x < 25; x += 5) d('#9f514b', x, 8, 1, h - 11)
  d(peach, 3, h - 5, 21, 2)
  d(ink, 30, h - 9, 24, 9)
  d('#a45658', 31, h - 8, 22, 7)
  disk(ink, 42, h - 10, 8, 7)
  disk('#a45658', 42, h - 10, 7, 6)
  d(ink, 35, h - 9, 14, 2)
}
// A coat on a hook, both sleeves hanging, and somebody's scarf.
const coat = ({ d }, w, h) => {
  d(ink, 9, 0, 6, 4)
  d('#ffcc87', 10, 0, 4, 2)
  for (let v = 4; v < h; v++) {
    const half = Math.round(v < 9 ? 3 + v * 0.4 : 5 + v * 0.05)
    d(ink, 12 - half - 1, v, 2 * half + 2, 1)
    d('#3f3a62', 12 - half, v, 2 * half, 1)
    d(ink, 12, v, 1, 1)
    if (v < 8 || v > 29) continue
    for (const way of [-1, 1]) {
      const x = 12 + way * (5 + Math.round((v - 8) * 0.16))
      d(ink, x - 2, v, 5, 1)
      d(v > 27 ? '#c9a0a8' : '#4a4a72', x - 1, v, 3, 1)
    }
  }
  d('#a45658', 9, 5, 7, 3)
  d('#a45658', 13, 7, 3, 15)
}

export const third = [
  set(46, 34, 62, 38, bench, { top: [17, 2] }),
  set(58, 34, 62, 38, bench, { dx: -4, top: [17, 2] }),
  set(74, 34, 56, 38, bench, { top: [17, 2] }),
  set(46, 28, 68, 22, hatbox, { dx: -8 }),
  set(54, 25, 68, 22, hatbox, { dx: 8 }),
  set(61, 28, 56, 30, cage, { dx: 33 }),
  set(49, 34, 24, 44, coat, { up: 44, dx: 8 }),
  set(64, 34, 24, 44, coat, { up: 44, dx: 0 }),
]
