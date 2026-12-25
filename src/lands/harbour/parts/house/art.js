import { ink } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'

const R = Math.round
const [deep, body, face, rim] = ['#41234b', '#6d3945', '#9f514b', '#ffcc87']

/** What stands in the room: a stove, two chairs back to back with a table between them, a dial that points at tea. */
export const parlour = still(212, 128, (b, w, h) => {
  const x = w / 2
  const foot = h
  const slab = (X, Y, W, H, tone, lit) => {
    b.d(ink, X - 1, Y - 1, W + 2, H + 2)
    b.d(tone, X, Y, W, H)
    if (lit) b.d(lit, X, Y, W, 1)
  }
  // A dresser with cups, all with their handles to the left on the left and to the right on the right.
  slab(x + 26, foot - 74, 46, 4, face, rim)
  for (const u of [30, 39, 54, 63]) {
    b.d(ink, x + u - 1, foot - 82, 8, 8)
    b.d(u < 50 ? '#cfc6b4' : '#6fa9bd', x + u, foot - 81, 6, 6)
    b.d(ink, x + u + (u < 50 ? -3 : 7), foot - 80, 2, 3)
  }
  // The barometer. Its hand has only two ways to go.
  b.disk(ink, x - 2, foot - 88, 13)
  b.disk('#c57351', x - 2, foot - 88, 12)
  b.disk('#ead9b4', x - 2, foot - 88, 9)
  for (let n = 0; n < 7; n++) {
    const a = Math.PI + (n * Math.PI) / 6
    b.d(ink, x - 2 + Math.cos(a) * 7, foot - 88 + Math.sin(a) * 7, 2, 2)
  }
  // Table, and the chairs that look away from each other.
  slab(x - 24, foot - 26, 48, 4, face, rim)
  for (const u of [-19, 15]) slab(x + u, foot - 21, 4, 21, body)
  for (const way of [-1, 1]) {
    const at = x + way * 40
    slab(at - 8, foot - 16, 16, 3, face, rim)
    slab(at - 7, foot - 12, 2, 12, body)
    slab(at + 5, foot - 12, 2, 12, body)
    slab(at + (way < 0 ? 6 : -8), foot - 38, 2, 22, body)
    slab(at + (way < 0 ? 5 : -8), foot - 38, 3, 9, face, rim)
  }
  // Two mats, one letter each, for whoever may read them.
  for (const [u, tone] of /** @type {[number, string][]} */ ([
    [-78, '#c57351'],
    [58, '#2f7f97'],
  ])) {
    b.d(ink, x + u - 1, foot - 3, 24, 3)
    b.d(tone, x + u, foot - 2, 22, 2)
    for (let n = 0; n < 5; n++) b.d(rim, x + u + 2 + n * 4, foot - 2, 1, 1)
  }
})

export const stove = still(34, 126, (b, w, h) => {
  const x = w / 2
  b.d(ink, x - 13, h - 27, 26, 25)
  b.d('#39405f', x - 12, h - 26, 24, 23)
  b.d('#6b7ba6', x - 12, h - 26, 24, 2)
  b.d(ink, x - 8, h - 18, 16, 10)
  b.d('#c57351', x - 7, h - 17, 14, 8)
  b.d('#ffcc87', x - 5, h - 13, 10, 4)
  for (const u of [-11, 8]) b.d(ink, x + u, h - 3, 4, 3)
  // Its pipe goes up and away.
  b.d(ink, x + 6, 0, 7, h - 27)
  b.d('#39405f', x + 7, 0, 5, h - 27)
  b.d('#6b7ba6', x + 7, 0, 1, h - 27)
})

/** A kettle whose foot is at `x`, `y`. Its lid lifts by `lift`. */
export function kettle(b, x, y, lift) {
  b.d(ink, x - 8, y - 10, 15, 10)
  b.d('#c57351', x - 7, y - 9, 13, 8)
  b.d(rim, x - 6, y - 9, 6, 2)
  b.d(body, x + 2, y - 8, 4, 7)
  b.d(ink, x + 6, y - 9, 5, 3)
  b.d(ink, x + 9, y - 12, 3, 5)
  b.d(ink, x - 6, y - 12 - lift, 11, 3)
  b.d(rim, x - 5, y - 11 - lift, 9, 1)
  b.d(ink, x - 2, y - 14 - lift, 3, 3)
  b.d(ink, x - 7, y - 18, 1, 8)
  b.d(ink, x + 5, y - 18, 1, 8)
  b.d(ink, x - 7, y - 19, 13, 2)
}

/** A window with two shutters of blue slats, `shut` from 0 to 1; warm light behind it. */
export function window(b, x, y, shut) {
  b.d(ink, x - 12, y - 1, 25, 34)
  b.d(shut > 0.9 ? '#1b2344' : '#33406b', x - 11, y, 23, 32)
  b.d('#7a83b4', x - 11, y, 23, 3)
  b.d(rim, x, y, 1, 32)
  b.d(rim, x - 11, y + 15, 23, 1)
  const wide = R(3 + 8 * shut)
  for (const way of [-1, 1]) {
    const left = way < 0 ? x - 12 - 11 + wide : x + 13 - wide + 10 - 9
    const from = way < 0 ? left : x + 13 - R(11 * shut)
    b.d(ink, from - 1, y - 1, 12, 34)
    b.d('#2f7f97', from, y, 10, 32)
    for (let v = 2; v < 31; v += 4) b.d('#1c3560', from + 1, y + v, 8, 1)
    b.d('#6fa9bd', from, y, 10, 1)
  }
  b.d(ink, x - 14, y + 32, 29, 4)
  b.d(face, x - 13, y + 33, 27, 2)
}

/** A flowerpot on two strings. */
export function pot(b, x, top, long, swing, bloom) {
  const X = R(x + swing)
  const y = top + long
  for (const u of [-5, 5]) b.line('#d48a59', x + u * 0.4, top, X + u, y, 1)
  b.d(ink, X - 6, y - 1, 13, 4)
  b.d('#c57351', X - 5, y, 11, 2)
  b.d(ink, X - 5, y + 3, 11, 7)
  b.d(face, X - 4, y + 3, 9, 6)
  for (const [u, v] of [
    [-3, 4],
    [0, 7],
    [3, 5],
  ]) {
    b.d('#336a54', X + u, y - v, 1, v)
    b.d(bloom ? '#ffcc87' : '#5b9a6b', X + u - 1, y - v - 2, 3, 3)
    if (bloom) b.d('#e17c50', X + u, y - v - 1, 1, 1)
  }
}

/** A pulley on the cable and the two ropes from it down to a corner of the roof. */
export function hanger(b, x, cable, y) {
  b.line(ink, x, cable + 4, x, y, 4)
  b.line('#d48a59', x, cable + 4, x, y, 2)
  b.disk(ink, x, cable - 1, 8, 8)
  b.disk('#6b7ba6', x, cable - 1, 6, 6)
  b.disk('#a9b6cf', x - 1, cable - 2, 3, 3)
  b.d(ink, x - 1, cable - 2, 3, 3)
  b.d(ink, x - 4, y - 4, 9, 7)
  b.d(deep, x - 3, y - 3, 7, 5)
}
