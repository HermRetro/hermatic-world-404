import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { load } from '../../kit/parts/loads/load.js'
import { oldMirror } from '../../kit/parts/oddities/shadows.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, cloth, ink, iron, paper, piece, R, wood } from './tones.js'

// Interval: a film that bridges the time until something begins. It has been running for years.

// ---- the film

const [wide, tall] = [88, 64]
const screen = still(wide, tall + 24, ({ d }) => {
  for (const x of [8, wide - 10]) d('#605878', x, 0, 1, 24)
  d(ink, 0, 22, wide, tall + 2)
  d(wood[2], 1, 23, wide - 2, 3)
  d(wood[4], 1, 23, wide - 2, 1)
  d('#b9a684', 3, 26, wide - 6, tall - 6)
  d(ink, 1, tall + 18, wide - 2, 4)
  d(wood[2], 2, tall + 19, wide - 4, 2)
})

// How the pot grows. Just before it is finished the film jumps back.
const film = 17
const grown = (u) => Math.min(1, u * 1.12)
const potAt = (u, y, wobble) => {
  // Half its width, `y` from 0 at the foot to 1 at the rim.
  const lump = 11 * Math.sqrt(Math.max(0, 1 - y * y))
  const pot = 6 + 6 * Math.sin(y * 2.5 + 0.35) + 2.5 * y * y
  return lump + (pot - lump) * u + wobble * Math.sin(y * 4)
}
function hands({ d, disk }, x, y, high, way) {
  const tone = ['#6b5a5a', '#8d7b6c']
  d(tone[0], x + way * 22 - 9, y - high * 0.4, 18, 30)
  disk(tone[0], x + way * 17, y - high * 0.55, 8, 7)
  disk(tone[1], x + way * 16, y - high * 0.6, 6, 5)
  for (let n = 0; n < 4; n++)
    d(tone[n % 2], x + way * (11 - (n % 2)) - (way > 0 ? 1 : 6), y - high * 0.62 + n * 4 - 5, 8, 3)
  d(tone[1], x + way * 12 - 2, y - high - 1, 4, 8)
}
function projected(b, x, y, it, t) {
  const { d, ctx } = b
  ctx.save()
  ctx.beginPath()
  ctx.rect(x + 4, y + 27, wide - 8, tall - 8)
  ctx.clip()
  const u = it.shown / film
  const [cx, foot] = [x + wide / 2, y + tall + 10]
  const g = grown(u)
  const high = 12 + 24 * g
  const wobble = it.wobbles * Math.sin(t * 9) * 3
  d('#d8c7a0', x + 3, y + 26, wide - 6, tall - 6)
  d('#c4b08a', x + 3, foot - 6, wide - 6, 20)
  for (let v = 0; v < high; v++) {
    const half = potAt(g, v / high, wobble)
    d('#5c4b4b', cx - half, foot - 4 - v, half * 2, 1)
    d('#8d7565', cx - half + 1, foot - 4 - v, half * 0.8, 1)
    if (((v + (it.turned >> 0)) & 7) === 0) d('#4a3d40', cx - half + 2, foot - 4 - v, half, 1)
  }
  d('#4a3d40', cx - 26, foot - 4, 52, 4)
  d('#6b5a5a', cx - 26, foot - 4, 52, 1)
  hands(b, cx, foot - 4, high, -1)
  hands(b, cx, foot - 4, high, 1)
  // A scratch wanders over the film, and at the place where it is glued it goes dark.
  d('#efe2bd', x + 12 + ((it.shown * 3) % 60), y + 26, 1, tall)
  if (it.shown < 0.5) d('#4a3d40', x + 3, y + 26, wide - 6, R((1 - it.shown * 2) * tall))
  ctx.restore()
}

