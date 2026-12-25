import { mousePoses } from '../../kit/parts/creatures/mouse.js'
import { answer } from '../parts/answer.js'
import { high } from '../look/table.js'
import { broken } from '../tower/times.js'
import { block, brass, dark, face, gold, ink, light, linen, R, rim, wood, worn } from '../look/tones.js'
import { ball, burst, drifts, rings, wisp } from './draw.js'

// What answers in the three storeys that fall. Columns and rows are those of the storey.

// ---- the belfry

// Swallows built on the beam where nobody comes. They look out as soon as there is somebody.
const swallows = answer({
  on: 'belfry',
  col: 6,
  row: 4,
  dx: 6,
  h: 20,
  says: 'Look',
  voice: 'swallow',
  draw(b, x, y, age, it, w) {
    const { d } = b
    const near = Math.abs(w.hero.x - x) < 60 && Math.abs(w.hero.y - y) < 60
    const out = age >= 0 && age < 3 ? 6 : near ? 3 : 1
    for (const [n, u] of [-6, 0, 6].entries()) {
      const top = y - 8 - R(out * (n === 1 ? 1 : 0.7))
      d(ink, x + u - 2, top, 6, 8)
      d('#5e5470', x + u - 1, top + 1, 4, 6)
      d('#c57351', x + u - 1, top + 3, 4, 2)
      // They open their beaks for whatever comes, and for her.
      if (out === 6) d(light, x + u, top - 1, 2, 3)
    }
    for (let v = 0; v < 8; v++) {
      const half = 11 - R(v * v * 0.12)
      d(ink, x - half - 1, y - 8 + v, 2 * half + 3, 1)
      d(v % 3 ? '#8f4d49' : '#a8664f', x - half, y - 8 + v, 2 * half + 1, 1)
    }
    for (const u of [-8, -2, 5]) d(light, x + u, y - 5, 3, 1)
  },
})

const kettle = answer({
  on: 'belfry',
  col: 16,
  row: 10,
  dx: -4,
  h: 30,
  says: 'Lift',
  voice: ['kettle', 'clank'],
  there: (t) => t < 39,
  draw(b, x, y, age) {
    // The lid goes up a hand's breadth, and what was under it comes out.
    if (age < 0 || age > 2.4) return
    const up = R(9 * Math.sin(Math.min(1, age / 2.4) ** 0.6 * Math.PI))
    b.d(ink, x - 5, y - 30 - up, 11, 4)
    b.d('#96747a', x - 4, y - 29 - up, 9, 2)
    b.d(ink, x - 1, y - 32 - up, 3, 2)
    for (const u of [-4, 0, 4]) wisp(b, x + u, y - 28, age, { tone: linen, high: 34 + u, lasts: 2.4 })
  },
})

const oilCan = answer({
  on: 'belfry',
  col: 21,
  row: 10,
  h: 18,
  says: 'Press',
  voice: ['plip', 'squeak'],
  draw(b, x, y, age) {
    if (age < 0) return
    // One drop, thick and golden, and then the place where it lies.
    const fall = Math.min(1, Math.max(0, (age - 0.3) / 0.5))
    if (fall < 1) {
      b.d(ink, x - 7, y - 16 + R(14 * fall * fall), 4, 5)
      b.d(gold, x - 6, y - 15 + R(14 * fall * fall), 2, 3)
    } else {
      b.d(gold, x - 10, y - 1, 9, 1)
      b.d(rim, x - 8, y - 1, 2, 1)
    }
  },
})

// ---- the supper

const plates = answer({
  on: 'supper',
  col: 15,
  row: 8,
  dx: 2,
  w: 18,
  h: 44,
  says: 'Tap',
  voice: ['porcelain', 'glass-chime', 'spoon'],
  there: (t) => t < broken.supperRoof + 0.4 || t > 16,
  draw(b, x, y, age) {
    rings(b, x + 10, y - 40, age, { r: 13 })
    rings(b, x + 10, y - 30, age - 0.25, { r: 9 })
  },
})

