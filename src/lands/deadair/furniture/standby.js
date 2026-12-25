import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import { still } from '../../kit/paint/decor.js'
import { sign } from '../../kit/parts/notes/sign.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { box, cloth, dial, ink, iron, paper, piece, R, wood } from './tones.js'

// Please Stand By: what is shown when nothing is shown, and the desk from which somebody would go on.

// ---- the test picture

const [wide, tall] = [96, 82]
const bars = ['#fff3bb', '#ffcc87', '#5fb3a5', '#6aa36f', '#a5688f', '#c57351', '#2f7f97', '#11172f']
const [cx, cy, ring] = [44, 38, 30]
const card = still(wide, tall, ({ d, disk, line }) => {
  // Two posts on feet carry it.
  for (const x of [10, wide - 16]) {
    d(ink, x - 1, 66, 7, 16)
    d(iron[2], x, 66, 5, 15)
    d(iron[3], x, 66, 1, 15)
    d(ink, x - 5, 79, 15, 3)
  }
  d(ink, 0, 0, wide, 72)
  d(iron[3], 1, 1, wide - 2, 70)
  d(iron[4], 1, 1, wide - 2, 1)
  d('#3f4c76', 4, 4, wide - 8, 64)
  for (let x = 4; x < wide - 4; x += 8) d('#55618f', x, 4, 1, 64)
  for (let y = 4; y < 68; y += 8) d('#55618f', 4, y, wide - 8, 1)
  for (const [n, tone] of bars.entries()) d(tone, 4 + n * 11, 58, 11, 10)
  for (let n = 0; n < 5; n++)
    d(['#11172f', '#3a3656', '#605878', '#a9a2c0', '#f7f8fb'][n], 4, 8 + n * 8, 10, 8)
  disk('#fff8e0', cx, cy, ring)
  disk('#7fa3aa', cx, cy, ring - 2)
  d('#5f7a7a', cx - 25, cy + 12, 51, 8)
  d('#5f7a7a', cx - 19, cy + 20, 39, 5)
  // The small blackboard on its easel.
  line('#9f514b', 58, 50, 54, 66, 2)
  line('#9f514b', 85, 50, 89, 66, 2)
  d(ink, 51, 13, 42, 43)
  d(wood[3], 52, 14, 40, 41)
  d('#1b2a2c', 54, 16, 36, 37)
  // Noughts, crosses, and the lines between them.
  d('#8fa495', 63, 17, 1, 35)
  d('#8fa495', 80, 17, 1, 35)
  d('#8fa495', 55, 25, 34, 1)
  d('#8fa495', 55, 42, 34, 1)
})

// The girl in the ring, and an owl of cloth beside her. `n` is how the game stands.
// The cross in the middle is the one that is missing: until it is back nobody can go on.
const chalk = [
  [0, 0, 0],
  [2, 2, 1],
  [0, 2, 0],
  [0, 1, 1],
  [2, 1, 0],
  [2, 0, 1],
  [1, 0, 0],
]
function girl({ d, disk, line }, x, y, n) {
  // Her chair, her dress, a band in her hair. She looks at whoever looks.
  d('#a5688f', x - 6, y - 14, 12, 14)
  d('#8d4a4c', x - 7, y - 3, 14, 4)
  disk('#3b2433', x, y - 21, 8, 9)
  d('#3b2433', x - 8, y - 22, 4, 12)
  d('#3b2433', x + 5, y - 22, 4, 12)
  disk('#f0b98c', x, y - 19, 5, 6)
  d('#3b2433', x - 5, y - 25, 11, 3)
  d('#c57351', x - 7, y - 28, 15, 2)
  d(ink, x - 3, y - 20, 2, 2)
  d(ink, x + 2, y - 20, 2, 2)
  d('#9f514b', x - 1, y - 16, 3, 1)
  line('#e0a06c', x + 5, y - 11, x + 12, y - 13 - (n % 2) * 3, 2)
  d('#fff8e0', x + 13, y - 14 - (n % 2) * 3, 2, 3)
  const o = n % 3 === 2 ? 1 : 0
  disk('#6d7ba4', x - 15, y - 5, 5, 6)
  disk('#a9b8e0', x - 15 + o, y - 7, 4, 3)
  d(ink, x - 17 + o, y - 8, 1, 2)
  d(ink, x - 14 + o, y - 8, 1, 2)
  d('#ffcc87', x - 15 + o, y - 6, 1, 1)
}