// The wheel in the room belongs to the film: whoever kicks it makes the hands hurry.
const wheel = still(46, 34, ({ d, disk }) => {
  for (const x of [5, 36]) box(d, x, 12, 5, 22, wood)
  d(ink, 20, 10, 6, 17)
  d(iron[3], 21, 10, 2, 16)
  disk(ink, 23, 27, 17, 4)
  disk(iron[2], 23, 26, 16, 3)
  box(d, 3, 14, 40, 5, wood)
  d(ink, 9, 6, 28, 5)
  d(iron[2], 10, 7, 26, 3)
  d(iron[4], 10, 7, 26, 1)
})
const pottery = toy({
  id: 'wheel',
  w: 46,
  h: 34,
  layer: -2,
  word: prompts.kick,
  lasts: 1.6,
  busy: 0.4,
  does(it, w) {
    it.wobbles = 1
    w.noise('ratchet', it.x, it.y - 8, { soft: true })
  },
  lives(it, w, dt) {
    it.shown ??= 5
    it.turned ??= 0
    it.wobbles = Math.max(0, (it.wobbles ?? 0) - dt * 0.5)
    const pace = w.reduced ? 0 : 1 + it.wobbles * 3
    it.shown += dt * pace
    it.turned += dt * pace * 7
    if (it.shown < film) return
    it.shown = 0
    w.noise('clack', it.x, it.y - 90, { soft: true })
  },
  paint(b, x, y, u, it, t) {
    const [left, top] = [x - wide / 2, y - 152]
    screen(b.ctx, x, y - 152 + tall + 24)
    projected(b, left, top, it, t)
    emit(b.ctx, x, y - 90, 96, '#e8d3a0', 0.55)
    wheel(b.ctx, x, y)
    // Clay that nobody has cut off yet, and a mark that shows how it turns.
    for (let v = 0; v < 9; v++) {
      const half = 8 - (v * v) / 14
      b.d(
        v > 6 ? '#c9a48a' : '#8d6a5c',
        x - half + R(it.wobbles * Math.sin(t * 9 + v)),
        y - 29 - v,
        half * 2,
        1,
      )
    }
    b.d('#fff3bb', x - 13 + R(12 + 12 * Math.cos(it.turned ?? 0)), y - 27, 2, 1)
  },
})

// ---- the projector on its bracket, with the way of its light

const projector = piece(
  50,
  52,
  ({ d, disk }) => {
    for (const [x, y] of [
      [13, 11],
      [32, 9],
    ]) {
      disk(ink, x, y, 11)
      disk(iron[2], x, y, 10)
      disk(iron[1], x, y, 8)
      for (const [u, v] of [
        [0, -5],
        [5, 2],
        [-5, 2],
      ])
        disk(ink, x + u, y + v, 2)
    }
    box(d, 8, 19, 30, 19, iron)
    d(ink, 38, 25, 7, 8)
    d('#fff3bb', 43, 26, 2, 6)
    for (const y of [24, 27, 30]) d(iron[0], 12, y, 12, 1)
    box(d, 0, 38, 46, 5, wood)
    for (let n = 0; n < 9; n++) d(wood[2], n, 43 + n, 2, 2)
  },
  {
    layer: -3,
    live(it, { d, ctx }, w, t) {
      const [x, y] = [R(it.x) + 20, R(it.y) - 23]
      const turn = w.reduced ? 0 : Math.floor(t * 3) % 3
      for (const [u, v] of [
        [-32, -18],
        [-13, -20],
      ])
        d(wood[4], x + u + [0, 4, -4][turn], y + v + [-4, 3, 3][turn], 2, 2)
      ctx.save()
      ctx.globalAlpha *= 0.1
      for (let n = 0; n < it.throws; n += 4) d('#fff3bb', x + n, y - R(n * 0.32), 4, 4 + R(n * 0.7))
      ctx.restore()
      emit(ctx, x, y, 34, '#ffe9b0', 0.5)
    },
  },
)

// ---- the right side: a chair, a clock, the fire

/** A clock that has only a second hand, and it goes round quite correctly. */
const clock = piece(
  36,
  36,
  ({ d, disk }) => {
    disk(ink, 18, 18, 17)
    disk(wood[3], 18, 18, 16)
    disk(wood[4], 17, 17, 14)
    disk(ink, 18, 18, 14)
    disk('#fff5d9', 18, 18, 13)
    for (let n = 0; n < 12; n++) {
      const a = (n * Math.PI) / 6
      d(n % 3 ? '#a9a2c0' : ink, 17 + Math.cos(a) * 11, 17 + Math.sin(a) * 11, 2, 2)
    }
  },
  {
    layer: -4,
    live(it, { d, line }, w, t) {
      const [x, y] = [R(it.x), R(it.y) - 18]
      const s = Math.floor(w.reduced ? 41 : w.time) % 60
      const a = (s * Math.PI) / 30 - Math.PI / 2
      line('#9f514b', x, y, x + R(Math.cos(a) * 10), y + R(Math.sin(a) * 10))
      d(ink, x - 1, y - 1, 3, 3)
      // A moth that has taken it for a lamp follows the hand, a little behind.
      const b = a - 0.6 + 0.2 * Math.sin(t * 3)
      const [u, v] = [x + R(Math.cos(b) * 21), y + R(Math.sin(b) * 21)]
      const open = w.reduced || Math.floor(t * 2.8) % 2
      d('#e8d3a0', u, v, 1, 3)
      d('#c9a48a', u - (open ? 3 : 1), v, open ? 3 : 1, 2)
      d('#c9a48a', u + 1, v, open ? 3 : 1, 2)
    },
  },
)

