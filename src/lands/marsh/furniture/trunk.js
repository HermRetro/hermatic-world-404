import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { decor } from '../../kit/paint/decor.js'
import { drift, speck } from '../../kit/paint/raster.js'
import { toy } from '../../kit/parts/toy.js'
import { at } from '../../kit/place.js'
import { edgeOf } from '../parts/spot.js'
import { leftOf } from '../../kit/tiles.js'
import { prompts } from '../../words.js'
import { boards, faded, lying, standing } from './wood.js'

// The hollow trunk is lit through the cracks between its rings: amber above, grey green below. Something on the
// other side goes past them, always upwards, and one has to stand still to see it.
const R = Math.round
const S = Math.sin

/** Column, first row, how many pixels long, how wide at its widest, its colours. */
/** @type {[number, number, number, number, string[]][]} */
const cracks = [
  [291.1, 1.4, 74, 7, ['#8a5a3a', '#e59a62', '#ffcc87', '#fff3bb']],
  [290.6, 8.4, 60, 6, ['#7a5a40', '#c98f5a', '#ffcc87', '#fff3bb']],
  [292.4, 17.2, 66, 6, ['#4a5a4a', '#8b9a74', '#c9c49a', '#fff3bb']],
  [289.6, 22.3, 58, 7, ['#2f4a4a', '#5f8a7a', '#a9cfa4', '#dff2d2']],
]
const climb = 9.5

const kind = {
  layer: -4,
  start(it) {
    const { land } = it
    it.cracks = cracks.map(([col, row, tall, wide, tones], n) => ({
      x: leftOf(land.col0) + R(col * 16),
      y: edgeOf(land, 0) + R(row * 16),
      tall,
      wide,
      tones,
      // Its two edges, once for every pixel of its height.
      edges: Array.from({ length: tall }, (_, v) => {
        const u = S(((v + 0.5) / tall) * Math.PI) ** 0.7
        const bend = 7 * (drift(v / 19, n, 91) - 0.5)
        const half = (wide / 2) * u * (0.55 + 0.9 * drift(v / 7, n, 92))
        return [R(bend - half), Math.max(1, R(half * 2))]
      }),
    }))
  },
  step(it, w) {
    // It is on its way only for somebody who is quiet, and is gone from the first one before the last is dark.
    if (w.quiet < 1) it.from = null
    else it.from ??= w.time + 1.5
  },
  light: (it) => ({ x: it.x, y: it.y - 40, radius: 90 }),
  paint(it, b, w) {
    const since = it.from === null || it.from === undefined ? -1 : (w.time - it.from) % 34
    for (const [n, one] of it.cracks.entries()) {
      // From the lowest upwards: `at` is where the middle of it is, in pixels of this crack.
      const at = since < 0 ? null : one.tall + 40 - (since * climb - (3 - n) * 30) * 6
      for (let v = 0; v < one.tall; v++) {
        const [from, wide] = one.edges[v]
        const y = one.y + v
        const dark = at !== null && Math.abs(v - at) < 22 + 6 * S(v * 0.5)
        const eye = at !== null && Math.abs(v - at + 6) < 4
        b.d(ink, one.x + from - 1, y, wide + 2, 1)
        b.d(dark ? '#1b1a2c' : one.tones[1], one.x + from, y, wide, 1)
        if (eye) b.d('#e2d79a', one.x + from + 1, y, Math.max(1, wide - 2), 1)
        else if (!dark && wide > 2)
          b.d(one.tones[speck(v >> 2, n, 93) > 0.4 ? 2 : 3], one.x + from + 1, y, wide - 2, 1)
        if (dark || wide < 3 || v % 9) continue
        // The ring it has opened between goes on in the wood to both sides.
        b.d(one.tones[0], one.x + from - 5, y, 4, 1)
        b.d(one.tones[0], one.x + from + wide + 1, y + 1, 5, 1)
      }
      emit(b.ctx, one.x, one.y + one.tall / 2, 64, one.tones[2], 0.75)
    }
  },
}

// ---- the niche