const testPicture = toy({
  id: 'test-picture',
  w: wide,
  h: tall,
  layer: -3,
  reach: 4,
  word: prompts.turn,
  lasts: 0.9,
  does: (it, w) => void w.play(it, (it.times * 2) % 5, { name: 'glass-note', up: 40 }),
  // Nobody has ever seen her move. A turn is made while one looks the other way.
  lives(it, w, dt) {
    const h = w.hero
    const off = (h.x - it.x) * h.dir > 0 || Math.abs(h.x - it.x) > 330 || Math.abs(h.y - it.y) > 200
    it.unseen = off ? (it.unseen ?? 0) + dt : 0
    if (it.unseen < 5 || !w.found.has('home:deadair-1')) return
    it.unseen = 0
    it.move = ((it.move ?? 0) + 1) % (chalk.length + 1)
  },
  paint(b, x, y, u, it) {
    card(b.ctx, x, y)
    const [left, top] = [x - wide / 2, y - tall]
    const n = it.move ?? 0
    for (const [i, j, cross] of chalk.slice(0, n)) {
      const [p, q] = [left + [57, 71, 83][i], top + [19, 32, 46][j]]
      if (cross)
        for (let k = 0; k < 3; k++) (b.d('#fff8e0', p + k, q + k), b.d('#fff8e0', p + 2 - k, q + k))
      else
        for (const [k, l] of [
          [1, 0],
          [0, 1],
          [2, 1],
          [1, 2],
        ])
          b.d('#fff8e0', p + k, q + l)
    }
    girl(b, left + 38, top + cy + 18, n)
    // The marks of the ring go one notch further each time somebody touches it.
    const turned = ((it.times - (u ? 1 - Math.min(1, u * 2) : 0)) * Math.PI) / 12
    for (let k = 0; k < 24; k++) {
      const a = turned + (k * Math.PI) / 12
      b.d(
        k % 6 ? '#5c6991' : '#c57351',
        left + cx + R(Math.cos(a) * (ring + 3)),
        top + cy + R(Math.sin(a) * (ring + 3)),
        2,
        2,
      )
    }
    emit(b.ctx, x, y - 48, 104, '#cfe0d8', 0.8)
  },
})

// ---- lamps, on a tube under the roof

const beamer = (left) =>
  piece(
    40,
    30,
    ({ d }) => {
      const u = (x, w) => (left ? 40 - x - w : x)
      d(ink, 0, 3, 40, 4)
      d(iron[3], 0, 4, 40, 1)
      d(iron[1], 0, 5, 40, 1)
      for (const x of [4, 34]) d(ink, x, 0, 3, 4)
      d(ink, u(17, 5), 5, 5, 6)
      // The housing, its fins, and two of four flaps.
      box(d, u(9, 20), 10, 20, 14, iron)
      for (const x of [12, 15, 18]) d(iron[0], u(x, 1), 13, 1, 8)
      d('#ffcc87', u(26, 3), 12, 3, 10)
      d('#fff8e0', u(28, 1), 13, 1, 8)
      for (const [y, h] of [
        [6, 5],
        [23, 5],
      ])
        d(ink, u(28, 6), y, 6, h)
    },
    { layer: -4, light: { x: left ? -8 : 8, y: -10, radius: 70, color: '#ffcc87', power: 0.6 } },
  )
const [lampRight, lampLeft] = [beamer(false), beamer(true)]

// ---- the desk

const desk = piece(
  72,
  58,
  ({ d, disk }) => {
    // A long table on two drawers, with a slope full of sliders.
    for (const x of [2, 54]) {
      box(d, x, 32, 16, 26, wood)
      for (const y of [38, 46]) (d(ink, x + 2, y, 12, 1), d(wood[4], x + 7, y + 3, 2, 1))
    }
    box(d, 0, 27, 72, 6, wood)
    box(d, 3, 17, 40, 12, iron)
    for (let n = 0; n < 9; n++) {
      d(ink, 6 + n * 4, 20, 1, 7)
      d(n % 3 ? '#fff3bb' : '#c57351', 5 + n * 4, 20 + ((n * 5) % 6), 3, 2)
    }
    // Two small screens, one on the other, and a set whose knob has come off.
    box(d, 45, 11, 25, 17, wood)
    d(ink, 47, 13, 15, 12)
    d(ink, 64, 14, 4, 4)
    d('#8a4d4c', 65, 15, 1, 1)
    for (const y of [20, 22, 24]) d(wood[0], 64, y, 4, 1)
    box(d, 49, 0, 18, 12, iron)
    d(ink, 51, 2, 14, 8)
    // A lamp on a bent neck, and a cup.
    d(ink, 8, 5, 2, 13)
    d(ink, 9, 3, 10, 2)
    d('#5fb3a5', 15, 2, 9, 4)
    d('#99e3ca', 15, 2, 9, 1)
    d(ink, 28, 11, 7, 7)
    d('#fff5d9', 29, 12, 5, 5)
    disk('#c57351', 31, 12, 1, 0)
  },
  {
    layer: -3,
    light: { x: -16, y: -50, radius: 58, color: '#ffcc87', power: 0.7 },
    live(it, { d }, w, t) {
      const [x, y] = [R(it.x) - 36, R(it.y) - 58]
      // Both screens wait. The line on the upper one is a voice, and hers when she is loud.
      for (let v = 0; v < 12; v += 3) d(dial[1], x + 47, y + 13 + v, 15, 1)
      const loud = w.reduced ? 0 : Math.min(3, 0.6 + Math.abs(w.hero.vx) / 80)
      for (let u = 0; u < 14; u++)
        d(dial[3], x + 51 + u, y + 6 + R(Math.sin(u * 1.1 + t * 5) * loud), 1, 1)
      // Red or green, and they change places when the mast sends.
      const on = w.on(it.land, 'carrier')
      d(on ? '#1f4c46' : '#ed965b', x + 38, y + 14, 3, 3)
      d(on ? '#99e3ca' : '#1f4c46', x + 33, y + 14, 3, 3)
    },
  },
)