// Somebody has always lived behind the lower door, and eats as well as the guests.
const larder = answer({
  on: 'supper',
  col: 17,
  row: 8,
  dx: -4,
  w: 16,
  h: 20,
  says: 'Open',
  voice: ['creak', 'mouse'],
  draw(b, x, y, age) {
    if (age < 0 || age > 5) return
    b.d(ink, x - 9, y - 18, 18, 15)
    b.d('#2f1f36', x - 8, y - 17, 16, 13)
    b.d(ink, x + 8, y - 18, 5, 15)
    b.d(face, x + 9, y - 17, 3, 13)
    const eats = Math.floor(age * 6) % 2
    mousePoses[age < 0.3 ? 2 : 2 + eats](b, x - 1, y - 4, -1)
    b.d(light, x - 7, y - 7, 3, 3)
  },
})

const candles = answer({
  on: 'supper',
  col: 4,
  row: 8,
  dx: 4,
  w: 30,
  h: 40,
  reach: 8,
  says: 'Blow',
  voice: 'puff',
  busy: (it) => it.land.kept.t < 0 || it.land.state.snuffed,
  // Four seconds of the fall later they burn again. They have been doing this for a long time.
  lives(it, w) {
    const { state, kept } = it.land
    state.snuffed = it.touched !== null && kept.t - it.touched < 4 && w.time > it.real
  },
  draw(b, x, y, age, it) {
    if (!it.land.state.snuffed) return
    for (const u of [4, 34]) wisp(b, x + u, y - high - 13, age, { high: 30 })
  },
})

// One of them has put her bag down beside her chair. There is something in it that is meant for a dog.
const bag = answer({
  on: 'supper',
  col: 2,
  row: 8,
  dx: 6,
  w: 16,
  h: 14,
  says: 'Look',
  voice: 'rustle',
  draw(b, x, y, age) {
    const open = age >= 0 && age < 3
    if (open) {
      const up = R(Math.min(1, age * 4) * 7)
      b.d(ink, x - 3, y - 12 - up, 5, 10)
      b.d(rim, x - 2, y - 11 - up, 3, 8)
      for (const u of [-4, 1]) {
        b.d(ink, x + u - 1, y - 14 - up, 5, 5)
        b.d(rim, x + u, y - 13 - up, 3, 3)
      }
    }
    block(b, x - 7, y - 9, 15, 8, '#5e5470', '#7f6474', worn)
    b.d(ink, x - 1, y - 8, 3, 3)
    b.d(gold, x, y - 7, 1, 1)
    if (!open) {
      b.d(ink, x - 4, y - 14, 9, 2)
      b.d(ink, x - 5, y - 13, 2, 4)
      b.d(ink, x + 4, y - 13, 2, 4)
    }
  },
})

// ---- the workshop

const inShop = (t) => t < broken.workshop

// A drawer, and in it a drawer, and in that one a drawer.
const drawers = answer({
  on: 'workshop',
  col: 3,
  row: 8,
  dx: 8,
  w: 20,
  h: 16,
  there: inShop,
  says: 'Open',
  voice: ['wood', 'latch', 'click'],
  draw(b, x, y, age, it) {
    if (age < 0) return
    const many = Math.min(3, ((it.times - 1) % 4) + 1)
    if (it.times % 4 === 0) return
    for (let n = 0; n < many; n++) {
      const [w, h] = [22 - n * 6, 11 - n * 3]
      const out = n === many - 1 ? R(Math.min(1, age * 5) * 4) : 4
      const [u, v] = [x - (w >> 1), y - 14 + n * 4 - n]
      b.d(ink, u - 1, v - 1, w + 2, h + out)
      b.d(n % 2 ? '#a05a4d' : wood, u, v, w, h + out - 2)
      b.d(light, u, v, w, 1)
      b.d('#2f1f36', u + 2, v + 2, w - 4, 3)
      b.d(gold, u + (w >> 1) - 1, v + h - 2 + out - 2, 3, 1)
    }
    // In the smallest lies a screw.
    if (many === 3) b.d(rim, x - 1, y - 6, 2, 2)
  },
})

