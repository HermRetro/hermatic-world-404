import { ink, peach, cream } from '../../../art/brush.js'
import { drift } from '../../kit/paint/raster.js'
import { plank, set } from './set.js'

// ---- The Sleeping Car

const berth =
  (cover, stripe, tidy) =>
  ({ d, disk }, w, h) => {
    plank(d, ink, 1, h - 11, w - 2, 7, ['#c9a0a8', '#7c4650'])
    for (const x of [2, w - 7]) d(ink, x, h - 4, 5, 4)
    d(ink, 2, h - 21, w - 4, 11)
    d(cream, 3, h - 20, w - 6, 4)
    for (let x = 19; x < w - 3; x++) {
      const lump = tidy ? 0 : Math.round(5 * drift(x * 0.09, 1, 86))
      d(ink, x, h - 22 - lump, 1, 1)
      d(x % 12 < 3 ? stripe : cover, x, h - 21 - lump, 1, 13 + lump)
    }
    disk(ink, 11, h - 22, 9, 5)
    disk('#e8dcf0', 11, h - 22, 8, 4)
  }

// Curtains that somebody has drawn, on a rail.
const drawn = ({ d }, w, h) => {
  d(ink, 0, 0, w, 5)
  d('#ffcc87', 0, 1, w, 2)
  for (let x = 1; x < w - 1; x++) {
    const fold = Math.sin(x * 0.62 + 0.8 * Math.sin(x * 0.13))
    const long = h - 3 - Math.round(2 * Math.abs(fold))
    d(fold > 0.55 ? '#a05a6a' : fold > -0.3 ? '#7a4260' : '#5a3158', x, 5, 1, long - 5)
    d(x % 6 < 3 ? peach : '#5a3158', x, long - 6, 1, 2)
  }
}

// Down the whole corridor goes the heating, and answers whoever knocks.
const pipe = ({ d, disk }, w, h) => {
  for (const y of [2, h - 7]) {
    d(ink, 0, y - 1, w, 6)
    d('#a5643c', 0, y, w, 4)
    d('#ffcc87', 0, y, w, 1)
  }
  for (let x = 8; x < w; x += 11) {
    d(ink, x - 1, 0, 8, h - 1)
    d('#7c4650', x, 1, 6, h - 3)
    d('#d4825f', x, 1, 2, h - 3)
  }
  disk(ink, w - 5, 4, 5)
  disk('#c75b55', w - 5, 4, 4)
}

export const sleeping = [
  set(247, 28, 74, 34, berth('#4a4a72', '#77708c'), { top: [21, 2], dx: 0 }),
  set(253, 28, 92, 118, drawn, { dx: 8, layer: 1 }),
  set(260, 28, 74, 34, berth('#4a6a72', '#a9d3d8'), { top: [21, 2], dx: 8 }),
  set(273, 28, 68, 34, berth('#7a4260', '#c57351', true), { top: [21, 2], dx: 0 }),
  set(249, 34, 78, 26, pipe, { dx: 8 }),
  set(265, 34, 78, 26, pipe, { dx: 0 }),
]

// ---- Baggage

const tuba = ({ d, disk }, w, h) => {
  disk(ink, 21, 9, 20, 9)
  disk('#ffcc87', 21, 9, 18, 7)
  disk('#7c4650', 21, 9, 13, 4)
  for (let v = 0; v < 24; v++) {
    const half = Math.round(11 - v * 0.25)
    d(ink, 21 - half, 15 + v, 2 * half, 1)
    d('#ed965b', 22 - half, 15 + v, 2 * half - 2, 1)
    d('#ffcc87', 22 - half, 15 + v, 2, 1)
  }
  disk(ink, 24, h - 12, 18, 12)
  disk('#ed965b', 24, h - 12, 16, 10)
  disk('#a5643c', 24, h - 12, 11, 6)
  disk('#5c344a', 24, h - 12, 8, 4)
  d(ink, 39, h - 28, 9, 4)
  d('#ffcc87', 39, h - 27, 8, 2)
}
const clock = ({ d, disk, line }, w, h) => {
  plank(d, ink, 3, 9, w - 6, h - 12, ['#d4825f', '#7c4650'])
  for (let v = 0; v < 8; v++) d(ink, 12 - v * 1.3, 1 + v, w - 24 + v * 2.6, 1)
  for (let v = 1; v < 8; v++) d('#a85c50', 13 - v * 1.3, 1 + v, w - 26 + v * 2.6, 1)
  disk(ink, w / 2, 21, 10)
  disk(cream, w / 2, 21, 8)
  line(ink, w / 2, 21, w / 2, 15, 1)
  line(ink, w / 2, 21, w / 2 - 1, 16, 1)
  d('#2a1830', w / 2 - 6, 35, 12, h - 46)
  d(ink, 1, h - 5, w - 2, 5)
}
// Its weight swings although nobody has wound it.
const swing = (it, b, w, t) => {
  const x = it.x + Math.round(3 * Math.sin(t * 3.14))
  b.d('#a5743c', x, it.y - 44, 1, 18)
  b.disk('#ffcc87', x, it.y - 24, 3)
}
const carpet = ({ d, disk }, w, h) => {
  d(ink, 8, h - 17, w - 16, 17)
  for (let x = 9; x < w - 9; x++)
    d(x % 14 < 5 ? '#c57351' : x % 14 < 7 ? peach : '#7a4260', x, h - 16, 1, 15)
  d('#d4825f', 9, h - 16, w - 18, 1)
  disk(ink, 9, h - 9, 7, 9)
  disk('#a85c50', 9, h - 9, 5, 7)
  disk(ink, 9, h - 9, 3, 4)
  // Across it lies the pike, stuffed, and not pleased.
  for (let x = 16; x < w - 4; x++) {
    const n = (x - 16) / (w - 20)
    const half = Math.round(
      n < 0.84 ? 6 * Math.sin(Math.PI * Math.min(1, n * 1.1 + 0.06)) + 1 : 2 + (n - 0.84) * 30,
    )
    d(ink, x, h - 24 - half, 1, 2 * half + 1)
    d(n < 0.84 && x % 5 === 0 ? '#c9e0b8' : '#5d8a5e', x, h - 23 - half, 1, 2 * half - 1)
  }
  disk(cream, 25, h - 25, 2)
}
const seat = ({ d }, w, h) => {
  d(ink, 1, 0, 6, h)
  d('#a85c50', 2, 1, 4, h - 1)
  plank(d, ink, 1, h - 16, w - 2, 4, ['#ffcc87', '#a85c50'])
  d(ink, w - 6, h - 12, 4, 12)
}

export const baggage = [
  set(294, 18, 50, 46, tuba),
  set(308, 18, 84, 40, carpet, { top: [17, 8], dx: 0 }),
  set(315, 34, 38, 82, clock, { live: swing, dx: 4 }),
  set(293, 28, 26, 32, seat, { top: [16, 1], dx: 0 }),
]
