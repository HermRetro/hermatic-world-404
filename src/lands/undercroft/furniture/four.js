import { emit } from '../../../lighting/lights.js'
import { cup } from '../../kit/parts/finds/cup.js'
import { note } from '../../kit/parts/notes/note.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { still } from '../../kit/paint/decor.js'
import { at } from '../../kit/place.js'
import { brass, ink, iron, piece, plaster, slab, today, wood } from './piece.js'

const S = Math.sin
const R = Math.round

// Number 4, one room. It did not fall. Somebody has kept it warm.

const width = 74
const bedstead = still(width, 34, ({ d }) => {
  // The head to the right, against the wall.
  slab({ d }, width - 7, 2, 5, 31, wood)
  slab({ d }, 2, 12, 4, 21, wood)
  d(brass[4], 2, 9, 4, 3)
  d(brass[4], width - 7, 0, 5, 2)
  slab({ d }, 6, 23, width - 13, 5, wood)
  // The sheet, a pillow with a dent for a round head, and the blanket turned back.
  slab({ d }, 7, 16, width - 15, 7, ['', '#a9a0bd', '#cfc5d2', '#f4e3d2'])
  d(ink, width - 24, 10, 16, 7)
  d('#f4e3d2', width - 23, 11, 14, 6)
  d('#cfc5d2', width - 19, 11, 6, 2)
  d('#a9a0bd', width - 23, 16, 14, 1)
  slab({ d }, 7, 14, 38, 12, ['', '#41234b', '#694459', '#8a4a5b'])
  for (let u = 9; u < 44; u += 9) for (let v = 16; v < 25; v += 5) d('#c57351', u + (v % 2) * 4, v, 2, 2)
  d('#f4e3d2', 41, 14, 5, 12)
})

const bed = {
  layer: -1,
  rests: () => true,
  // Sitting on it is as good as a fire: the way back leads here from then on.
  touch(it, w, h) {
    const rest = { land: it.land.id, x: it.x, y: it.y }
    if (!(h.sit > 0.5) || (w.rest?.x === rest.x && w.rest.y === rest.y)) return
    w.rest = rest
    w.event = 'camp'
  },
  paint: (it, b) => bedstead(b.ctx, it.x, it.y),
}

function stove(b, w, h) {
  const { d } = b
  d(ink, 14, 0, 9, h - 30)
  d(iron[1], 15, 0, 7, h - 30)
  d(iron[2], 15, 0, 2, h - 30)
  slab(b, 5, h - 26, 26, 23, iron)
  slab(b, 3, h - 29, 30, 3, iron)
  slab(b, 10, h - 20, 16, 11, ['', '#41234b', '#8a4a5b', '#c57351'])
  for (const u of [12, 16, 20]) d('#ffcc87', u, h - 17, 2, 5)
  for (const u of [6, 26]) d(ink, u, h - 3, 4, 3)
}

const kettle = {
  layer: 0,
  paint(it, { d }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 8, y - 11, 16, 11)
    d('#8a4a5b', x - 7, y - 10, 14, 9)
    d('#c57351', x - 7, y - 10, 14, 1)
    d('#c57351', x - 6, y - 9, 2, 6)
    d(ink, x - 3, y - 14, 6, 3)
    d(brass[3], x - 1, y - 15, 2, 3)
    d(ink, x + 7, y - 9, 5, 3)
    d('#8a4a5b', x + 7, y - 8, 4)
    const now = w.reduced ? 0 : t
    for (let v = 0; v < 13; v++)
      if ((v + R(now * 5)) % 7 < 4)
        d(v < 6 ? '#e6e8e6' : '#8d82a6', x + 12 + R(S(v * 0.6 - now * 2) * (0.5 + v * 0.12)), y - 10 - v)
  },
}

function table(b, w, h) {
  const { d } = b
  for (const u of [4, w - 7]) {
    d(ink, u - 1, 3, 5, h - 3)
    d(wood[2], u, 3, 3, h - 3)
  }
  slab(b, 1, 1, w - 2, 4, wood)
}

function chair(b, w, h) {
  const { d } = b
  slab(b, 12, 0, 3, h, wood)
  slab(b, 2, 14, 11, 3, wood)
  slab(b, 2, 17, 2, h - 17, wood)
  d(ink, 1, h - 1, 3, 1)
}

