import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { toy } from '../../kit/parts/toy.js'
import { windAt } from '../../kit/parts/currents/winds.js'
import { prompts } from '../../words.js'
import { emit } from '../../../lighting/lights.js'
import { ribbon, whirl } from '../parts/flutter.js'
import { luggage } from './inn.js'
import { block, blue, brass, green, pale, piece, red, steel, trestle, wood } from './wood.js'

// The west: a stop on a tree stump, nine nests, and the last house before the edge.
const R = Math.round
const S = Math.sin

/** The bell nobody waits for. It is wound with a red rag so that it does not wake the nests. */
const bell = toy({
  id: 'stop-bell',
  w: 26,
  h: 52,
  word: prompts.ring,
  lasts: 2.4,
  does: (it, w) => void w.noise('bell', it.x, it.y - 40, { volume: 0.5, pitch: 0.8 }),
  paint(b, x, y, u) {
    block(b, x - 9, y - 50, 4, 50, wood)
    block(b, x - 9, y - 52, 20, 4, wood)
    b.line('#d48a59', x - 5, y - 40, x + 3, y - 48, 2)
    const swing = u ? 5 * S(u * 26) * (1 - u) : 0
    for (let v = 0; v < 11; v++) {
      const half = v < 2 ? 2 : v < 8 ? 4 : 6
      const at = x + 6 + (swing * v) / 11
      b.d(ink, at - half - 1, y - 48 + v, half * 2 + 2)
      b.d('#d99a52', at - half, y - 48 + v, half * 2)
      b.d('#ffe08a', at - half + 1, y - 48 + v, 2)
    }
    b.d('#c2453f', x + 4 + swing, y - 38, 4, 4)
    b.d('#8a2f3c', x + 5 + swing * 1.4, y - 34, 2, 5)
  },
})

/** A bicycle that was leant here for a minute. The stump has grown over its front wheel. */
const bicycle = toy({
  id: 'bicycle',
  w: 50,
  h: 34,
  word: prompts.turn,
  lasts: 2.6,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 14, { volume: 0.5 }),
  paint(b, x, y, u) {
    const a = u ? 14 * (1 - (1 - u) ** 2) : 0.4
    for (const side of [-14, 15]) {
      b.disk(ink, x + side, y - 10, 10)
      b.disk('#8a7f9e', x + side, y - 10, 9)
      b.disk('#2b2446', x + side, y - 10, 8)
      for (let n = 0; n < 3; n++) {
        const turn = (side < 0 ? a : 0.7) + (n * Math.PI) / 3
        const [c, s] = [8 * Math.cos(turn), 8 * S(turn)]
        b.line('#6f7390', x + side - c, y - 10 - s, x + side + c, y - 10 + s, 1)
      }
    }
    for (const [from, to] of [
      [[-14, -10], [-7, -22]],
      [[-7, -22], [9, -23]],
      [[-14, -10], [1, -10]],
      [[1, -10], [-7, -22]],
      [[1, -10], [9, -23]],
      [[9, -23], [15, -10]],
    ]) {
      b.line(ink, x + from[0], y + from[1], x + to[0], y + to[1], 3)
      b.line('#c2453f', x + from[0], y + from[1], x + to[0], y + to[1], 1)
    } // prettier-ignore
    block(b, x - 11, y - 26, 8, 2, wood)
    b.line(ink, x + 9, y - 23, x + 8, y - 29, 2)
    b.line('#ffe08a', x + 4, y - 29, x + 11, y - 29, 1)
    // Wood has no hurry, and is stronger.
    for (let v = 0; v < 15; v++) {
      const half = 3 + v * 0.55
      b.d(ink, x + 20 - half - 1, y - 15 + v, half * 2 + 2)
      b.d(v % 5 ? '#6d3945' : '#573046', x + 20 - half, y - 15 + v, half * 2)
      b.d('#9f514b', x + 20 - half, y - 15 + v, 2)
    }
    b.d('#8fae62', x + 15, y - 14, 7, 2)
    b.d('#4d7a56', x + 13, y - 12, 6, 1)
  },
})

const waiting = piece(46, 24, (b, w, h) => {
  trestle(b, 1, h - 11, 44, 11, wood)
  block(b, 1, h - 22, 44, 4, wood)
  for (const u of [4, 39]) b.d('#6d3945', u, h - 18, 2, 7)
  // Somebody's place is taken: gloves, one on the other.
  b.d(ink, 27, h - 14, 9, 3)
  b.d('#5fb7c6', 28, h - 14, 7, 2)
})