const armchair = piece(
  52,
  46,
  ({ d, disk }) => {
    disk(ink, 26, 14, 19, 14)
    disk('#8d4a4c', 26, 14, 18, 13)
    disk('#a85c50', 24, 11, 13, 8)
    d(ink, 7, 16, 38, 24)
    d('#8d4a4c', 8, 17, 36, 21)
    d('#c57351', 12, 27, 28, 3)
    d('#a85c50', 12, 30, 28, 8)
    for (const x of [1, 41]) {
      d(ink, x, 19, 10, 23)
      d('#a85c50', x + 1, 20, 8, 20)
      d('#ed965b', x + 1, 20, 8, 1)
      d(ink, x + 2, 42, 4, 4)
    }
    // Where a head has been leaning for years, a cloth.
    d('#fff5d9', 19, 3, 15, 8)
    d('#e8c9a0', 19, 11, 15, 1)
  },
  { layer: -3 },
)

/** Film in tins, up to the shelf, and one reel that has run out. */
const tins = piece(
  58,
  30,
  ({ d, disk }) => {
    for (const [x, y, w, tone] of [
      [2, 23, 22, 2],
      [4, 17, 20, 3],
      [1, 11, 22, 2],
      [5, 5, 19, 3],
      [27, 23, 20, 3],
      [29, 17, 20, 2],
    ]) {
      d(ink, x, y, w, 7)
      d(iron[tone], x + 1, y + 1, w - 2, 5)
      d(iron[4], x + 1, y + 1, w - 2, 1)
      d(paper[0], x + 6, y + 3, 7, 2)
    }
    disk(ink, 51, 23, 7)
    disk(iron[2], 51, 23, 6)
    disk(ink, 51, 23, 2)
    for (let n = 0; n < 16; n++) d('#6d3f45', 44 - n, 28 + R(Math.sin(n * 0.7)), 2, 2)
  },
  { layer: -3 },
)

/** Usher's things by the door: a tray of sweets on a strap, a torch, a stool. */
const tray = piece(
  40,
  40,
  ({ d, line }) => {
    for (const x of [8, 28]) box(d, x, 20, 4, 20, wood)
    box(d, 4, 16, 32, 6, wood)
    line(cloth[2], 8, 9, 18, 0, 2)
    line(cloth[2], 32, 9, 20, 0, 2)
    box(d, 5, 9, 30, 8, [wood[0], '#8d4a4c', wood[3], wood[4]])
    for (const [n, tone] of ['#5fb3a5', '#fff3bb', '#a285be', '#ed965b', '#5fb3a5'].entries())
      d(tone, 8 + n * 5, 7, 4, 3)
  },
  { layer: -3 },
)

const sconce = piece(
  16,
  26,
  ({ d }) => {
    d(ink, 6, 10, 4, 14)
    d(wood[4], 7, 10, 1, 13)
    d(ink, 1, 0, 14, 11)
    for (let n = 0; n < 9; n++)
      d(n < 3 ? '#fff3bb' : '#ffcc87', 2 + (n >> 2), 1 + n, 12 - (n >> 2) * 2, 1)
  },
  { layer: -4, light: { y: -20, radius: 56, color: '#ffb765', power: 0.6 } },
)

