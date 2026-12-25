import { ink, peach, plum, rose } from './brush.js'

// Only the free ends of walkable boards have a shoe. The top keeps the
// local colour of the tread, even on the iron stairs under the water.
export function shoe(d, x, y, side, rim) {
  const u = x + (side < 0 ? -7 : 2)
  d(ink, u, y + 1, 5, 6)
  d(plum, u + 1, y + 2, 3, 4)
  d(rim, u, y, 5, 2)
  d(rim, u + 2, y + 3)
}

// The bright turns are handholds. A stay holding a board has none.
export function grip(d, x, y) {
  d(ink, x - 4, y, 8, 6)
  d(rose, x - 3, y + 1, 6, 4)
  d(peach, x - 3, y + 1, 5, 2)
  d('#fff1bd', x - 2, y + 1, 2)
}

export function ropeEnd(d, x, y) {
  grip(d, x, y - 8)
  for (const dx of [-3, 0, 3]) {
    d(ink, x + dx - 1, y - 2, 3, 5)
    d(peach, x + dx, y - 2, 1, dx ? 3 : 5)
  }
}
