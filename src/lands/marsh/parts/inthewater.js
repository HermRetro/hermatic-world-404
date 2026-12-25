import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'

// The house that is only in the water. Nothing stands over the pond and nothing holds anybody up there; but
// the water shows four stilts, a door with stars on it, a stair of four steps and two windows with light in
// them. As soon as the house is let in, the water has the real one to show.
const [wide, tall] = [24 * 16, 11 * 16]
const cloth = { body: '#694459', light: '#9f514b', shade: '#4e2c4a', edge: '#ffcc87' }

function front(b, w, h) {
  // Counted in squares from column 87 on, the lowest row ends at the water.
  const X = (col) => (col - 87) * 16
  const Y = (row) => h - (30 - row) * 16
  // Four stilts, crossed in pairs.
  for (const col of [93, 97, 104, 108]) {
    b.d(ink, X(col) - 1, Y(24), 9, h)
    b.d('#6d6262', X(col), Y(24), 7, h)
    b.d('#c9b48c', X(col), Y(24), 1, h)
  }
  for (const [from, to] of [
    [93, 97],
    [104, 108],
  ])
    for (const [a, z] of [
      [25, 29.5],
      [29.5, 25],
    ])
      b.line('#4a4450', X(from) + 3, Y(a), X(to) + 3, Y(z), 3)
  // Its wall, boards on end, and the floor it stands on.
  b.d(ink, X(92) - 1, Y(19), 18 * 16 + 2, 5 * 16)
  for (let u = 0; u < 18 * 16; u += 8) {
    b.d(u % 24 ? cloth.body : cloth.shade, X(92) + u, Y(19), 7, 5 * 16)
    b.d(cloth.light, X(92) + u, Y(19), 1, 5 * 16)
  }
  b.d(ink, X(91) - 1, Y(24) - 1, 20 * 16 + 2, 9)
  b.d(cloth.light, X(91), Y(24), 20 * 16, 6)
  b.d(cloth.edge, X(91), Y(24), 20 * 16, 1)
  // The door, and the stars somebody has painted on it.
  b.d(ink, X(93) - 2, Y(21) - 6, 36, 55)
  b.d('#28394c', X(93), Y(21) - 4, 32, 52)
  b.d('#3b4d63', X(93), Y(21) - 4, 2, 52)
  for (const [u, v] of [
    [8, 4],
    [21, 9],
    [13, 19],
    [25, 25],
    [6, 33],
  ]) {
    b.d('#ffcc87', X(93) + u - 1, Y(21) + v, 3, 1)
    b.d('#fff3bb', X(93) + u, Y(21) + v - 1, 1, 3)
  }
  b.d('#ffcc87', X(93) + 27, Y(21) + 22, 3, 3)
  // Two windows of different size, like a face that does not mind.
  for (const [col, row, w0, h0] of [
    [97, 22, 30, 28],
    [102, 21.5, 52, 36],
  ]) {
    const [x, y] = [X(col), Y(row)]
    b.d(ink, x - 4, y - 4, w0 + 8, h0 + 8)
    b.d('#c9b48c', x - 3, y - 3, w0 + 6, h0 + 6)
    b.d('#ffcc87', x, y, w0, h0)
    b.d('#fff3bb', x + 3, y + 3, w0 - 14, h0 - 14)
    b.d('#9f514b', x + (w0 >> 1) - 1, y, 2, h0)
    b.d('#9f514b', x, y + (h0 >> 1) - 1, w0, 2)
  }
  // Steps from the boards up to the door.
  for (let n = 0; n < 4; n++) {
    const [x, y] = [X(88 + n), Y(27 - n)]
    b.d(ink, x - 1, y - 1, 18, 8)
    b.d('#6d6262', x, y, 16, 6)
    b.d('#c9b48c', x, y, 16, 1)
    b.d('#4a4450', x + 12, y + 7, 3, 22 - n)
  }
}
const drawing = still(wide, tall, front)

// The light in its windows lies on the water, turned over like all the rest.
const lit = [
  [11, 37, 30],
  [17, 37, 46],
]
const kind = {
  over(it, { ctx }) {
    if (it.land.kept.house) return
    for (const [col, row, radius] of lit)
      emit(ctx, it.x - wide / 2 + col * 16, it.y + (row - 30) * 16, radius, '#ffcc87', 0.55)
  },
}

/** Set down with its upper left corner at column 87; `y` is the surface of the water. */
export const inTheWater = (x, y) => ({
  id: 'in-the-water',
  kind,
  free: true,
  x: x + wide / 2,
  y,
  w: wide,
  h: tall,
  twin: (it, b) => it.land.kept.house || drawing(b.ctx, it.x, it.y),
})