/** The pot out of the film, once somebody has let it go on to its end: slightly crooked. */
const finished = load({
  id: 'pot',
  name: 'pot',
  w: 18,
  h: 20,
  breaks: false,
  paint({ d }) {
    for (let v = 0; v < 20; v++) {
      const half = 3 + 5 * Math.sin((v / 20) * 2.6 + 0.45)
      const lean = v < 9 ? 1 : 0
      d(ink, 9 - half - 1 + lean, 19 - v, half * 2 + 2, 1)
      d('#5fb3a5', 9 - half + lean, 19 - v, half * 2, 1)
      d('#99e3ca', 9 - half + 1 + lean, 19 - v, 2, 1)
      if (v > 12 && v < 16) d('#fff3bb', 9 - half + lean, 19 - v, half * 2, 1)
    }
    d(ink, 5, 0, 10, 2)
  },
})

// It stands on the shelf only after the mast has begun to send.
const pot = {
  kind: {
    always: true,
    step(it, w) {
      if (it.made || !w.on(it.land, 'carrier')) return
      it.made = w.add(it.land, { ...finished, x: it.x, y: it.y })
    },
  },
  w: 0,
  h: 0,
}

/** What she has seen of the land already, or will: a hill, a house, a moor, a stage, framed one over the other. */
const inks = {
  hill: ['#55618f', '#8d9cc4', '#dbe3f1', '#fff3bb'],
  house: ['#2c1a2e', '#5c344a', '#d48a59', '#ffdc92'],
  moor: ['#3c5360', '#6f8a86', '#b3b79a', '#e8c9a0'],
  stage: ['#121a45', '#24387a', '#3f62a8', '#ed965b'],
}
const scenes = {
  hill({ d, disk }, [sky, far, near, sun]) {
    d(sky, 5, 5, 34, 26)
    disk(sun, 29, 13, 4)
    for (let x = 0; x < 34; x++) d(far, 5 + x, 31 - R(6 + 5 * Math.sin(x * 0.16)), 1, 40)
    for (let x = 0; x < 34; x++) d(near, 5 + x, 31 - R(4 + 4 * Math.sin(x * 0.11 + 2)), 1, 40)
  },
  house({ d }, [night, wall, lit, lamp]) {
    d(night, 5, 5, 34, 26)
    d(wall, 12, 13, 20, 18)
    for (let n = 0; n < 7; n++) d(wall, 10 + n, 12 - n, 24 - n * 2, 1)
    for (const x of [15, 25]) d(lit, x, 17, 4, 5)
    d(lamp, 20, 24, 4, 7)
  },
  moor({ d }, [far, mist, grass, sun]) {
    d(mist, 5, 5, 34, 26)
    d(sun, 5, 17, 34, 2)
    for (const x of [13, 18, 24, 29]) d(far, x, 11, 1, 18)
    d(far, 11, 9, 20, 3)
    d(grass, 5, 27, 34, 4)
  },
  stage({ d }, [dark, fold, blue, gold]) {
    for (let x = 0; x < 34; x++) d(x % 5 < 2 ? dark : x % 5 < 4 ? fold : blue, 5 + x, 5, 1, 26)
    d(gold, 5, 24, 34, 1)
    d(blue, 17, 18, 10, 8)
    d(gold, 17, 18, 10, 1)
  },
}
const framed = (name) =>
  piece(
    44,
    36,
    (b) => {
      b.d('#605878', 21, 0, 1, 3)
      box(b.d, 2, 2, 40, 32, wood)
      b.d(ink, 4, 4, 36, 28)
      scenes[name](
        { ...b, d: (tone, x, y, w = 1, h = 1) => b.d(tone, x, y, w, Math.min(h, 31 - y)) },
        inks[name],
      )
    },
    { layer: -5 },
  )
const [hill, house, moor, stage] = ['hill', 'house', 'moor', 'stage'].map(framed)

export const interval = [
  // One over the other up the shaft, in the order of the knob.
  at(150, 50, hill({ dy: -6, dx: 4, free: true })),
  at(150, 46, house({ dy: 2, dx: 8, free: true })),
  at(154, 43, moor({ dy: 4, free: true })),
  at(151, 41, stage({ dy: 14, free: true })),
  at(131, 55, pottery),
  at(123, 51, projector({ dy: -8, free: true, throws: 92 })),
  at(122, 55, tray({ dx: 2 })),
  at(134, 51, sconce({ dx: 8, free: true })),
  at(145, 55, tins({ dx: 12 })),
  at(153, 51, clock({ dy: 6, dx: 2, free: true })),
  at(153, 55, armchair({ dx: 4 })),
  at(157, 55, oldMirror({ view: 'room', dx: -6 })),
  at(144, 52, pot),
]
