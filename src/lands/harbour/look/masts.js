import { ink } from '../../../art/brush.js'
import { pinned, words } from './flags.js'
import { beam, pole } from './timber.js'

// The signal masts. Each has a yard, an empty line that waits for a sentence, and a board at its foot with the ten
// words on their pegs. In West End the pegs are bare.
const R = Math.round
const iron = '#6b7ba6'

function board(b, x, foot, bare) {
  const [left, top] = [x - 19, foot - 76]
  b.d(ink, left, top, 38, 62)
  b.d('#6d3945', left + 1, top + 1, 36, 60)
  b.d('#9f514b', left + 1, top + 1, 36, 2)
  b.d('#ffcc87', left + 1, top + 1, 36, 1)
  for (const [n, word] of words.entries()) {
    const [u, v] = [left + 3 + (n % 2) * 18, top + 5 + Math.floor(n / 2) * 11]
    b.d('#41234b', u - 1, v - 1, 16, 10)
    b.d('#ffcc87', u + 6, v - 1, 2, 2)
    if (!bare) pinned(b, word, u, v)
  }
}

/** `tall` in squares, `yard` how far its arms reach in pixels, `thick` its pole, `left` how far out its left shroud ends. */
const mast =
  (tall, { yard = 30, thick = 6, bare = false, shrouds = true, left = yard + 12 } = {}) =>
  (b, x, y) => {
    const foot = y + 16
    const head = foot - tall * 16
    if (shrouds)
      for (const side of [-1, 1]) {
        const out = side < 0 ? left : yard + 12
        b.line('#452b3e', x + side * out, foot, x + side * 3, head + 18, 2)
        b.line('#8a5a4c', x + side * out, foot, x + side * 3, head + 18, 1)
      }
    pole(b, x - R(thick / 2), head, foot + 2, thick)
    beam(b, x - yard, head + 12, x + yard, head + 12, 3)
    for (const side of [-1, 1]) {
      b.line('#8a5a4c', x + side * yard, head + 12, x, head - 1, 1)
      b.d(ink, x + side * yard - 2, head + 15, 5, 5)
      b.d(iron, x + side * yard - 1, head + 16, 3, 3)
    }
    // A gilded knob, and at each arm the bare line down to its cleat: hers, and the one of the small flags.
    b.disk(ink, x, head - 4, 4)
    b.disk('#c57351', x, head - 4, 3)
    b.d('#ffcc87', x - 2, head - 6, 2, 2)
    for (const side of bare ? [1] : [-1, 1]) {
      const arm = x + side * yard
      b.d('#d48a59', arm, head + 20, 1, foot - head - 30)
      b.d('#8a5a4c', arm - side * 3, head + 20, 1, foot - head - 30)
      b.d(ink, arm - 4 - side, foot - 12, 9, 4)
      b.d(iron, arm - 3 - side, foot - 11, 7, 2)
    }
    board(b, x, foot, bare)
  }

// A stump that broke off long ago: the Lee needs no mast, a washing line does as well there.
function stump(b, x, y) {
  pole(b, x - 4, y - 18, y + 18, 8)
  for (const [u, v] of [
    [-3, 7],
    [0, 11],
    [3, 5],
  ])
    b.d('#c57351', x + u, y - 18 - v, 2, v)
}

/** Where they stand, by column and row of the land. */
export const masts = [
  { at: [24, 32], draw: mast(9, { bare: true }) },
  { at: [66, 36], draw: mast(10, { left: 21 }) },
  { at: [91, 55], draw: stump },
  { at: [106, 17], draw: mast(13, { shrouds: false }) },
  { at: [153, 21], draw: mast(13, { shrouds: false }) },
  { at: [170, 39], draw: mast(8, { shrouds: false }) },
  { at: [218, 11], draw: mast(11, { thick: 12, yard: 44 }) },
  { at: [226, 33], draw: mast(23, { thick: 8, yard: 44 }) },
  { at: [236, 51], draw: mast(7, { shrouds: false }) },
]
