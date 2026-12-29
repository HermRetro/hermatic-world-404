// Keep the gleam legible against both snow and a dark bank. Its
// little four-point shape is still there on the quiet part of the beat.
import { cream, ink } from './brush.js'

export function gleam({ d }, x, y, t) {
  const r = t % 3.2 < 0.55 ? 4 : 2
  d(ink, x - 1, y - r - 1, 3, 2 * r + 3)
  d(ink, x - r - 1, y - 1, 2 * r + 3, 3)
  d(cream, x, y - r, 1, 2 * r + 1)
  d(cream, x - r, y, 2 * r + 1)
  d('#fff', x, y)
}

// A small orange leaf is pinned to the forester's bundle.
export function beech({ d }, x, y) {
  d('#632c41', x - 4, y + 1, 9, 2)
  d('#eb7345', x - 3, y, 7, 2)
  d('#ffb65e', x - 2, y - 1, 4)
  d('#ffc874', x - 2, y, 2)
  d('#a24841', x + 2, y - 2, 1, 3)
}

export function badge({ d }, x, y) {
  d(ink, x - 3, y - 2, 7, 5)
  d('#f7a35e', x - 2, y - 1, 5, 3)
  d(cream, x - 1, y - 1, 3)
  d(ink, x, y)
}
