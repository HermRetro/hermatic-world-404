import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { lamp } from '../../kit/parts/lamps/lamp.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { socket } from '../../kit/parts/sockets/socket.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { box, ink, iron, piece, R, wood } from './tones.js'

// Behind the sets. Somebody dusts here, and nobody knows who.

const [wide, tall] = [74, 62]
const frame = still(wide, tall, ({ d }) => {
  for (const x of [6, wide - 9]) d(ink, x, 0, 3, 8)
  box(d, 0, 6, wide, 56, iron)
  for (let n = 0; n < 9; n++) {
    const [x, y] = [4 + (n % 3) * 23, 10 + Math.floor(n / 3) * 17]
    box(d, x, y, 20, 14, [iron[0], '#4a3b52', iron[2], iron[3]])
    d('#0f0e1e', x + 2, y + 2, 14, 10)
    d(n === 4 ? '#c57351' : iron[2], x + 17, y + 3, 1, 2)
  }
  for (const [x, y] of [
    [2, 8],
    [wide - 4, 8],
    [2, 58],
    [wide - 4, 58],
  ])
    d(iron[4], x, y, 2, 2)
})

// Nine places at once, fourteen by ten points each, `(d, x, y, t)`. The last looks at whoever looks.
const views = [
  // The hill and its cloud.
  (d, x, y) => (
    d('#8d9cc4', x, y + 7, 14, 3),
    d('#8d9cc4', x + 7, y + 5, 7, 2),
    d('#dbe3f1', x + 2, y + 2, 5, 2)
  ),
  // A lamp over a table, and two chairs.
  (d, x, y) => (
    d('#d48a59', x + 4, y + 6, 6, 1),
    d('#ffdc92', x + 6, y + 1, 2, 2),
    d('#d48a59', x + 2, y + 5, 1, 4),
    d('#d48a59', x + 11, y + 5, 1, 4)
  ),
  // Four legs.
  (d, x, y, t) => {
    for (let n = 0; n < 4; n++) d('#b3b79a', x + 2 + n * 3 + (Math.floor(t + n * 0.5) & 1), y + 2, 1, 8)
    d('#e8c9a0', x + 1, y + 1, 12, 2)
  },
  // A desk before a curtain.
  (d, x, y) => {
    for (let n = 0; n < 7; n++) d(n % 2 ? '#24387a' : '#3f62a8', x + n * 2, y, 2, 7)
    d('#ed965b', x + 4, y + 5, 6, 3)
  },
  // The mast, and its lamp.
  (d, x, y, t) => (
    d('#a9a2c0', x + 6, y + 2, 2, 8),
    d(t % 8 < 4 ? '#ed965b' : '#9f514b', x + 6, y, 2, 2)
  ),
  // Birds on a wire.
  (d, x, y) => {
    d('#a9a2c0', x, y + 6, 14, 1)
    for (const u of [2, 4, 7, 11]) d('#f7f8fb', x + u, y + 4, 2, 2)
  },
  // Half a moon.
  (d, x, y) => (d('#fff3bb', x + 5, y + 2, 2, 6), d('#fff3bb', x + 7, y + 3, 2, 4)),
  // A pot that turns.
  (d, x, y, t) => (
    d('#c9a48a', x + 5, y + 4, 5, 5),
    d('#fff3bb', x + 5 + (Math.floor(t * 2) % 5), y + 5, 1, 3)
  ),
]
function behindHer(d, x, y, t) {
  // Her hair, her shells, and beside her something white and large that wags.
  d('#694459', x, y + 8, 14, 2)
  d('#11172f', x + 4, y + 3, 4, 5)
  d('#f7f8fb', x + 3, y + 4, 1, 2)
  d('#f7f8fb', x + 8, y + 4, 1, 2)
  d('#f7f8fb', x + 9, y + 6, 4, 3)
  d('#f7f8fb', x + 12, y + 4, 1 + (Math.floor(t * 2) & 1), 2)
}

const monitors = {
  layer: -4,
  start: (it) => (it.on = false),
  step(it, w) {
    if (w.ticks % 12) return
    const { things } = it.land
    const [a, b] = ['left', 'right'].map((side) => things.find((one) => one.name === 'nine-' + side))
    const on = !!a && w.gear.tools.cable?.far?.(a) === b
    if (on && !it.on) w.noise('tuning', it.x, it.y - 30)
    it.on = on
    if (on) w.hold('hum', { id: it.id, gain: 0.3, x: it.x, y: it.y })
  },
  paint(it, { d, ctx }, w, t) {
    frame(ctx, it.x, it.y)
    if (!it.on) return
    const [left, top] = [R(it.x) - wide / 2, R(it.y) - tall]
    for (let n = 0; n < 9; n++) {
      const [x, y] = [left + 6 + (n % 3) * 23, top + 12 + Math.floor(n / 3) * 17]
      d('#1f3350', x, y, 14, 10)
      if (n < 8) views[n](d, x, y, t)
      else behindHer(d, x, y, t)
    }
    emit(ctx, it.x, it.y - 28, 78, '#8fb4d0', 0.6)
  },
}

