import { cream } from '../../../art/brush.js'
import { gravel, ink, paper, plaster, spines, water, weed, wood } from '../look/tones.js'
import { prints } from '../texts.js'
import { inSea, onDry, onWall, shelf } from './piece.js'

// The Returns and the Hem: where books come back and what they bring with them, and where somebody mends.
const brass = wood.gold

/** What people forget in a library: coats, one of them for somebody with three arms, and no umbrella of theirs. */
const coats = onDry(44, 74, ({ d, disk, line }, w, h) => {
  const x = 22
  line(ink, x, h - 9, x - 13, h - 1, 4)
  line(ink, x, h - 9, x + 13, h - 1, 4)
  line(wood.face, x + 1, h - 9, x - 11, h - 2, 2)
  line(wood.face, x + 1, h - 9, x + 13, h - 2, 2)
  d(ink, x - 2, 4, 6, h - 10)
  d(wood.face, x - 1, 4, 4, h - 10)
  d(wood.light, x - 1, 4, 1, h - 10)
  disk(ink, x + 1, 4, 4)
  disk(brass, x + 1, 4, 3)
  for (const u of [-1, 1]) line(ink, x + 1, 15, x + u * 15, 9, 3)
  for (const u of [-1, 1]) line(wood.light, x + 1, 15, x + u * 15, 9, 1)
  // A long coat with one sleeve too many.
  for (let v = 0; v < 38; v++) {
    const wide = 9 + v * 0.17
    d(ink, x - 15 - wide / 2, 12 + v, wide + 2, 1)
    d('#4d6a5c', x - 14 - wide / 2, 12 + v, wide, 1)
    d('#6d8a70', x - 14 - wide / 2, 12 + v, 2, 1)
  }
  for (const [u, long] of [
    [-22, 21],
    [-17, 26],
    [-9, 22],
  ]) {
    d(ink, x + u, 16, 5, long)
    d('#40594f', x + u + 1, 16, 3, long - 1)
    d('#6d8a70', x + u + 1, 14 + long, 3, 1)
  }
  // A scarf that nearly reaches the floor.
  for (let v = 0; v < 46; v++) {
    const sway = Math.round(1.5 * Math.sin(v * 0.12))
    d(ink, x + 12 + sway, 10 + v, 8, 1)
    d(v % 10 < 5 ? '#c57351' : '#e8cf98', x + 13 + sway, 10 + v, 6, 1)
  }
  for (const u of [13, 15, 17]) d('#c57351', x + u, 56, 1, 4)
  // A hat on top, a size too large for the hook.
  d(ink, x - 9, 1, 20, 4)
  d('#694459', x - 8, 2, 18, 2)
  d(ink, x - 5, 0, 12, 2)
})

/** Umbrellas in a jug: somebody's. They still drip. */
const umbrellas = onDry(24, 44, ({ d, line }, w, h) => {
  for (const [u, lean, tone] of /** @type {[number, number, string][]} */ ([
    [9, -5, '#9f514b'],
    [12, 1, '#5a4a6a'],
    [15, 6, '#8a7a52'],
  ])) {
    line(ink, u, h - 14, u + lean, 9, 5)
    line(tone, u + 1, h - 14, u + 1 + lean, 10, 3)
    line(ink, u + 2 + lean, 8, u + 2 + lean * 1.2, 2, 2)
    line(brass, u + 2 + lean * 1.2, 1, u + 5 + lean * 1.2, 1, 1)
    d(brass, u + 5 + lean * 1.2, 1, 1, 4)
  }
  d(ink, 3, h - 21, 18, 21)
  d('#6f7c88', 4, h - 20, 16, 19)
  d('#a9b5a6', 4, h - 20, 3, 19)
  d('#3c4660', 17, h - 20, 3, 19)
  d('#4d6a8a', 4, h - 14, 16, 2)
  d('#4d6a8a', 4, h - 7, 16, 1)
})

const clip = (d, u, v) => {
  d(ink, u - 1, v - 3, 4, 7)
  d(wood.light, u, v - 2, 2, 5)
}

/** Pages on a line, pegged up by whoever irons them later. They stir as if someone had just gone by. */
const washing = onWall(236, 66, () => {}, {
  live(it, { d }, w, t) {
    const [x, y] = [Math.round(it.x) - 118, Math.round(it.y) - 66]
    const sag = (u) => Math.round(12 * (1 - ((u - 118) / 118) ** 2))
    for (let u = 0; u < 236; u += 4) d('#8a6a62', x + u, y + 4 + sag(u), 4, 1)
    for (const u of [0, 231]) {
      d(ink, x + u - 1, y, 7, 9)
      d(brass, x + u, y + 1, 5, 2)
      d(wood.shade, x + u, y + 3, 5, 5)
    }
    const stir = w.reduced ? 0 : 1
    for (const [n, [u, wide, high, tone]] of hung.entries()) {
      const top = y + 5 + sag(u + wide / 2)
      const lean = stir * 2.2 * Math.sin(t * 0.8 + n * 1.3)
      for (let v = 0; v < high; v += 3) {
        const at = x + u + Math.round((lean * v) / high)
        d(ink, at - 1, top + v, wide + 2, 3)
        d(tone, at, top + v, wide, 3)
        d(paper.shade, at + wide - 2, top + v, 2, 3)
        if (n !== 3 && v > 5 && v < high - 6 && v % 6 === 0) d('#8a6a62', at + 4, top + v, wide - 9, 1)
      }
      const foot = x + u + Math.round(lean)
      d(ink, foot - 1, top + high, wide + 2, 1)
      // One of them has a stain in the shape of a fish.
      if (n === 3) {
        const [a, b] = [foot + 6, top + 20]
        d('#5fb3ae', a, b, 12, 5)
        d('#5fb3ae', a + 2, b - 1, 8, 7)
        d('#5fb3ae', a + 13, b - 1, 3, 7)
        d(ink, a + 3, b + 1, 1, 1)
      }
      clip(d, x + u + 3, top)
      clip(d, x + u + wide - 5, top)
      // It drips now and then.
      const fall = (t * 0.35 + n * 0.27) % 1
      if (stir && fall < 0.4) d(water[5], foot + (n % 2 ? 4 : wide - 5), top + high + fall * 90, 1, 3)
    }
  },
})
/** @type {[number, number, number, string][]} */
const hung = [
  [16, 26, 34, paper.face],
  [50, 20, 28, paper.light],
  [78, 32, 40, paper.face],
  [118, 26, 34, '#c7dcc0'],
  [152, 22, 30, paper.light],
  [182, 30, 36, paper.face],
]

