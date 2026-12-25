import { ink } from '../../../art/brush.js'
import { rest } from '../../kit/parts/loads/rest.js'
import { decor, still } from '../../kit/paint/decor.js'
import { hangs } from './bough.js'

// What bees have built: the old hive that leans into the draught, the knot in Old Hollow they move to, and the comb
// that keeps a bough down for good.
const R = Math.round
const straw = ['#7a3f45', '#c57351', '#efa855', '#ffcc87']

const skep = decor({
  w: 52,
  h: 56,
  // Behind the square hole in it, which lies on -4.
  layer: -5,
  paint(b, w, h) {
    // A stool with three legs, one of them on a wedge.
    b.d(ink, 1, h - 16, 50, 6)
    b.d('#9f514b', 2, h - 15, 48, 4)
    b.d('#d48a59', 2, h - 15, 48, 1)
    for (const x of [5, 25, 43]) {
      b.d(ink, x - 1, h - 11, 6, 11)
      b.d('#6d3945', x, h - 11, 4, 11)
      b.d('#c57351', x, h - 11, 1, 11)
    }
    // Rings of straw, each a little farther to the side: it has given way to the wind for years.
    for (let n = 0; n < 9; n++) {
      const half = [21, 22, 22, 21, 20, 18, 15, 11, 6][n]
      const x = 26 - R(n * 0.9)
      const y = h - 20 - n * 4
      b.d(ink, x - half - 1, y - 1, half * 2 + 2, 6)
      b.d(straw[1], x - half, y, half * 2, 4)
      b.d(straw[2], x - half, y, R(half * 1.3), 2)
      b.d(straw[3], x - half, y, R(half * 0.7), 1)
      b.d(straw[0], x - half, y + 3, half * 2, 1)
      for (let u = -half + 3; u < half; u += 6) b.d(straw[0], x + u, y, 1, 3)
    }
    b.d(ink, 15, h - 57, 8, 3)
    b.d(straw[2], 16, h - 56, 6, 2)
  },
})
export const hive = (more = {}) => ({ kind: skep, w: 52, h: 56, ...more })

// A burl on the trunk with a slit in it. Bees live in it afterwards, and wax shines round its rim.
const burl = still(58, 62, (b, w, h) => {
  b.disk(ink, 27, 32, 26, 29)
  b.disk('#41463a', 27, 32, 25, 28)
  b.disk('#5b5f45', 25, 30, 22, 24)
  b.disk('#7d7d4e', 22, 26, 15, 15)
  b.disk('#5b5f45', 25, 30, 14, 15)
  for (const [x, y, wide] of [[6, 20, 9], [40, 18, 8], [9, 45, 10], [38, 47, 7], [20, 7, 12]]) b.d('#2e3630', x, y, wide, 1)
  b.disk(ink, 28, 31, 13, 16)
  b.disk('#17122b', 28, 32, 11, 14)
  // Worn smooth below, where a box would stand.
  b.d(ink, 14, 45, 30, 5)
  b.d('#9a9a5e', 15, 46, 28, 2)
  b.d('#ffe59a', 15, 46, 12, 1)
}) // prettier-ignore

function wax(b, x, y, t) {
  for (const [u, v, tall] of [[-11, -20, 7], [-7, -26, 9], [-2, -28, 12], [4, -27, 8], [9, -21, 11]]) {
    b.d('#c57351', x + u, y + v, 4, tall + 1)
    b.d('#efa855', x + u, y + v, 3, tall)
    b.d('#fff3bb', x + u, y + v, 1, 3)
  }
  const drop = (t * 0.35) % 1
  if (drop < 0.5) b.d('#ffcc87', x + 10, y - 9 + R(drop * 12), 2, 3)
} // prettier-ignore

/** The knot takes the queen's box, for good, and sets `sets`. */
export function knot(more) {
  const spec = rest({ takes: 'queen', keep: true, look: 'niche', ...more })
  return {
    ...spec,
    takesQueen: true,
    kind: {
      ...spec.kind,
      layer: -1,
      seat: (it) => [R(it.x) + 1, R(it.y) - 15],
      paint(it, b, w, t) {
        burl(b.ctx, R(it.x), R(it.y) + 2)
        if (it.has) return wax(b, R(it.x), R(it.y) - 2, w.reduced ? 0 : t)
        // The hollow is just as wide as something that is missing in it.
        for (const u of [-8, 7]) b.d('#7d7d4e', R(it.x) + u, R(it.y) - 28, 1, 13)
        b.d('#7d7d4e', R(it.x) - 8, R(it.y) - 29, 16, 1)
      },
    },
  }
}

// Three tongues of comb, each as wide as the leaves above let it be, and the wax already drips.
const cells = still(76, 62, (b) => {
  for (const [x, wide, tall] of [[16, 11, 34], [60, 10, 27], [37, 15, 54]]) {
    const half = (v) => R(wide * Math.sqrt(Math.max(0, 1 - (v / tall) ** 2.4)))
    for (let v = 0; v < tall; v++) b.d(ink, x - half(v) - 1, v, half(v) * 2 + 3, 2)
    for (let v = 0; v < tall - 1; v++) {
      const far = half(v)
      b.d('#c57351', x - far, v, far * 2 + 1, 1)
      b.d('#efa855', x - far, v, R(far * 1.3), 1)
      b.d('#ffcc87', x - far, v, 2, 1)
    }
    for (let v = 3; v < tall - 6; v += 5)
      for (let u = -wide; u < wide; u += 6) {
        const c = u + (v % 2) * 3
        if (Math.abs(c) + 4 > half(v + 3)) continue
        b.d((u + v) % 4 ? '#8d4c47' : '#fff3bb', x + c, v, 3, 3)
      }
    b.d('#ffe59a', x, tall, 1, 3)
  }
}) // prettier-ignore
const combs = {
  layer: 2,
  paint(it, b, w) {
    if (!w.on(it.land, it.since)) return
    const bough = it.land.things.find((one) => one.name === it.on)
    const tip = bough.x + (bough.dir * bough.w) / 2
    cells(b.ctx, R(tip - bough.dir * 16), R(bough.homeY + hangs(bough)) + 54 + 31)
  },
}
/** Comb under the crown of the bough `on` as soon as the signal `since` is there, heavy enough to keep it down. */
export const comb = (more) => ({ kind: combs, free: true, w: 60, h: 60, ...more })
