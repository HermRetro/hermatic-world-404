import { ink } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { limb } from '../../kit/behind/marks.js'
import { decor, still } from '../../kit/paint/decor.js'
import { source } from '../../sound/source.js'
import { at } from '../../kit/place.js'
import { foggy, fogOver } from '../parts/sight.js'
import { duskLamp, glasshouse } from './dusklamp.js'
import { boards, faded, iron, lying, reed, standing } from './wood.js'

// The road ends politely, with a lamp, a bench and a tree. Behind them there is only fog, and in it a second
// lamp that is always exactly as far away again.
const R = Math.round
const tall = 92

function lampPainted(b, w, h, lit) {
  const x = w / 2
  // A foot broad enough for something square to be missing from it.
  for (const [v, half] of [
    [16, 13],
    [9, 15],
    [3, 17],
  ]) {
    b.d(ink, x - half - 1, h - v - 1, 2 * half + 2, 9)
    b.d(iron[1], x - half, h - v, 2 * half, 7)
    b.d(iron[2], x - half, h - v, half, 7)
    b.d(iron[3], x - half, h - v, 2 * half, 1)
  }
  standing(b, x - 2, h - tall + 22, tall - 38, 5, { body: iron[2], face: iron[3], dark: iron[1] })
  for (const v of [32, 52]) b.d(iron[3], x - 4, h - v, 9, 1)
  // Two arms for a ladder nobody has leant here for years.
  b.d(ink, x - 11, h - tall + 27, 23, 4)
  b.d(iron[2], x - 10, h - tall + 28, 21, 2)
  glasshouse(b, x - 6, h - tall + 8, 13, 14, lit)
  b.d(ink, x - 9, h - tall + 21, 19, 3)
  b.d(boards.light, x - 8, h - tall + 21, 17, 1)
  for (let v = 0; v < 6; v++) {
    b.d(ink, x - 3 - v * 1.4, h - tall + 2 + v, 7 + v * 2.8, 1)
    if (v) b.d(faded[3], x - 2 - v * 1.4, h - tall + 2 + v, 5 + v * 2.8, 1)
  }
  b.d(boards.light, x - 1, h - tall, 3, 2)
}

export const hillLamp = duskLamp({
  w: 40,
  h: 96,
  paint: lampPainted,
  glass: { x: 0, y: -77 },
  radius: 118,
  id: 'hill-lamp',
})

// ---- as far away again

const ghostly = still(28, 90, (b, w, h) => {
  const x = w / 2
  // It goes down into the fog and has no foot.
  for (let v = 20; v < h; v++) if (v < 50 || (v * 7) % 5 > (v - 50) / 9) b.d('#566a6d', x - 1, v, 3, 1)
  b.d('#566a6d', x - 6, 5, 13, 15)
  b.d('#d8b77a', x - 5, 6, 11, 13)
  b.d('#fff3bb', x - 2, 8, 5, 9)
  for (let v = 0; v < 4; v++) b.d('#566a6d', x - 3 - v * 2, v + 1, 7 + v * 4, 1)
})

const second = {
  always: true,
  layer: -3,
  start: (it) => (it.there = 0),
  step(it, w, dt) {
    const h = w.hero
    const first = { x: it.land.left + 8 * 16 + 8, y: it.land.top + 24 * 16 }
    const away = h.x - first.x
    it.x = first.x - away
    it.y = first.y + 8
    // Whoever stands under the first one sees one lamp. So does whoever goes round it.
    const goal = foggy(it.land) && away > 26 && it.x > it.land.left - 420 ? 1 : 0
    it.there += Math.max(-dt, Math.min(dt, goal - it.there))
  },
  paint(it, b) {
    if (it.there < 0.03) return
    const { ctx } = b
    const before = ctx.globalAlpha
    ctx.globalAlpha = before * it.there * 0.8
    ghostly(ctx, it.x, it.y)
    ctx.globalAlpha = before
    emit(ctx, R(it.x), it.y - 78, 70 * it.there, '#ffdf85', 0.9 * fogOver(it.land))
  },
}

// ---- the bench and the tree

// The hill falls away under it, and its right leg is the longer one.
const sunk = 13
const bench = decor({
  w: 44,
  h: 26 + sunk,
  paint(b, w, foot) {
    const h = foot - sunk
    // Of two boards, and one of them came from a boat: it still has a name on it nobody can read.
    for (const [x, deep] of [
      [6, 2],
      [w - 11, sunk],
    ])
      standing(b, x, h - 24, 24 + deep, 4)
    lying(b, 2, h - 23, w - 5, 4, { ...boards, body: reed[1], face: reed[2], light: reed[4], dark: ink })
    for (const x of [15, 18, 22, 24, 27]) b.d(reed[4], x, h - 21, 1 + (x % 2), 1)
    lying(b, 1, h - 12, w - 3, 5)
    b.d(reed[3], 9, h - 13, 6, 1)
  },
})

const tree = decor({
  w: 120,
  h: 118,
  layer: -4,
  paint(b, w, h) {
    // One wind has blown here all its life, from the east.
    const x = w - 34
    const way = [
      [x + 6, h + 4, 9],
      [x + 1, h - 22, 6],
      [x - 6, h - 46, 5],
      [x - 22, h - 66, 4],
      [x - 46, h - 78, 2.4],
      [x - 74, h - 80, 1],
    ]
    const arms = [
      [way[2], [x + 10, h - 70, 2.4], [x + 2, h - 92, 1]],
      [way[3], [x - 26, h - 88, 2.2], [x - 50, h - 104, 0.8]],
      [way[4], [x - 58, h - 70, 1.4], [x - 80, h - 62, 0.7]],
      [way[1], [x + 18, h - 34, 2], [x + 26, h - 42, 0.8]],
    ]
    for (const [n, tone] of ['#10172b', '#2b2a3a', '#4a4450'].entries()) {
      limb(b, tone, way, 1 - n * 1.6, -n * 0.8)
      for (const arm of arms) limb(b, tone, arm, 0.8 - n * 1.1, -n * 0.6)
    }
    // Leaves only where it could keep them, combed out flat.
    for (const [u, v, long, high] of [
      [-62, -90, 34, 9],
      [-36, -104, 40, 10],
      [-6, -96, 26, 8],
      [-78, -72, 26, 7],
    ])
      for (let n = 0; n < long * 2.4; n++) {
        const [du, dv] = [(b.rnd() - 0.5) * long, (b.rnd() - 0.5) * high]
        const tone = dv < -high * 0.18 ? reed[4] : dv < high * 0.2 ? reed[3] : reed[1]
        b.d(tone, x + u + du, h + v + dv + du * 0.12, 2 + b.rnd() * 5, 1 + (n % 3 === 0 ? 1 : 0))
      }
  },
})

export const hill = [
  at(8, 23, hillLamp),
  { id: 'lamp-in-the-fog', kind: second, free: true, x: 0, y: 0, w: 16, h: 90, twin: false },
  at(8, 23, source({ sound: 'hum', every: 5, hidden: true, range: 220, dy: -70, free: true })),
  at(10, 24, { kind: bench, w: 44, h: 26, dy: sunk }),
  at(5, 24, { kind: tree, w: 60, h: 100 }),
]