/** Thread for things of this size. Its needle has been put away in the rock over the Returns. */
const reel = onDry(48, 52, ({ d, disk }, w, h) => {
  disk(ink, 24, 5, 23, 5)
  disk(wood.light, 24, 4, 22, 4)
  disk(ink, 24, 4, 5, 2)
  d(ink, 6, 8, 36, 38)
  for (let v = 0; v < 36; v += 3) {
    d(v % 6 ? '#9f514b' : '#c57351', 7 + (v % 2), 9 + v, 33, 2)
    d('#e6a868', 11, 9 + v, 5, 1)
  }
  disk(ink, 24, h - 6, 23, 5)
  disk(wood.face, 24, h - 7, 22, 4)
  d(wood.gold, 8, h - 9, 28, 1)
  // The end of it hangs over the rim.
  for (let v = 0; v < 24; v += 2) d('#c57351', 40 + Math.round(2 * Math.sin(v * 0.4)), 24 + v, 1, 2)
})

/** Buttons: a stool for whoever threads the needle. */
const buttons = onDry(44, 22, ({ d, disk }, w, h) => {
  for (const [y, r, tone, light] of /** @type {[number, number, string, string][]} */ ([
    [h - 4, 20, '#4d6a5c', '#7fa38a'],
    [h - 9, 17, '#9f514b', '#e08a6a'],
    [h - 14, 18, '#8a7a52', '#d6c48a'],
  ])) {
    disk(ink, 22, y, r + 1, 4)
    disk(tone, 22, y - 1, r, 3)
    disk(light, 22, y - 2, r - 2, 1)
  }
  for (const u of [18, 24]) d(ink, u, h - 17, 3, 1)
  d(cream, 14, h - 17, 3, 1)
})

/** A plaster arch out of a shop, with more holes than an arch needs. */
export const arch = inSea(76, 58, ({ d, disk }, w, h) => {
  for (let x = 0; x < w; x++) {
    const top = Math.round(8 + 14 * ((x - 38) / 38) ** 2 + 3 * Math.sin(x * 0.4))
    d(plaster[0], x, top - 1, 1, h - top + 1)
    d(x < 6 ? plaster[2] : plaster[1], x, top, 1, h - top)
    d(plaster[2], x, top, 1, 3)
  }
  const hole = (x, y, r, high) => {
    disk(plaster[0], x, y, r + 2, high + 2)
    disk(water[0], x, y, r, high)
  }
  hole(38, h - 6, 15, 24)
  hole(13, h - 24, 5, 6)
  hole(63, h - 28, 6, 5)
  d(water[0], 23, h - 6, 31, 6)
  for (const [x, y] of [
    [8, 40],
    [60, 44],
    [55, 18],
    [20, 20],
  ])
    d(plaster[3], x, y, 4, 1)
  for (let n = 0; n < 7; n++) d(gravel[n % 5], 2 + n * 11, h - 3, 5, 3)
  for (let v = 0; v < 16; v += 2)
    d(weed[1], 66 + Math.round(2 * Math.sin(v * 0.5)), 14 - v / 2 + v, 2, 2)
})

/** Bound rolls that came back with sand in them, tied for the attic. */
const parcels = onDry(52, 30, ({ d }, w, h) => {
  for (const [n, [x, y, wide, tone]] of /** @type {[number, number, number, string][]} */ ([
    [2, h - 12, 46, spines[4]],
    [8, h - 21, 34, paper.shade],
    [14, h - 28, 22, spines[1]],
  ]).entries()) {
    const high = n === 2 ? 8 : n ? 10 : 12
    d(ink, x - 1, y - 1, wide + 2, high + 1)
    d(tone, x, y, wide, high)
    d(paper.face, x, y, wide, 1)
    d('#4a2f3a', x + wide / 2 - 1, y, 2, high)
    d('#4a2f3a', x, y + 4, wide, 1)
    d('#4a2f3a', x + wide / 2 - 4, y - 2, 3, 2)
    d('#4a2f3a', x + wide / 2 + 1, y - 2, 3, 2)
  }
})

export const west = [
  shelf(prints.returns.slice(0, 2))(21, 12),
  shelf(prints.returns.slice(4, 7))(30, 12),
  umbrellas(26, 17),
  coats(33, 17, { dx: -6 }),
  parcels(38, 17),
  washing(19, 36),
  reel(30, 56),
  buttons(12, 57),
  shelf(prints.hem)(29, 52),
]
