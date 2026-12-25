import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { hedgehog } from '../../kit/parts/creatures/hedgehog.js'
import { cup } from '../../kit/parts/finds/cup.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { grass, wood } from '../look/colours.js'
import { signs } from '../texts.js'
import { seat } from './sit.js'
import { shelterPost } from './shelter-post.js'
import { swung, touchable } from './touchable.js'

// The far side of the hill: a hollow with a shelter in it, and a lookout over more fog. Somebody else has been
// here, never at the same time as she is, and leaves a little of it behind every time.
const ink = '#0e1226'
const R = Math.round
const S = Math.sin

// ---- the table for two

const [wide, high] = [40, 21]
const tableArt = still(100, 40, ({ d }, w, h) => {
  const x = w >> 1
  const top = h - high
  d(ink, x - 3, top + 3, 7, high - 3)
  d(wood[2], x - 2, top + 3, 5, high - 4)
  d(ink, x - 10, h - 3, 21, 3)
  d(wood[2], x - 9, h - 2, 19, 1)
  d(ink, x - 21, top - 1, 42, 5)
  d(wood[3], x - 20, top, 40, 3)
  d(wood[4], x - 20, top, 40, 1)
  // Two stools, neither of them quite as tall as the other.
  for (const [u, tall] of [
    [-36, 11],
    [30, 12],
  ]) {
    d(ink, x + u - 1, h - tall - 1, 16, 5)
    d(wood[4], x + u, h - tall, 14, 2)
    for (const v of [1, 10]) {
      d(ink, x + u + v - 1, h - tall + 3, 4, tall - 3)
      d(wood[2], x + u + v, h - tall + 3, 2, tall - 4)
    }
  }
})
/** How far along the table the other cup stands: somewhere else on every visit. */
export const movedTo = (visits) => [9, 15, 5, 12][visits % 4]
const table = {
  id: 'hollow-table',
  w: wide,
  h: high,
  kind: touchable({
    word: 'tap',
    layer: -2,
    reach: 2,
    box: (it) => ({
      left: it.x - 20,
      right: it.x + 20,
      top: it.y - high,
      bottom: it.y - high + 4,
      ledge: true,
    }),
    answer: (it, w) => void w.call('porcelain', it.x + 10, it.y - high, it, 140),
    paint(it, b, w) {
      const [x, y] = [R(it.x), R(it.y)]
      tableArt(b.ctx, x, y + 1)
      const n = w.visits('samehill')
      const u = x + movedTo(n)
      const shakes = R(swung(it, w, { wide: 1.2, long: 0.6, pace: 40 }))
      mug(b, x - 13 + shakes, y - high, '#c4545c')
      mug(b, u - shakes, y - high, '#4f79b8')
      // Where it has stood until now it has left a ring, and one that is still wet.
      if (n > 1) b.d('#8ea3bd', x + movedTo(n - 1) - 4, y - high, 7, 1)
      if (n > 2 && w.on(it.land, 'kept')) prints(b, x + 24, y, n)
    },
  }),
}
function mug({ d }, x, y, stripe) {
  d(ink, x - 5, y - 8, 10, 8)
  d('#efe3d2', x - 4, y - 7, 8, 6)
  d(stripe, x - 4, y - 5, 8, 1)
  d(ink, x + 5, y - 6, 2, 4)
}
// Small ones, wet, that lead away from the table and end after six steps, one more with every visit.
function prints({ d }, x, y, visits) {
  for (let n = 0; n < Math.min(9, 3 + visits); n++) d('#8ea3bd', x + n * 8, y + (n % 2), 4, 1)
}

// ---- the heap of leaves