// An armchair as somebody would make it who sits in it with folded wings: no back to speak of, and a rail to hold.
const seat = decor({
  w: 34,
  h: 30,
  layer: -2,
  paint(b, w, h) {
    for (const x of [5, 24]) standing(b, x, h - 9, 9, 4)
    lying(b, 2, h - 12, 29, 4)
    for (let v = 0; v < 6; v++) {
      const half = 12 - (v === 0 ? 2 : 0)
      b.d(ink, 16 - half - 1, h - 18 + v, 2 * half + 2, 1)
      b.d(faded[1], 16 - half, h - 18 + v, 2 * half, 1)
      b.d(faded[2], 16 - half, h - 18 + v, half, 1)
    }
    b.d(faded[4], 8, h - 18, 9, 1)
    // The rail, with marks of claws on it.
    standing(b, 26, h - 27, 16, 3)
    lying(b, 18, h - 29, 14, 3)
    for (const x of [21, 24, 27]) b.d(ink, x, h - 29, 1, 2)
    for (const [x, v] of [
      [4, 1],
      [11, 0],
      [29, 0],
    ]) {
      b.d('#c9b48c', x, h - 1 - v, 5, 1)
      b.d('#fff3bb', x + 1, h - 1 - v, 2, 1)
    }
  },
})
const cup = toy({
  id: 'niche-cup',
  w: 14,
  h: 12,
  free: true,
  layer: -1,
  word: prompts.touch,
  lasts: 1.6,
  does: (it, w) => void w.noise('porcelain', it.x, it.y - 4),
  paint(b, x, y, u, it, t) {
    // Half a knot of wood sticks out of the wall and holds it.
    b.line(ink,x+3,y-2,x-10,y+14,5)
    b.line(boards.body,x+3,y-2,x-10,y+14,3)
    b.d(boards.body,x-10,y+9,3,7)
    b.d(ink, x - 9, y - 4, 18, 5)
    b.d(boards.body, x - 8, y - 3, 16, 3)
    b.d(boards.light, x - 8, y - 3, 16, 1)
    const push = u ? R(S(u * 24) * 1.4 * (1 - u)) : 0
    b.d(ink, x - 4 + push, y - 11, 9, 8)
    b.d('#c9b9a0', x - 3 + push, y - 10, 7, 6)
    b.d('#fff3d6', x - 3 + push, y - 10, 3, 6)
    b.d('#3a6a70', x - 3 + push, y - 8, 7, 1)
    b.d(ink, x + 5 + push, y - 9, 2, 4)
    for (let n = 0; n < 2; n++) {
      const rise = (t * 0.3 + n / 2) % 1
      b.d('#82948c', x + n * 2 - 1 + 2 * S(rise * 6 + n), y - 13 - rise * 12, 1, 2)
    }
  },
})

// Between the small water and the shaft of the drain there are planks, driven in side by side.
const planks = decor({
  w: 12,
  h: 62,
  layer: -3,
  paint(b, w, h) {
    standing(b, 5, 0, h, 5)
    for (const v of [16, 40]) b.d(ink, 4, v, 7, 3)
    for (const v of [17, 41]) b.d(faded[3], 4, v, 7, 1)
  },
})

// Everything that has fallen down inside lies at the bottom: leaves of a hundred years, and one glove.
const heap = decor({
  w: 78,
  h: 20,
  layer: -2,
  paint(b, w, h) {
    for (let n = 0; n < 260; n++) {
      const u = b.rnd() * 2 - 1
      const high = 13 * (1 - u * u) + 2
      const v = b.rnd() * high
      const tones = ['#4a3340', '#6d4a4a', '#9f514b', '#a9785c', '#8b9a74']
      b.d(
        tones[Math.floor(b.rnd() * 5)],
        w / 2 + u * 36,
        h - 1 - v,
        3 + b.rnd() * 3,
        1 + (n % 4 === 0 ? 1 : 0),
      )
    }
    b.d(ink, w / 2 + 8, h - 15, 8, 5)
    b.d('#c9b9a0', w / 2 + 9, h - 14, 6, 3)
    for (let n = 0; n < 3; n++) b.d('#c9b9a0', w / 2 + 9 + n * 2, h - 17, 1, 3)
  },
})

// Nell tucked her paper into the fork on the outside of the trunk.
const fork = {
  layer:-3,
  paint(it,b) {
    const {x,y}=it
    b.line(ink,x-9,y-2,x+10,y+1,5)
    b.line('#6d4a4a',x-9,y-2,x+10,y+1,3)
    b.line('#a9785c',x-8,y-3,x+9,y,1)
    b.line('#6d4a4a',x-6,y-1,x-10,y-7,2)
  }
}

export const trunk = [
  at(285,14,{kind:fork,w:22,h:8,dx:4,dy:-24,free:true}),
  at(283, 30, { kind: planks, w: 10, h: 56, dx: 7, dy: 10 }),
  at(291, 12, { id: 'cracks', kind, w: 40, h: 200, free: true }),
  at(288, 15, { kind: seat, w: 30, h: 28, dx: 4 }),
  at(290, 15, { ...cup, dx: 6, dy: -16 }),
  at(291, 26, { kind: heap, w: 60, h: 14, dx: -4 }),
]
