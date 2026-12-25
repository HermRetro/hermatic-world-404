import { ink } from '../../../art/brush.js'
import { body, face, light } from './timber.js'

// Frames around what is open in a wall, so that it was meant to be: a sill, a lintel, two bars. Columns and rows of
// the land, the upper left square of the opening.
const frame =
  (cols, rows, sill = true) =>
  (b, x, y) => {
    const [left, wide, tall] = [x - 8, cols * 16, rows * 16]
    const bar = (X, Y, w, h) => {
      b.d(ink, X - 1, Y - 1, w + 2, h + 2)
      b.d(body, X, Y, w, h)
      b.d(face, X, Y, w, Math.max(1, h - 2))
      b.d(light, X, Y, w, 1)
    }
    if (tall > 16) bar(left, y + tall / 2 - 1, wide, 2)
    b.d(ink, left + wide / 2 - 2, y, 4, tall)
    b.d(face, left + wide / 2 - 1, y, 2, tall)
    bar(left - 9, y - 6, wide + 18, 5)
    if (sill) bar(left - 11, y + tall, wide + 22, 5)
  }

// The room of the bell looks east through a ship's window, one square across.
function round(b, x, y) {
  const cy = y + 8
  for (let n = 0; n < 96; n++) {
    const a = (n * Math.PI) / 48
    const [u, v] = [Math.cos(a), Math.sin(a)]
    for (const [r, tone] of [
      [11, ink],
      [9, '#7a4a3c'],
      [8, v < -0.3 ? '#ffcc87' : '#c9744c'],
    ])
      b.d(tone, x + u * Number(r) - 1, cy + v * Number(r) - 1, 3, 3)
  }
  for (const [u, v] of [
    [-1, -1],
    [1, -1],
    [1, 1],
    [-1, 1],
  ])
    b.d('#ffcc87', x + u * 6, cy + v * 6, 2, 2)
}

// How high a hull lay in the dock: strokes of lime up the pillar, every fifth one long, and iron rings to tie it to.
function depth(b, x, y) {
  for (let n = 0; n < 30; n++) {
    const wide = n % 5 ? 9 : 20
    b.d('#6a7397', x - 24, y + n * 9, wide, 3)
    b.d(n % 5 ? '#8b93ab' : '#b9bdc4', x - 24, y + n * 9, wide - 2, 2)
  }
  for (const v of [46, 190]) {
    b.disk(ink, x + 22, y + v + 6, 9, 10)
    b.disk('#4b6188', x + 22, y + v + 6, 8, 9)
    b.disk('#202b52', x + 22, y + v + 6, 5, 6)
    b.d(ink, x + 17, y + v - 7, 11, 8)
    b.d('#7288a8', x + 18, y + v - 6, 9, 6)
  }
}

export const windows = [
  { at: [22, 52], draw: frame(2, 2) },
  { at: [30, 52], draw: frame(2, 2) },
  { at: [38, 53], draw: frame(2, 2) },
  { at: [88, 14], draw: frame(2, 1, false) },
  { at: [90, 8], draw: frame(2, 2) },
  { at: [135, 61], draw: round },
  { at: [265, 40], draw: depth },
]
