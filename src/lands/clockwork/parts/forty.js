import { speck } from '../../kit/paint/raster.js'
import { still } from '../../kit/paint/decor.js'

// Mott's wall: forty clocks of every kind, and one opinion. They show the hour of the great clock, and whatever
// swings in them swings with it.
const R = Math.round
const ink = '#17101c'
const [cols, rows] = [10, 4]
const [across, down] = [21, 31]
const [wide, tall] = [cols * across + 14, rows * down + 14]
const woods = [
  ['#4a2836', '#8a4d45', '#d98a52'],
  ['#3a2030', '#6b4238', '#b8754a'],
  ['#2f2a3c', '#605878', '#a9a2c0'],
  ['#1f4a4a', '#2f6d63', '#4fa088'],
  ['#54303d', '#9f514b', '#ed965b'],
]
const clocks = Array.from({ length: cols * rows }, (_, n) => {
  const [col, row] = [n % cols, Math.floor(n / cols)]
  const dice = (k) => speck(col, row, 80 + k)
  return {
    x: 7 + (col + 0.5) * across + (dice(1) - 0.5) * 6,
    y: 7 + (row + 0.36) * down + (dice(2) - 0.5) * 5,
    sort: Math.floor(dice(3) * 5),
    r: 5 + Math.floor(dice(4) * 4),
    wood: woods[Math.floor(dice(5) * woods.length)],
  }
})

const wall = still(wide, tall, ({ d, disk }) => {
  // Boards, with a frame.
  d(ink, 0, 0, wide, tall)
  for (let x = 2; x < wide - 2; x += 16) {
    d('#3d2630', x, 2, 15, tall - 4)
    d('#4a2f36', x, 2, 2, tall - 4)
  }
  for (const y of [0, tall - 6]) {
    d('#6b4238', 0, y, wide, 5)
    d('#c57351', 0, y, wide, 1)
  }
  for (const { x, y, sort, r, wood } of clocks) {
    const [shade, face, light] = wood
    if (sort === 1) {
      // One with a gable, and a small door for somebody.
      for (let v = 0; v < 8; v++) d(ink, x - 2 - v * 1.4, y - r - 9 + v, 4 + v * 2.8, 1)
      for (let v = 1; v < 8; v++) d(light, x - 1 - v * 1.2, y - r - 8 + v, 2 + v * 2.4, 1)
      d(ink, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 6)
      d(face, x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 4)
      d(ink, x - 1, y - r - 5, 3, 3)
    } else if (sort === 2) {
      // A tall one.
      d(ink, x - r - 1, y - r - 3, 2 * r + 2, 2 * r + 20)
      d(face, x - r, y - r - 2, 2 * r, 2 * r + 18)
      d(light, x - r, y - r - 2, 2 * r, 1)
      d(shade, x - r + 2, y + r + 2, 2 * r - 4, 12)
    } else if (sort === 3) {
      d(ink, x - r - 2, y - r - 2, 2 * r + 4, 2 * r + 4)
      d(face, x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2)
      d(light, x - r - 1, y - r - 1, 2 * r + 2, 1)
    } else {
      disk(ink, x, y, r + 3)
      disk(face, x, y, r + 2)
      disk(light, x - 1, y - 1, r + 1)
    }
    disk(ink, x, y, r)
    disk('#f2e3c4', x, y, r - 1)
    d('#fff6dc', x - r + 2, y - r + 3, r, 2)
  }
})

const hand = (b, x, y, turn, long) => {
  const [u, v] = [Math.sin(turn * 2 * Math.PI), -Math.cos(turn * 2 * Math.PI)]
  for (let n = 0; n <= long; n++) b.d(ink, R(x + u * n), R(y + v * n), 1, 1)
}

const kind = {
  layer: -4,
  paint(it, b, w) {
    const [left, top] = [R(it.x - wide / 2), R(it.y - tall)]
    for (const u of [4, wide - 12]) {
      b.d(ink, left + u, top + tall - 2, 9, 26)
      b.d('#6b4238', left + u + 1, top + tall - 2, 7, 26)
      b.d('#b8754a', left + u + 1, top + tall - 2, 1, 26)
    }
    wall(b.ctx, left + wide / 2, top + tall)
    const now = w.sky.clock()
    const swing = w.reduced ? 0 : R(3 * Math.sin(w.time * Math.PI))
    for (const { x, y, sort, r } of clocks) {
      const [u, v] = [R(left + x), R(top + y)]
      hand(b, u, v, now / 12, r - 4)
      hand(b, u, v, now % 1, r - 2)
      if (sort !== 1 && sort !== 2) continue
      const foot = v + r + (sort === 1 ? 10 : 9)
      b.line(ink, u, v + r + 3, u + swing, foot, 1)
      b.d('#ffcc87', u + swing - 1, foot - 1, 3, 3)
    }
  },
}

export const forty = (more) => ({ kind, w: wide, h: tall, free: true, ...more })