/** A nest of straw between twigs. Somebody small is at home, unless it is touched. */
const nest = (n) =>
  toy({
    id: 'nest-' + n,
    w: 16,
    reach: 5,
    h: 16,
    word: prompts.look,
    lasts: 2.2,
    does(it, w) {
      w.noise('bird', it.x, it.y - 10, { note: n % 5, volume: 0.6 })
      // Eight of them shed straw, whatever one does.
      w.puff({ x: it.x, y: it.y - 6, vx: windAt(w, it.x, it.y - 8) * 0.3, vy: -14, spread: 24, count: 5, gravity: 70, life: 1.3, size: 2, colors: ['#ffcc87', '#d99a52', '#e4dc92'] }) // prettier-ignore
    },
    paint(b, x, y, u, it, t) {
      const up = u ? R(5 * Math.min(1, 3 * S(u * Math.PI))) : R((t * 0.3 + n * 0.37) % 1 > 0.8 ? 2 : 0)
      const coat = [['#c2453f', '#ee8a5e'], ['#2f7f97', '#5fb7c6'], ['#d99a52', '#ffe08a']][n % 3] // prettier-ignore
      if (up) {
        for (const [i, side] of (n % 2 ? [-5, 4] : [0]).entries()) {
          const v = y - 9 - up + i
          b.d(ink, x + side - 3, v - 1, 7, 9)
          b.d(coat[0], x + side - 2, v, 5, 8)
          b.d(coat[1], x + side - 2, v, 3, 2)
          b.d(ink, x + side, v + 2, 1, 1)
          b.d('#ffe08a', x + side - 4, v + 2, 2, u && S(u * 40) > 0 ? 2 : 1)
        }
      }
      for (let v = 0; v < 8; v++) {
        const half = 13 - (v * v) / 9
        b.d(ink, x - half - 1, y - 8 + v, half * 2 + 2)
        b.d(['#d99a52', '#a5643c', '#8d4c47'][Math.min(2, v >> 1)], x - half, y - 8 + v, half * 2)
      }
      for (let i = 0; i < 9; i++) {
        const lean = ((i * 5 + n * 3) % 7) - 3
        b.line(i % 3 ? '#ffcc87' : '#e4dc92', x - 12 + i * 2.6, y - 8 + (i % 3), x - 9 + i * 2.6 + lean, y - 4 + (i % 2), 1) // prettier-ignore
      }
      for (const side of [-1, 1])
        b.line('#d48a59', x + side * 11, y - 7, x + side * (15 + (n % 3)), y - 11 - (n % 2), 1)
    },
  })

// ---- the loft of the crow, over all of it ----

const crowsChair = piece(40, 36, (b, w, h) => {
  // An armchair that was too wide for the door, so there is no door.
  block(b, 6, h - 32, 26, 24, green)
  for (const [u, v] of [[11, 27], [18, 25], [25, 27], [14, 20], [22, 20]]) b.d('#2c4a45', u, h - v, 2, 2)
  block(b, 2, h - 18, 8, 14, green)
  block(b, 28, h - 18, 8, 14, green)
  block(b, 9, h - 13, 20, 7, ['#8a2f3c', '#c2453f', '#ee8a5e'])
  for (const u of [5, 30]) block(b, u, h - 4, 3, 4, wood)
  // One arm has been picked open, and it is full of buttons.
  b.d('#fff3bb', 29, h - 17, 5, 3)
  b.d('#5fb7c6', 30, h - 13, 2, 2)
  b.d('#ffe08a', 33, h - 11, 2, 2)
  b.d('#ee8a5e', 31, h - 8, 2, 2)
}) // prettier-ignore

/** Everything that shines, sorted by how much. */
const hoard = piece(62, 40, (b, w, h) => {
  const { d, disk } = b
  for (const v of [13, 26, 39]) block(b, 0, h - v + 9, 60, 3, wood)
  for (const u of [1, 56]) block(b, u, h - 40, 3, 40, wood)
  for (let n = 0; n < 7; n++) {
    const u = 8 + n * 7
    disk(ink, u, h - 34, 3)
    disk(['#ffe08a', '#d99a52', '#b9b0b8'][n % 3], u, h - 34, 2)
    d('#fff3bb', u - 1, h - 35, 1, 1)
    // Spoons, handles, one glass eye.
    if (n % 2) {
      d('#b9b0b8', u, h - 24, 1, 7)
      disk('#b9b0b8', u, h - 23, 1, 2)
    } else block(b, u - 2, h - 22, 5, 5, [brass, steel, blue][(n >> 1) % 3])
    if (n < 5) block(b, u - 2, h - 9, 6, 5 + (n % 2), [steel, brass, pale][n % 3])
  }
  disk('#fff3bb', 49, h - 7, 3)
  disk('#2f7f97', 49, h - 7, 2)
  d(ink, 49, h - 7)
})

