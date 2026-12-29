import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { speck } from '../../kit/paint/raster.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { murmurs } from '../texts.js'
import { harbour } from './harbour.js'
import { flowers } from './pot.js'
import { box, cloth, dial, ink, iron, paper, piece, R, wood } from './tones.js'

// Where somebody listens: the receivers up on the wall, a live picture of the harbour above.

// ---- five receivers on a long board

const [wide, tall] = [104, 70]
/** Left, top, width and height of each, from the upper left corner of the whole shelf. */
const cases = [
  [2, 36, 26, 18],
  [30, 30, 20, 24],
  [52, 38, 30, 16],
  [6, 14, 30, 16],
  [58, 14, 22, 16],
]
const shelves = still(wide, tall, ({ d, disk, line }) => {
  for (const x of [3, 95]) {
    box(d, x, 10, 5, 60, wood)
    d(iron[2], x + 1, 12, 2, 2)
  }
  box(d, 0, 68, wide, 2, wood)
  box(d, 0, 54, wide, 5, wood)
  box(d, 0, 30, 84, 4, wood)
  // The aerial of all five goes up the wall and out.
  line('#605878', 82, 0, 84, 30, 1)
  line('#605878', 82, 0, 40, 14, 1)
  for (const [n, [x, y, w, h]] of cases.entries()) {
    const tones = n % 2 ? [wood[0], '#8d4a4c', wood[3], wood[4]] : [wood[0], '#573a52', wood[2], wood[3]]
    box(d, x, y, w, h, tones)
    d(ink, x + 3, y + 3, w - 6, 6)
    if (n === 1) {
      disk(ink, x + 10, y + 16, 6)
      disk('#c9a48a', x + 10, y + 16, 5)
      disk('#8d6a5c', x + 10, y + 16, 2)
    } else for (let v = y + 11; v < y + h - 2; v += 2) d(ink, x + 3, v, w - 10, 1)
    d(ink, x + w - 6, y + h - 6, 4, 4)
    d(paper[1], x + w - 5, y + h - 5, 1, 1)
  }
  // A clock without hands, a jar of pencils, cups.
  box(d, 86, 44, 10, 10, iron)
  d(ink, 44, 23, 6, 7)
  for (const [x, tone] of [
    [44, '#ed965b'],
    [46, '#fff3bb'],
    [48, '#5fb3a5'],
  ])
    d(tone, x, 18, 1, 6)
  // Below: batteries, and paper that has been listened full.
  for (const x of [14, 32]) box(d, x, 60, 15, 10, iron)
  for (let n = 0; n < 5; n++) d(n % 2 ? paper[0] : paper[1], 56 + (n % 3), 68 - n * 2, 26, 2)
})

const voices = [
  ...murmurs.shipping,
  murmurs.recipes[0],
  murmurs.found[0],
  ...murmurs.recipes.slice(1, 3),
  murmurs.found[1],
  murmurs.recipes[3],
  murmurs.found[2],
  murmurs.recipes[4],
  murmurs.found[3],
]
const between = 9

const receivers = {
  layer: -3,
  start(it) {
    it.t = 0
    it.n = -1
    it.speaks = -1
  },
  step(it, w, dt) {
    const { land } = it
    if (!w.on(land, 'carrier')) return
    const h = w.hero
    if (Math.abs(h.x - it.x) > 330 || Math.abs(h.y - it.y) > 130) return
    it.t += dt
    if (it.t < between || w.line || w.paper) return
    it.t = 0
    it.n++
    it.speaks = it.n % cases.length
    let text = voices[it.n % voices.length]
    // For whoever wears headphones, as long as she has not understood it.
    if (it.n % 5 === 2 && !w.on(land, 'knock')) text = murmurs.listener
    else if (it.n % 7 === 4 && w.on(land, 'dot')) text = murmurs.dotHome
    w.noise('radio-far', it.x, it.y - 40)
    w.say(text, it, { murmur: true })
  },
  light: (it, w) => ({ x: it.x, y: it.y - 44, radius: w.on(it.land, 'carrier') ? 110 : 56 }),
  paint(it, { d, ctx }, w, t) {
    shelves(ctx, it.x, it.y)
    if (w.found.has('deadair/flowers')) flowers(ctx, it.x + 47, it.y - 35)
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
    const sends = w.on(it.land, 'carrier')
    for (const [n, [x, y, wd]] of cases.entries()) {
      // Before the mast sends only one of them is warm, the one Sol sits at.
      const on = sends || n === 2
      const [u, v] = [left + x + 4, top + y + 4]
      d(on ? dial[1] : '#17152b', u, v, wd - 8, 4)
      if (!on) continue
      d(dial[3], u, v, wd - 8, 1)
      for (let k = 2; k < wd - 9; k += 4) d(dial[0], u + k, v + 2, 1, 2)
      const at = (0.5 + 0.4 * Math.sin(n * 2 + (sends || w.reduced ? n : t * 0.35))) * (wd - 10)
      d('#ed965b', u + R(at), v, 1, 4)
      emit(ctx, u + wd / 2 - 4, v + 2, n === it.speaks && sends ? 46 : 32, '#7fd8c4', sends ? 0.75 : 0.5)
    }
  },
}

// ---- the bed, and the wall over it

const bed = piece(
  66,
  34,
  ({ d, disk }) => {
    box(d, 0, 2, 5, 32, wood)
    box(d, 60, 10, 6, 24, wood)
    box(d, 3, 22, 60, 7, wood)
    // A mattress, a pillow, and a blanket with every star in its place.
    d(ink, 5, 15, 56, 9)
    d('#e8c9a0', 6, 16, 54, 7)
    disk(ink, 13, 13, 8, 4)
    disk('#fff5d9', 13, 13, 7, 3)
    d(ink, 23, 11, 40, 17)
    d(cloth[0], 24, 12, 38, 15)
    d(cloth[1], 24, 12, 38, 3)
    d(cloth[2], 24, 12, 38, 1)
    for (let n = 0; n < 9; n++) d(paper[1], 26 + R(speck(n, 1) * 33), 16 + R(speck(n, 2) * 9), 1, 1)
    d(cloth[0], 30, 28, 18, 4)
  },
  { layer: -4 },
)

export const solsRoom = [
  at(150, 15, {
    kind: receivers,
    id: 'receivers',
    w: wide,
    h: tall,
    dx: 8,
    dy: -48,
    free: true,
    era: 'now',
  }),
  at(156, 15, bed({ dx: -13, era: 'now' })),
  at(151, 7, harbour({ free: true, era: 'now' })),
  at(156, 5, lamp({ look: 'bulb', cord: 12, radius: 54 })),
]