// Evening at a lake, and a fire on the other shore that somebody has lit and left.
const view = [48, 42]
function pane(b, w, h) {
  const { d, disk } = b
  slab(b, 1, 1, w - 2, h - 2, wood)
  const [x, y] = [5, 5]
  const [wide, high] = [w - 10, h - 10]
  for (const [c, from, to] of /** @type {[string, number, number][]} */ ([
    ['#2a2544', 0, 6],
    ['#41406e', 6, 11],
    ['#694459', 11, 15],
    ['#9f514b', 15, 18],
    ['#e69a63', 18, 20],
  ]))
    d(c, x, y + from, wide, to - from)
  d('#f4e3d2', x + 8, y + 3)
  d('#cfc5d2', x + 31, y + 5)
  for (let u = 0; u < wide; u++) {
    const tree = 3 + R(2 * S(u * 0.7) + 2 * S(u * 0.31 + 2))
    d('#1c1934', x + u, y + 20 - tree, 1, tree)
  }
  d('#36406e', x, y + 20, wide, high - 20)
  for (let v = 22; v < high; v += 3) d('#5b6492', x + ((v * 7) % 19), y + v, 9)
  disk('#c57351', x + 28, y + 19, 2)
  // Bars, and a sill with a flowerpot.
  d(ink, x + (wide >> 1) - 1, y, 3, high)
  d(wood[2], x + (wide >> 1), y, 1, high)
  slab(b, 0, h - 4, w, 3, wood)
}

const fireside = {
  x: 9,
  y: -18,
  radius: 40,
  color: 0xffa860,
  power: 0.5,
}
function burning(it, { d, ctx }, w, t) {
  const [x, y] = [R(it.x) + 9, R(it.y) - view[1] + 24]
  const n = w.reduced ? 1 : R(1 + S(t * 3) + S(t * 4.7) * 0.6)
  d('#ed965b', x - 1, y - 2, 4, 2)
  d('#ffe29c', x, y - 3 - Math.max(0, n), 2, 3)
  // Its light on the water comes over to this side.
  for (let v = 2; v < 11; v += 2)
    d(v < 6 ? '#ffcc87' : '#c57351', x - 1 + (w.reduced ? 0 : R(S(t * 2 + v))), y + v, v < 6 ? 3 : 2)
  emit(ctx, x, y - 2, 12, 0xffb070, 0.8)
}

// All the post that nobody at 4 has ever had. It has slid down the wall and spread.
function heap({ d }, w, h) {
  d(ink, 0, h - 3, w, 3)
  d('#8a4a5b', 1, h - 2, w - 2, 2)
  for (let u = 2; u < w - 2; u += 4) d('#c57351', u, h - 2, 2, 1)
  for (let n = 0; n < 34; n++) {
    const far = ((n * 37) % 100) / 100 - 0.5
    const up = R((1 - Math.abs(far) * 2) * ((n * 13) % 15))
    const x = R(w / 2 + far * (w - 16)) - 5
    const y = h - 8 - up
    d(ink, x - 1, y - 1, 12, 7)
    d(['#f3e0bb', '#cfc5d2', '#e0bf90'][n % 3], x, y, 10, 5)
    d('#fff6dc', x, y, 10, 1)
    d(n % 5 ? '#a9a0bd' : '#9f514b', x + 7, y + 1, 2, 2)
  }
}

// Two pegs under the shelf: one at her height, and beside it one for something round.
function pegs({ d, disk }, w) {
  for (const u of [12, w - 15]) {
    d(ink, u - 1, 0, 5, 7)
    d(brass[3], u, 0, 3, 6)
  }
  // Where the round thing has hung for years the paper has not faded.
  disk(plaster[4], w - 14, 13, 6)
  disk(plaster[2], w - 14, 13, 4)
}

function milk({ d }, w, h) {
  // The mat before a door that is not there.
  d(ink, 0, h - 2, w, 2)
  d('#9f514b', 1, h - 2, w - 2, 1)
  const x = w - 8
  d(ink, x - 1, h - 14, 7, 13)
  d('#cfc5d2', x, h - 9, 5, 7)
  d('#f4e3d2', x, h - 9, 2, 7)
  d('#a9a0bd', x + 1, h - 13, 3, 4)
  d('#f4e3d2', x + 1, h - 13, 3, 1)
}

const own = { ...today }
export const numberFour = [
  piece(115, 116, 10, 16, milk, own),
  piece(111, 112, 19, 48, stove, { ...own, light: { y: -14, radius: 34, color: 0xffa050, power: 0.6 } }),
  at(111, 18, { kind: kettle, w: 24, h: 12, dx: 8, dy: -29, free: true, ...own }),
  piece(113, 114, 19, 24, table, own),
  at(114, 18, cup({ warm: true, dy: -24, dx: -8, free: true, ...own })),
  piece(115, 115, 19, 30, chair, own),
  piece(114, 116, 17, view[1], pane, { ...own, layer: -3, light: fireside, live: burning }),
  piece(117, 119, 18, 26, pegs, own),
  piece(116, 118, 19, 24, heap, own),
  at(117, 18, note({ id: 'letter:pim', lies: 'leaning', dy: -14, free: true, ...own })),
  at(120, 18, { kind: bed, id: 'bed', dx: -13, w: 60, h: 30, free: true, ...own }),
  at(112, 13, lamp({ look: 'paper', cord: 12, dx: 8, free: true, ...own })),
]