const heap = still(60, 22, ({ d, rnd }, w, h) => {
  for (let u = 0; u < 52; u++) {
    const tall = R(13 * S((u / 52) * Math.PI) ** 0.8 + 2 * S(u * 0.9))
    if (tall < 1) continue
    d(ink, 4 + u, h - tall - 1, 1, tall + 1)
    d(u % 3 ? '#694459' : '#8a5f68', 4 + u, h - tall, 1, tall)
  }
  for (let n = 0; n < 46; n++) {
    const u = rnd() * 44
    const v = rnd() * 11 * S(((u + 4) / 52) * Math.PI)
    d(['#9f514b', '#c57351', '#41234b', '#ed965b'][n % 4], 7 + u, h - 1 - v, 3, 1)
  }
})
const leafHeap = {
  id: 'leaf-heap',
  w: 44,
  h: 14,
  kind: touchable({
    word: 'poke',
    layer: 2,
    reach: 2,
    start: (it) => (it.last = 0),
    answer(it, w) {
      w.call('rustle', it.x, it.y - 8, it, 70)
      stir(it, w, 12)
    },
    // Whoever walks through it takes some of it along.
    step(it, w) {
      const h = w.hero
      const through = Math.abs(h.x - it.x) < 26 && Math.abs(h.y - it.y) < 8 && Math.abs(h.vx) > 30
      if (!through || w.time - it.last < 0.35) return
      it.last = w.time
      w.noise('rustle', it.x, it.y - 6)
      stir(it, w, 4)
    },
    paint: (it, b, w) =>
      heap(b.ctx, R(it.x + swung(it, w, { wide: 1.5, long: 0.8, pace: 26 })), R(it.y) + 1),
  }),
}
const stir = (it, w, count) =>
  w.puff({
    x: it.x,
    y: it.y - 9,
    wide: 18,
    vy: -46,
    spread: 26,
    gravity: 70,
    life: 1.3,
    size: 2,
    count,
    colors: ['#9f514b', '#c57351', '#ed965b'],
  })

// ---- the wall that breathes

/** Behind it lies a room nobody can get into today. Through it comes a draught, and whatever is light goes there. */
const draught = {
  id: 'draught',
  w: 14,
  h: 30,
  kind: touchable({
    word: 'listen',
    rest: 2.6,
    reach: 4,
    layer: 2,
    step(it, w) {
      if (w.reduced || w.ticks % 26 || Math.abs(w.hero.x - it.x) > 420) return
      const n = (w.ticks / 26) % 5
      w.puff({
        x: it.x + 46 + n * 6,
        y: it.y - 4 - n * 5,
        vx: -38,
        vy: 2 - n,
        life: 0.9,
        gravity: 0,
        size: n % 2 ? 2 : 1,
        colors: n % 2 ? [grass[4], grass[3]] : ['#c57351', '#9f514b'],
      })
    },
    answer(it, w) {
      w.noise('wind', it.x - 20, it.y - 14, { volume: 0.7 })
      w.call('hollow', it.x - 30, it.y - 14, it, 120)
    },
    paint() {},
  }),
}

// ---- the lookout

const benchArt = still(50, 32, ({ d }, w, h) => {
  // The same bench, much older, and with very short legs: it has walked them off.
  for (const [v, tone] of [
    [29, 3],
    [22, 2],
  ]) {
    d(ink, 1, h - v - 1, 48, 6)
    d(wood[tone], 2, h - v, 46, 4)
    d(wood[4], 2, h - v, 46, 1)
    for (const u of [8, 40]) d(ink, u, h - v + 1, 1, 1)
  }
  for (const u of [6, 40]) {
    d(ink, u - 1, h - 24, 6, 24)
    d(wood[1], u, h - 23, 4, 22)
  }
  d(ink, 0, h - 11, 50, 6)
  d(wood[3], 1, h - 10, 48, 4)
  d(wood[4], 1, h - 10, 48, 1)
  for (const u of [4, 12, 35, 43]) {
    d(ink, u - 1, h - 6, 5, 6)
    d(wood[2], u, h - 6, 3, 5)
  }
})
const oldBench = {
  id: 'old-bench',
  w: 44,
  h: 20,
  kind: seat({
    layer: -1,
    at: (it) => [it.x, it.y - 6],
    paint: (it, b) => benchArt(b.ctx, R(it.x), R(it.y) + 1),
  }),
}

export const hollow = [
  shelterPost,
  at(27, 34, sign({ id: 'wait-there', text: signs.shelter, font: 'small', up: 29 })),
  at(38, 35, table),
  at(42, 35, leafHeap),
  at(42, 35, hedgehog({ id: 'hedgehog', era: 'now', range: 50 })),
  at(15, 32, draught),
  at(5, 23, oldBench),
  at(3, 23, cup({ id: 'lookout-cup', era: 'now' })),
]
