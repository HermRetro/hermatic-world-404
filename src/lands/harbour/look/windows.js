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

export const windows = [
  { at: [22, 52], draw: frame(2, 2) },
  { at: [30, 52], draw: frame(2, 2) },
  { at: [38, 53], draw: frame(2, 2) },
  { at: [88, 14], draw: frame(2, 1, false) },
  { at: [90, 8], draw: frame(2, 2) },
  { at: [135, 61], draw: round },
]
