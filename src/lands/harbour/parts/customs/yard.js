import { ink } from '../../../../art/brush.js'
import { size } from '../../../kit/tiles.js'

// What waits at the customs: three crates that have been passed, the desk with the stamp, and one piece of freight
// under a cloth, with feet, that has been here for some time.
const R = Math.round

function crate(b, x, y, wide, tall, tone) {
  const [dark, base, lit] = tone
  b.d(ink, x, y - tall, wide, tall)
  b.d(dark, x + 1, y - tall + 1, wide - 2, tall - 2)
  for (let u = 3; u < wide - 4; u += 6) b.d(base, x + u, y - tall + 3, 5, tall - 6)
  b.d(lit, x + 1, y - tall + 1, wide - 2, 2)
  b.d(lit, x + 1, y - 3, wide - 2, 2)
  stamp(b, x + (wide >> 1), y - (tall >> 1))
}

/** A ring with a webbed foot in it. */
export function stamp(b, x, y) {
  for (const [u, v, w, h] of [
    [-3, -6, 7, 1],
    [-3, 5, 7, 1],
    [-6, -3, 1, 6],
    [6, -3, 1, 6],
    [-5, -5, 2, 2],
    [4, -5, 2, 2],
    [-5, 3, 2, 2],
    [4, 3, 2, 2],
  ])
    b.d('#c94f4a', x + u, y + v, w, h)
  b.d('#c94f4a', x - 1, y - 3, 2, 3)
  b.d('#c94f4a', x - 3, y, 6, 2)
  for (const u of [-3, -1, 2]) b.d('#c94f4a', x + u, y + 2, 1, 1)
}

// A cloth over nobody knows what. The feet are orange.
function freight(b, x, y, shift) {
  for (const u of [-6, 3]) {
    b.d(ink, x + u - 1 + shift, y - 3, 7, 3)
    b.d('#e17c50', x + u + shift, y - 2, 5, 1)
  }
  for (let v = 0; v < 20; v++) {
    const own = R(11 * Math.sqrt((v + 2) / 21))
    b.d(ink, x - own - 1, y - 23 + v, 2 * own + 3, 1)
    b.d(v % 6 === 5 ? '#5a6284' : '#767e9c', x - own, y - 23 + v, 2 * own + 1, 1)
    b.d('#8d93ab', x - own, y - 23 + v, own, 1)
  }
  stamp(b, x + 1, y - 11)
}

function desk(b, x, y) {
  b.d(ink, x - 16, y - 15, 33, 4)
  b.d('#c57351', x - 15, y - 14, 31, 2)
  b.d('#ffcc87', x - 15, y - 14, 31, 1)
  for (const u of [-13, 10]) {
    b.d(ink, x + u, y - 11, 4, 11)
    b.d('#6d3945', x + u + 1, y - 11, 2, 10)
  }
  // Ink pad and stamp.
  b.d(ink, x - 11, y - 18, 10, 3)
  b.d('#c94f4a', x - 10, y - 17, 8, 1)
  b.d(ink, x + 4, y - 24, 6, 5)
  b.d('#9f514b', x + 5, y - 23, 4, 3)
  b.d(ink, x + 3, y - 19, 8, 4)
  b.d('#6b7ba6', x + 4, y - 18, 6, 2)
}

const yardKind = {
  layer: -1,
  paint(it, b, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    crate(b, x - 74, y, 26, 24, ['#6d3945', '#9f514b', '#c57351'])
    crate(b, x - 46, y, 20, 18, ['#5b4a3e', '#8a6c4c', '#b8935f'])
    crate(b, x - 70, y - 24, 18, 14, ['#5a3b52', '#7d5564', '#a5776f'])
    // It shifts from one foot to the other when it thinks that nobody looks.
    const looked = Math.abs(w.hero.x - (x - 4)) < 5 * size
    const late = (t + 1) % 7
    freight(b, x - 6, y, !looked && !w.reduced && late < 0.5 ? 2 : 0)
    desk(b, x + 120, y)
  },
}

const cardKind = {
  layer: 0,
  reach: 14,
  prompt: (it, w) => (w.on(it.land, it.when) ? 'Read' : null),
  use(it, w) {
    if (!w.on(it.land, it.when)) return null
    w.beside = { text: it.text, until: w.time + 6 }
    w.noise('paper', it.x, it.y)
    return 'operate'
  },
  paint(it, b, w) {
    if (!w.on(it.land, it.when)) return
    const [x, y] = [R(it.x), R(it.y)]
    b.d(ink, x - 6, y - 13, 13, 10)
    b.d('#fff3d6', x - 5, y - 12, 11, 8)
    for (const v of [-10, -8]) b.d('#8f6049', x - 3, y + v, 7, 1)
    b.d('#c94f4a', x + 1, y - 7, 3, 2)
    b.d(ink, x, y - 14, 2, 2)
  },
}

/** The card the goose keeps on the front of its desk, there from `when` on. */
export const card = (more) => ({ kind: cardKind, w: 14, h: 14, ...more })

/** The crates, the freight with the feet and the desk, 120 pixels to the right of the middle. */
export const yard = (more) => ({ kind: yardKind, w: 290, h: 40, ...more })