// The clockmaker's glass. Who looks into it is looked at.
const lens = answer({
  on: 'workshop',
  col: 10,
  row: 8,
  dx: -2,
  w: 18,
  h: 40,
  there: inShop,
  says: 'Look',
  voice: 'lens-click',
  draw(b, x, y, age) {
    if (age < 0 || age > 3) return
    const [u, v] = [x + 26, y - 60]
    ball(b, u, v, 13, gold)
    ball(b, u, v, 11, linen)
    b.line(ink, u - 9, v + 10, u - 15, y - 40, 3)
    b.line(brass, u - 9, v + 10, u - 15, y - 40, 1)
    // It blinks once, slowly.
    const lid = age > 1 && age < 1.5
    if (lid) {
      b.d(ink, u - 7, v, 15, 2)
      return
    }
    b.disk('#8f4d49', u + 1, v, 6)
    b.disk(ink, u + 1, v, 4)
    b.d(rim, u + 2, v - 3, 2, 2)
    b.d(ink, u - 8, v - 7, 17, 1)
    for (const s of [-6, -1, 5]) b.d(ink, u + s, v - 10, 1, 3)
  },
})

// A bird of tin with a key in its back. Wound up it goes as long as time goes.
const tinBird = answer({
  on: 'workshop',
  col: 13,
  row: 8,
  dx: -8,
  w: 14,
  h: 34,
  there: inShop,
  says: 'Wind',
  voice: 'key-ratchet',
  draw({ d }, x, y, age) {
    const runs = age >= 0 && age < 8
    const step = runs ? Math.floor(age * 5) : 0
    const hop = step % 2 ? 2 : 0
    // To and fro on the bench.
    const lap = step % 16
    const u = x - (runs ? (lap < 8 ? lap : 16 - lap) * 2 : 0)
    const dir = runs && lap >= 8 ? 1 : -1
    const v = y - 24 - hop
    d(ink, u - 5, v - 9, 11, 8)
    d('#7fa6b4', u - 4, v - 8, 9, 6)
    d(rim, u - 4, v - 8, 9, 1)
    d(ink, u + dir * 5 - 2, v - 13, 6, 6)
    d('#7fa6b4', u + dir * 5 - 1, v - 12, 4, 4)
    d(light, u + dir * 9 - (dir < 0 ? 0 : 0), v - 10, 2, 1)
    d(ink, u - 1, v - 1, 1, 1 + hop)
    d(ink, u + 2, v - 1, 1, 1 + hop)
    // The key turns.
    const wide = runs ? [4, 2, 1, 2][step % 4] : 4
    d(ink, u - 1, v - 12, 2, 4)
    d(gold, u - (wide >> 1), v - 14, wide, 3)
  },
})

const shavings = answer({
  on: 'workshop',
  col: 7,
  row: 8,
  w: 20,
  h: 8,
  there: inShop,
  says: 'Kick',
  voice: ['rustle', 'coin'],
  draw(b, x, y, age) {
    if (age < 0) {
      b.d(ink, x - 9, y - 3, 19, 3)
      for (let u = -8; u < 9; u += 3) b.d(u % 2 ? light : gold, x + u, y - 2 - (u % 2 ? 1 : 0), 3, 1)
      return
    }
    burst(b, x, y - 2, age, { n: 11, up: 22, wide: 46, tones: [light, gold, rim, dark] })
  },
})

const feathers = answer({
  on: 'belfry',
  col: 2,
  row: 10,
  w: 26,
  h: 8,
  says: 'Blow',
  voice: 'puff',
  draw(b, x, y, age) {
    if (age < 0) for (const u of [-9, -2, 6]) b.d(linen, x + u, y - 1, 5, 1)
    drifts(b, x, y - 1, age, { tones: [linen, rim, worn], long: 4 })
  },
})

export const inTheTower = [
  [swallows, kettle, oilCan, feathers],
  [plates, larder, candles, bag],
  [drawers, lens, tinBird, shavings],
]