const rug = still(60, 5, (b, w, h) => {
  for (let u = 0; u < 58; u++)
    b.d(['#8a2f3c', '#c2453f', '#d99a52', '#c2453f'][(u >> 2) % 4], 1 + u, h - 3, 1, 3)
  for (const u of [0, 58]) for (let v = 0; v < 3; v++) b.d('#ffcc87', u, h - 3 + v, 2, v % 2)
})

// ---- the last house ----

/** Whoever holds one into the wind lets it go. There are always more. */
const rags = toy({
  id: 'rags',
  w: 26,
  h: 20,
  word: prompts.pull,
  lasts: 2.4,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 12),
  lives(it, w) {
    if (w.ticks % 6 === 0) it.air = windAt(w, it.x, it.y - 24)
  },
  paint(b, x, y, u, it) {
    if (u) {
      const far = u * u * (it.air || 60) * 1.7
      const [fx, fy] = [x + far, y - 14 - 46 * S(u * 2.4)]
      for (let i = 0; i < 12; i++) b.d(i % 5 ? '#c2453f' : '#ee8a5e', fx + i * Math.sign(it.air || 1), fy + 2.4 * S(i * 0.6 - u * 40), 1, 3) // prettier-ignore
    }
    for (let v = 0; v < 11; v++) {
      const half = 9 + v * -0.2 + (v < 2 ? 2 : 0)
      b.d(ink, x - half - 1, y - 11 + v, half * 2 + 2)
      b.d(v % 3 ? '#d99a52' : '#a5643c', x - half, y - 11 + v, half * 2)
    }
    for (let n = 0; n < 5; n++) {
      b.disk(n % 2 ? '#c2453f' : '#8a2f3c', x - 7 + n * 3.4, y - 12 - (n % 2), 3)
      b.d('#ee8a5e', x - 9 + n * 3.4, y - 14 - (n % 2), 2, 1)
    }
    b.line('#c2453f', x + 8, y - 12, x + 11, y - 4, 2)
  },
})

/**
 * A whole attic the tree has closed over. Somebody is still at home there: whoever comes running by finds the
 * light out, and whoever sits still is waved to.
 */
const attic = {
  layer: 0,
  start: (it) => (it.fear = 0),
  light: (it) => (it.fear > 0 ? null : { x: it.x, y: it.y - 24, radius: 46 }),
  step(it, w, dt) {
    const h = w.hero
    const near = Math.abs(h.x - it.x) < 330 && Math.abs(h.y - it.y) < 180
    if (near && Math.abs(h.vx) > 150) it.fear = 2.5
    else it.fear = Math.max(0, it.fear - dt)
  },
  paint(it, b, w) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    // The gable, with bark round it like lips.
    for (let v = 0; v < 74; v++) {
      const half = v < 44 ? 4 + v * 0.78 : 38 - (v - 44) * 0.25
      d('#6d3945', x - half - 6, y - 74 + v, half * 2 + 12)
      d(ink, x - half - 3, y - 74 + v, half * 2 + 6)
      d(v < 44 && v % 6 < 4 ? '#8d4c47' : '#573046', x - half, y - 74 + v, half * 2)
      if (v < 44) d(v % 6 ? '#c57351' : '#d48a59', x - half, y - 74 + v, 5)
      if (v > 46) d(v % 5 ? '#7a5148' : '#4a2f4a', x - half + 3, y - 74 + v, half * 2 - 6)
    }
    disk(ink, x, y - 24, 13, 15)
    disk('#9f514b', x, y - 24, 12, 14)
    const lit = it.fear <= 0
    disk(lit ? '#ffbe74' : '#28264a', x, y - 24, 9, 11)
    if (lit) {
      disk('#ffe59a', x - 2, y - 28, 5, 6)
      d('#6d3945', x + 1, y - 25, 7, 12)
      disk('#6d3945', x + 4, y - 27, 3)
      if (w.quiet >= 1) d('#6d3945', x - 2 + (w.reduced ? 0 : R(S(w.time * 5))), y - 30, 2, 7)
      emit(b.ctx, x, y - 24, 46, 0xffbe74, 0.8)
    }
    d('#9f514b', x - 1, y - 35, 2, 22)
    d('#9f514b', x - 9, y - 25, 18, 2)
    // A weathercock, half in the wood. It shows the way the wind blew then.
    d(ink, x - 2, y - 92, 5, 19)
    d('#d48a59', x - 1, y - 91, 2, 18)
    d('#d48a59', x - 10, y - 87, 21, 2)
    d('#d99a52', x - 9, y - 92, 7, 5)
    d('#ffe08a', x - 10, y - 95, 4, 4)
    d('#c2453f', x - 9, y - 97, 3, 2)
  },
}