const duster = toy({
  w: 30,
  h: 34,
  layer: -2,
  word: prompts.take,
  lasts: 1.4,
  does(it, w) {
    w.noise('rustle', it.x, it.y - 20)
    w.puff({
      x: it.x + 8,
      y: it.y - 26,
      count: 9,
      spread: 26,
      vy: -10,
      gravity: 12,
      life: 1.6,
      colors: ['#8d86a8', '#605878'],
    })
  },
  paint({ d, line }, x, y, u) {
    // A folding chair, and the duster that lies on it as if somebody would be back at once.
    line(ink, x - 9, y, x + 8, y - 17, 3)
    line(ink, x + 8, y, x - 9, y - 17, 3)
    line(iron[3], x - 9, y, x + 8, y - 17, 1)
    line(iron[3], x + 8, y, x - 9, y - 17, 1)
    box(d, x - 11, y - 20, 23, 5, wood)
    line(ink, x - 10, y - 20, x - 12, y - 33, 3)
    box(d, x - 14, y - 34, 6, 10, wood)
    const swing = u ? R(Math.sin(u * Math.PI * 4) * 6) : 0
    line(wood[3], x - 4, y - 22, x + 5 + swing, y - 22 - (u ? 8 : 0), 1)
    for (let n = 0; n < 5; n++)
      d(
        ['#a285be', '#5fb3a5', '#ed965b'][n % 3],
        x + 4 + swing + n,
        y - 25 - (u ? 8 : 0) + (n % 2),
        3,
        5,
      )
  },
})

// Cables on hooks along the roof, thick as an arm, and a tag on every third.
const bundle = piece(
  96,
  26,
  ({ d }) => {
    for (let n = 0; n < 5; n++)
      for (let x = 0; x < 96; x++) {
        const y = 4 + n * 3 + Math.sin((x / 96) * Math.PI) * (4 + n * 1.6)
        d(ink, x, y - 1, 1, 4)
        d(['#6d3f45', '#573a52', '#2f5c66', '#694459', '#3a3656'][n], x, y, 1, 2)
      }
    for (const x of [0, 92]) box(d, x, 0, 4, 20, iron)
    for (const x of [30, 58]) (d(ink, x, 12, 5, 11), d('#fff3bb', x + 1, 16, 3, 6))
  },
  { layer: -4 },
)

/** Lamps of the sets that are still warm: they breathe, each in its own time. */
const warmth = {
  layer: -5,
  paint(it, { d, ctx }, w, t) {
    for (const [n, [dx, dy]] of it.lamps.entries()) {
      const u = 0.6 + 0.4 * Math.sin((w.reduced ? 0 : t * 0.9) + n * 2.1)
      d(u > 0.6 ? '#ffcc87' : '#c57351', R(it.x + dx), R(it.y - dy), 3, 2)
      emit(ctx, it.x + dx, it.y - dy, 34, '#ff9a51', 0.5 * u)
    }
  },
}

export const duct = [
  at(149, 69, { kind: monitors, w: wide, h: tall, dy: -2, dx: 6, free: true, id: 'nine' }),
  at(146, 71, socket({ id: 'nine-left', takes: true, look: 'plate' })),
  at(154, 71, socket({ id: 'nine-right', takes: true, look: 'plate' })),
  at(148, 64, sign({ id: 'if-it-hums', text: signs.duct, look: 'hung', drop: 6, width: 110, dx: 4 })),
  at(130, 71, duster),
  at(126, 67, {
    kind: warmth,
    w: 8,
    h: 8,
    free: true,
    lamps: [
      [-30, 20],
      [44, -20],
      [70, 12],
      [16, 60],
      [-26, 90],
    ],
  }),
  at(152, 67, {
    kind: warmth,
    w: 8,
    h: 8,
    free: true,
    lamps: [
      [34, 0],
      [-54, 30],
      [40, 40],
    ],
  }),
  at(128, 67, bundle({ hang: true, dy: 26, dx: 8 })),
  at(131, 67, lamp({ look: 'bulb', cord: 8, radius: 60, faulty: true })),
]
