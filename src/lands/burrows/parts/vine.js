import { ink } from '../../../art/brush.js'

const R = Math.round

/** A vine between two heights, `from` where it comes out of the earth or a mouth and `to` where it ends. */
export function vine(b, x, from, to, w, { folds = false, tip = 0 } = {}) {
  const way = Math.sign(to - from) || -1
  const long = Math.abs(to - from)
  const bend = (n) => R(2.2 * Math.sin(n * 0.09) + 0.8 * Math.sin(n * 0.23))
  for (let n = 0; n < long; n++) b.d(ink, x + bend(n) - 2, from + way * n, 5, 1)
  for (let n = 0; n < long; n++) {
    const u = R(x) + bend(n)
    b.d('#56685a', u - 1, from + way * n, 3, 1)
    b.d(n % 9 < 2 ? '#dcd58c' : '#7d8a63', u - 1, from + way * n, 1, 1)
  }
  // Leaves by turns to the left and to the right, smaller towards the tip.
  for (let n = 9; n < long - 3; n += 13) {
    const side = (n % 2 ? 1 : -1) * (Math.sin(n) > -0.6 ? 1 : -1)
    const near = Math.min(1, (long - n) / 40)
    leaf(b, R(x) + bend(n), R(from + way * n), side, near > 0.6 ? 7 : 5, w)
    if (n % 52 === 9) pod(b, R(x) + bend(n) - side * 5, R(from + way * n))
  }
  if (long < 6) return
  const [u, v] = [R(x) + bend(long), R(to)]
  if (folds) {
    // No way up: it lays its leaves over its head.
    for (const side of [-1, 1]) leaf(b, u, v + 3, side, 8, w, 1)
    return
  }
  // Its last tendril, no thicker than a string, with a curl.
  for (let n = 0; n < tip; n++) {
    const bow = R(3 * Math.sin((n / tip) * 5) * (n / tip))
    b.d(ink, u - 1 + bow, v - n, 4, 1)
    b.d('#b3ab70', u + bow, v - n, 2, 1)
  }
  if (tip) {
    for (const [a, o] of [[-2, -1], [-1, -3], [1, -3], [2, -1], [1, 1]]) b.d('#dcd58c', u - 2 + a, v - tip + o, 2, 2) // prettier-ignore
    return
  }
  b.d('#b3ab70', u - 1, v - (way < 0 ? 3 : -1), 2, 3)
  b.d('#dcd58c', u + 1, v - (way < 0 ? 4 : -3), 2, 2)
}

function leaf(b, x, y, side, long, w, droop = 0) {
  const sways = w.reduced ? 0 : Math.round(Math.sin(w.time * 0.9 + y * 0.07) * 0.6)
  for (let n = 1; n <= long; n++) {
    const half = n < long / 2 ? Math.min(2, n) : Math.min(2, long - n)
    const v = y + sways + R((droop ? n * 0.6 : Math.abs(n - long * 0.4) * 0.3) * 1)
    b.d(ink, x + side * (n + 1), v - half - 1, 1, 2 * half + 3)
    b.d('#7d8a63', x + side * (n + 1), v - half, 1, 2 * half + 1)
    b.d('#b3ab70', x + side * (n + 1), v - half, 1, Math.max(1, half))
  }
}

function pod(b, x, y) {
  b.d(ink, x - 2, y, 5, 10)
  b.d('#9f514b', x - 1, y + 1, 3, 8)
  b.d('#c57351', x - 1, y + 1, 1, 8)
  for (const v of [2, 5]) b.d('#fff3bb', x, y + v, 1, 2)
}

// What is left of a vine that went into a root: it hangs out of the other mouth. `bed` has it, `end` is the mouth.
const kind = {
  always: true,
  layer: -1,
  // It climbs a little over the lip first, so that she gets from it onto what is above.
  rope: ({ bed, x, y }) => (bed.tail > 1.5 ? [x, y - 24, y + 8 + bed.tail * 16] : null),
  paint({ bed, end, x, y }, b, w) {
    if (!bed.tail) return
    const out = end.out ?? 0
    if (out) {
      // Over the lip and up along the rock with one arm, down with the rest.
      for (let n = 0; n < 9; n++) {
        b.d(ink, end.u + out * n - 1, y - 3 + (n > 5 ? 1 : 0), 2, 5)
        b.d('#7d8a63', end.u + out * n, y - 2 + (n > 5 ? 1 : 0), 1, 3)
      }
      if (bed.tail > 3) vine(b, x, y, y - 24, w)
    }
    vine(b, x, y, y + 8 + bed.tail * 16, w)
  },
}
export const hanging = { kind, w: 16, h: 40 }