/**
 * The last train that came up here. It waited for a while, and the tree was not to blame. Whoever sits in it still
 * does, and turns a page now and then.
 */
const carriage = {
  layer: 0,
  light: (it) => ({ x: it.x, y: it.y - 22, radius: 60 }),
  paint(it, b, w) {
    const { d, disk } = b
    const [x, y] = [R(it.x), R(it.y)]
    const t = w.reduced ? 0 : w.time
    // The bark has closed over both its ends.
    for (let u = -64; u <= 64; u++) {
      const open = 21 * Math.sqrt(Math.max(0, 1 - (u / 65) ** 4)) + 1.6 * S(u * 0.4)
      d('#6d3945', x + u, y - 22 - open - 3, 1, open * 2 + 6)
      d(ink, x + u, y - 22 - open, 1, open * 2)
      const [top, foot] = [Math.max(-20, -open + 2), Math.min(18, open - 2)]
      if (foot <= top) continue
      d('#28506e', x + u, y - 22 + top, 1, foot - top)
      if (top < -13) d('#2f7f97', x + u, y - 22 + top, 1, -13 - top)
      if (foot > 9) d('#d99a52', x + u, y - 13, 1, 1)
      if (foot > 14) d('#1f2438', x + u, y - 8, 1, foot - 14)
    }
    for (let n = 0; n < 4; n++) {
      const left = x - 50 + n * 26
      d(ink, left - 1, y - 34, 21, 18)
      d(n === 2 ? '#c5743f' : '#ffbe74', left, y - 33, 19, 16)
      d(n === 2 ? '#d99a52' : '#ffdf9a', left, y - 33, 19, 5)
      d('#8a2f3c', left, y - 33, 3, 12)
      d('#c2453f', left, y - 33, 2, 12)
    }
    // One with a paper, one asleep against the glass, one who looks out as soon as somebody sits down over there.
    const page = t % 9 < 0.5 ? 3 : 0
    disk('#573046', x - 37, y - 27, 3)
    d('#573046', x - 41, y - 24, 8, 7)
    d('#fff3bb', x - 46 + page, y - 25, 6 - page, 8)
    disk('#573046', x - 9, y - 25 + (S(t) > 0.4 ? 1 : 0), 3)
    d('#573046', x - 15, y - 22, 9, 5)
    disk('#573046', x + 40 - (w.quiet >= 1 ? 3 : 0), y - 28, 3)
    d('#573046', x + 36, y - 25, 9, 8)
    emit(b.ctx, x - 20, y - 24, 60, 0xffbe74, 0.6)
  },
}

const underHouse = piece(56, 26, (b, w) => {
  for (let n = 0; n < 3; n++) {
    const u = 6 + n * 19
    b.d('#d48a59', u + 4, 0, 1, 10 + (n % 2) * 4)
    const v = 10 + (n % 2) * 4
    block(b, u, v, 9, 8, [red, blue, wood][n])
    for (let i = 0; i < 4; i++) b.d(i % 2 ? '#8fae62' : '#4d7a56', u - 1 + i * 3, v - 3 - (i % 2), 3, 4)
    for (let i = 0; i < 9; i++) b.d(i % 3 ? '#4d7a56' : '#8fae62', u + 7 + R(S(i)), v + i, 2, 1)
  }
  void w
}, { layer: -2 }) // prettier-ignore

const homes = [
  [21, 15, 0],
  [24, 14, 4],
  [26, 14, 6],
  [29, 14, 2],
  [31, 15, 2],
  [36, 17, 0],
  [38, 17, 2],
  [40, 17, 4],
]
export const atStation = [
  at(12, 4, { ...bell, dx: 4 }),
  at(7, 4, { ...bicycle, dx: 0 }),
  at(2, 4, { ...waiting, dx: 6 }),
  at(4, 4, { ...luggage(2), dx: 12 }),
  at(1, 4, whirl({ up: 40, r: 9, first: 3, dx: -4 })),
  homes.map(([col, row, dx], n) => at(col, row, { ...nest(n + 1), dx })),
  at(26, 6, { ...crowsChair, dx: 0 }),
  at(33, 6, { ...hoard, dx: 8 }),
  at(33, 6, { kind: { layer: -1, paint: (it, b) => rug(b.ctx, it.x, it.y) }, w: 60, h: 5, dx: -28 }),
  at(19, 35, { ...rags, dx: 8 }),
  at(27, 35, ribbon({ up: 26, dx: 0 })),
  at(38, 30, { ...underHouse, free: true, dx: 0, dy: 8 }),
  at(8, 18, { kind: carriage, id: 'carriage', free: true, w: 132, h: 46 }),
  at(8, 39, { kind: attic, id: 'attic', free: true, w: 84, h: 96 }),
].flat()