const chair = piece(
  24,
  34,
  ({ d }) => {
    d(ink, 3, 0, 5, 20)
    d(cloth[1], 4, 1, 3, 17)
    d(cloth[2], 4, 1, 3, 1)
    d(ink, 3, 17, 18, 6)
    d(cloth[1], 4, 18, 16, 4)
    d(cloth[2], 4, 18, 16, 1)
    d(ink, 11, 22, 3, 8)
    d(iron[3], 12, 22, 1, 8)
    d(ink, 4, 29, 17, 3)
    for (const x of [3, 19]) d(ink, x, 31, 3, 3)
  },
  { layer: -2 },
)

// ---- what stands about

const bench = piece(
  52,
  22,
  ({ d }) => {
    for (const x of [5, 42]) box(d, x, 8, 5, 14, wood)
    box(d, 0, 4, 52, 6, wood)
    // Somebody's gloves.
    d(ink, 30, 1, 9, 4)
    d('#63548a', 31, 2, 7, 2)
  },
  { layer: -2 },
)

/** Eight hooks, and not one coat. */
const coatstand = piece(
  26,
  62,
  ({ d, line }) => {
    d(ink, 11, 2, 5, 56)
    d(wood[2], 12, 3, 3, 54)
    d(wood[4], 12, 3, 1, 54)
    for (const y of [8, 15]) {
      line(ink, 12, y + 4, 2, y, 3)
      line(ink, 14, y + 4, 23, y, 3)
      line(wood[3], 12, y + 4, 2, y, 1)
      line(wood[3], 14, y + 4, 23, y, 1)
    }
    line(ink, 12, 54, 4, 60, 3)
    line(ink, 14, 54, 22, 60, 3)
  },
  { layer: -3 },
)

/** Scenery of three programmes, leaned against the wall with its painted side out. */
const flats = piece(
  70,
  92,
  ({ d, disk, line }) => {
    // A house front, cut out of board.
    d(ink, 26, 6, 44, 86)
    d('#8d4a4c', 27, 7, 42, 84)
    d('#c57351', 27, 7, 42, 1)
    for (const y of [16, 50]) {
      box(d, 36, y, 22, 24, [wood[0], '#2c2140', wood[2], wood[4]])
      d(wood[4], 46, y + 1, 2, 22)
      d(wood[4], 37, y + 11, 20, 1)
    }
    // Before it a cloud with a prop behind, and a hill.
    line(ink, 6, 90, 20, 40, 3)
    for (const [x, y, r] of [
      [14, 52, 13],
      [28, 44, 17],
      [42, 54, 12],
    ])
      disk(ink, x, y, r + 1)
    d(ink, 1, 52, 54, 15)
    for (const [x, y, r] of [
      [14, 52, 13],
      [28, 44, 17],
      [42, 54, 12],
    ])
      disk('#a7b4d6', x, y, r)
    for (const [x, y, r] of [
      [14, 50, 11],
      [27, 41, 14],
    ])
      disk('#dbe3f1', x, y, r)
    d('#a7b4d6', 2, 53, 52, 13)
    d(ink, 8, 66, 4, 26)
    d(ink, 40, 66, 4, 26)
    d(wood[2], 9, 66, 2, 26)
    d(wood[2], 41, 66, 2, 26)
  },
  { layer: -5 },
)

// Stars on threads, from a night that has been taken down.
const threads = piece(
  60,
  46,
  ({ d, line }) => {
    for (const [x, y] of [
      [6, 30],
      [18, 16],
      [31, 38],
      [44, 22],
      [54, 34],
    ]) {
      d('#605878', x, 0, 1, y)
      for (let n = 0; n < 5; n++) {
        const a = (n * 2 * Math.PI) / 5 - Math.PI / 2
        line('#ffcc87', x, y + 3, x + R(Math.cos(a) * 4), y + 3 + R(Math.sin(a) * 4), 1)
      }
      d(paper[1], x - 1, y + 2, 3, 3)
    }
  },
  { layer: -5 },
)

export const standBy = [
  at(124, 95, testPicture),
  at(129, 86, sign({ id: 'only-to-look', text: signs.underTestPicture, look: 'hung', drop: 8, dx: 8 })),
  at(122, 88, lampRight({ hang: true, dy: 30, dx: -6 })),
  at(124, 88, lampLeft({ hang: true, dy: 30, dx: 34 })),
  at(134, 95, coatstand({ dx: -10 })),
  at(145, 95, bench({ dx: 12 })),
  at(147, 88, sign({ id: 'stand-by', text: signs.standBy, look: 'hung', drop: 14, width: 130 })),
  at(155, 95, desk({ dx: 6 }), chair({ dx: -22 })),
  at(155, 95, flats({ dx: 10 })),
  at(156, 87, threads({ hang: true, dy: 46 })),
]
