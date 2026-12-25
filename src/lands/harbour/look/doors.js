import { ink } from '../../../art/brush.js'

// Three storeys of front doors in the Row, none higher than her knee. Every one has been painted by whoever lives
// behind it.
const paints = [
  ['#2f7f97', '#6fa9bd'],
  ['#7a3344', '#b5533f'],
  ['#4a5478', '#8d93ab'],
  ['#2f6f73', '#63a68e'],
  ['#9f514b', '#ed965b'],
]

const door = (n) => (b, x, y) => {
  const foot = y + 16
  const tall = 15 + (n % 3) * 2
  const [tone, lit] = paints[n % paints.length]
  // Round at the top: a dark frame, and the painted leaf in it.
  for (const [grow, color] of /** @type {[number, string][]} */ ([
    [1, ink],
    [0, tone],
  ]))
    for (let v = -grow; v < tall; v++) {
      const half = (v < 1 - grow ? 3 : v < 2 - grow ? 5 : 6) + grow
      b.d(color, x - half, foot - tall + v, 2 * half, 1)
    }
  b.d(lit, x - 5, foot - tall + 2, 1, tall - 2)
  b.d(ink, x, foot - tall + 10, 1, tall - 10)
  b.d('#1b2344', x - 1, foot - tall + 4, 3, 3)
  if (n % 3 !== 1) b.d('#ffcc87', x - 1, foot - tall + 4, 3, 3)
  b.d('#ffcc87', x + 3, foot - 6, 1, 1)
  b.d('#6d3945', x - 7, foot - 1, 14, 1)
  // What stands beside it: a boot, a broom, a pot, a bottle for the milk.
  if (n % 4 === 0) {
    b.d('#452b3e', x + 9, foot - 5, 3, 5)
    b.d('#452b3e', x + 9, foot - 2, 5, 2)
  } else if (n % 4 === 1) {
    b.d('#8a5a4c', x + 9, foot - 13, 1, 12)
    b.d('#d48a59', x + 8, foot - 4, 3, 4)
  } else if (n % 4 === 2) {
    b.d('#9f514b', x + 8, foot - 4, 5, 4)
    b.d('#63a68e', x + 9, foot - 8, 1, 4)
    b.d('#e17c50', x + 11, foot - 7, 2, 2)
  } else b.d('#b9d3cf', x + 9, foot - 5, 3, 5)
}

/** Every door by its square: the ledges of the bunks and the floor, from below to above. */
export const doors = [
  ...[45, 48, 51, 54].map((col) => [col, 36]),
  ...[45, 48].map((col) => [col, 32]),
  ...[53, 56].map((col) => [col, 29]),
  ...[47, 50].map((col) => [col, 26]),
].map((at, n) => ({ at, draw: door(n) }))
