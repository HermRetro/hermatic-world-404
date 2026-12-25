import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { prompts } from '../../words.js'
import { prints } from '../texts.js'
import { answers, handshake, put, vane, vent } from './pieces.js'

// The Guard's Van and Third Class, inside and on top.
const R = Math.round

const owl = [
  '..KK....KK..',
  '..KGKKKKGK..',
  '.KGGCGGCGGK.',
  '.KGCKGGKCGK.',
  '.KGGGooGGGK.',
  'KKGoGoGoGKKK',
  '.KGGoGoGGGGK',
  '..KKGGGGKKK.',
  '....KKKK....',
]

// What was found under the train: one of the umbrellas has a will of its own.
const umbrella = put(21, 34, {
  id: 'found-umbrella',
  word: prompts.touch,
  w: 14,
  h: 34,
  lasts: 1.8,
  does: (it, w) => void w.noise('whoosh', it.x, it.y - 24),
  lives: answers(1.2, (it, w) => w.noise('clap', it.x, it.y - 24, { soft: true })),
  paint({ d }, x, y, u) {
    const open = u ? Math.min(1, u * 8) * Math.min(1, (1 - u) * 6) : 0
    d(ink, x - 1, y - 34, 3, 34)
    d('#a85c50', x, y - 33, 1, 32)
    d(ink, x - 4, y - 2, 5, 2)
    for (let v = 0; v < 22 - R(9 * open); v++) {
      const half = R(1 + v * 0.16 + open * 19 * Math.sin(Math.min(1, (v + 2) / 12) * 1.5))
      d(ink, x - half - 1, y - 33 + v, 2 * half + 3, 1)
      d((v >> 2) % 2 ? '#4a6a72' : '#3f8a7a', x - half, y - 33 + v, 2 * half + 1, 1)
    }
  },
})

const book = put(29, 28, {
  id: 'ticket-book',
  word: prompts.read,
  dy: -24,
  reach: 26,
  w: 12,
  h: 10,
  lasts: 5,
  busy: 0.2,
  does(it, w) {
    w.noise(it.times % 2 ? 'paper' : 'stamp', it.x, it.y)
    w.beside = { text: prints.single, until: w.time + 5 }
    return 'read'
  },
  paint({ d }, x, y, u) {
    d(ink, x - 7, y - 6, 14, 6)
    d(cream, x - 6, y - 5, 12, 4)
    d('#a45658', x - 6, y - 2, 12, 1)
    if (u && u < 0.3) d(cream, x - 2, y - 10, 7, 4)
  },
})

// A kettle on the stove of the van. It sings when it is asked to, and it is always the same kettle.
const kettle = put(16, 34, {
  id: 'van-kettle',
  word: prompts.lift,
  dy: -46,
  reach: 24,
  w: 16,
  h: 14,
  lasts: 1.6,
  does(it, w) {
    w.noise('kettle', it.x, it.y - 8)
    w.puff({ x: it.x + 9, y: it.y - 12, vy: -24, count: 6, colors: ['#d9d3e6', '#c9a0a8'] })
  },
  paint({ d, disk, line }, x, y, u) {
    const v = y - (u ? R(7 * Math.sin(u * Math.PI)) : 0)
    line(ink, x + 5, v - 5, x + 11, v - 10, 3)
    disk(ink, x, v - 6, 8, 6)
    disk('#4a6a9a', x, v - 6, 7, 5)
    d(cream, x - 4, v - 9, 3, 1)
    d(ink, x - 5, v - 15, 10, 2)
    d(ink, x - 6, v - 14, 2, 4)
    d(ink, x + 4, v - 14, 2, 4)
  },
})

export const van = [
  umbrella,
  book,
  kettle,
  at(33, 24, life.moths({ goal: 'lamp' })),
  // On the roof: a lamp for a train that comes from behind, and an owl that nobody has told him about.
  vent(22, 20, 'snore'),
  vane(28, 20, owl),
  put(33, 22, {
    id: 'tail-lamp',
    word: prompts.tap,
    w: 14,
    h: 26,
    lasts: 3,
    does: (it, w) => void w.noise('clank', it.x, it.y - 16),
    paint(b, x, y, u) {
      const { d, disk } = b
      d(ink, x - 2, y - 12, 5, 12)
      d(ink, x - 8, y - 26, 17, 16)
      d('#7c4650', x - 7, y - 25, 15, 14)
      const green = u && u < 0.8
      disk(ink, x, y - 18, 6)
      disk(green ? '#4f8a78' : '#a93a3c', x, y - 18, 5)
      disk(green ? '#c9e0b8' : '#ffb0a0', x - 1, y - 19, 2)
      emit(b.ctx, x, y - 18, 44, green ? 0x70d0a0 : 0xff6050, 0.8)
    },
  }),
  at(26, 19, life.pigeon({ range: 60 })),
]

// ---- Third Class

// Draughts on a folding table. She moves one, and after a while somebody who is not there moves another.
const board = put(70, 34, {
  id: 'draughts',
  word: prompts.push,
  w: 34,
  h: 24,
  lasts: 1.7,
  busy: 1,
  does: (it, w) => void w.noise('tick', it.x, it.y - 22),
  lives: answers(1, (it, w) => {
    w.noise('tick', it.x, it.y - 22)
    if (it.times % 7 === 0) w.noise('giggle', it.x, it.y - 100, { soft: true })
  }),
  paint({ d, disk }, x, y, u, it) {
    d(ink, x - 18, y - 19, 36, 4)
    d('#d4825f', x - 17, y - 18, 34, 1)
    for (const v of [-13, 11]) d(ink, x + v, y - 15, 3, 15)
    d(ink, x - 15, y - 22, 30, 3)
    for (let n = 0; n < 14; n++) d(n % 2 ? '#41234b' : cream, x - 14 + n * 2, y - 21, 2, 1)
    // Seven moves are a game. The last one is always hers by a little.
    const moves = (it.times ?? 0) % 7
    const red = Math.max(0, moves - (u ? 1 - Math.min(1, u * 4) : 0))
    const white = u ? moves - 1 + Math.max(0, Math.min(1, (u - 0.6) * 4)) : moves
    for (let n = 0; n < 3; n++) {
      const [a, c] = [red / 2 - n, white / 2 - n].map((v) => Math.max(0, Math.min(1, v)))
      const lift = (k) => R(4 * Math.sin(k * Math.PI))
      disk(ink, x - 12 + n * 3 + R(9 * a), y - 24 - lift(a), 2)
      d('#c75b55', x - 13 + n * 3 + R(9 * a), y - 25 - lift(a), 2, 2)
      disk(ink, x + 12 - n * 3 - R(9 * c), y - 24 - lift(c), 2)
      d('#e8dcf0', x + 11 - n * 3 - R(9 * c), y - 25 - lift(c), 2, 2)
    }
  },
})

// The cage with the cloth over it. Whoever is in there has gone to bed.
const cage = put(62, 28, {
  id: 'cage',
  dx: 2,
  word: prompts.lift,
  w: 26,
  h: 30,
  lasts: 2.6,
  layer: 1,
  does: (it, w) => void w.noise('rustle', it.x, it.y - 14),
  lives: answers(0.7, (it, w) => {
    const word = [0, 2, 4, 3][it.times % 4]
    w.play(it, word, { name: 'bird', sound: 'bird', up: 26 })
  }),
  paint({ d, disk }, x, y, u) {
    if (!u) return
    const up = R(17 * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6))
    d(ink, x - 11, y - 4 - up, 23, up + 2)
    d('#2f2142', x - 10, y - 3 - up, 21, up)
    for (let n = 0; n < 5; n++) d('#ffcc87', x - 9 + n * 5, y - 3 - up, 1, up)
    // One eye is open, and it is not amused.
    if (up < 12) return
    disk(ink, x, y - 8, 6, 5)
    disk('#dca440', x, y - 8, 5, 4)
    d(cream, x + 1, y - 10, 3, 3)
    d(ink, x + 2, y - 9, 1, 2)
    d('#c75b55', x + 5, y - 8, 3, 2)
  },
})

const warmer = put(65, 34, {
  id: 'foot-warmer',
  dx: 7,
  word: prompts.press,
  w: 22,
  h: 9,
  lasts: 2.4,
  does(it, w) {
    w.noise('puff', it.x, it.y - 4)
    w.puff({
      x: it.x,
      y: it.y - 9,
      vy: -18,
      spread: 20,
      count: 5,
      life: 1.1,
      colors: ['#d9d3e6', '#c9a0a8'],
    })
  },
  paint(b, x, y, u) {
    const { d } = b
    const down = u && u < 0.2 ? 2 : 0
    d(ink, x - 11, y - 8 + down, 22, 8 - down)
    d('#ed965b', x - 10, y - 7 + down, 20, 6 - down)
    d('#ffcc87', x - 10, y - 7 + down, 20, 1)
    for (let n = 0; n < 5; n++) d(u ? '#ffdf85' : '#7c4650', x - 7 + n * 3, y - 4, 1, 2)
    if (u) emit(b.ctx, x, y - 6, 46, 0xff9a51, 0.9 * (1 - u))
  },
})

// The children fly it out of the hatch. It has been up since they left.
const kite = put(54, 20, {
  id: 'kite',
  word: prompts.pull,
  w: 16,
  h: 16,
  lasts: 2.8,
  does: (it, w) => void w.noise('flaps', it.x + 50, it.y - 90),
  paint({ d, line }, x, y, u, it, t) {
    const loop = u ? u * Math.PI * 2 : 0
    const X = x + 64 + R(5 * Math.sin(t * 0.9) - 26 * Math.sin(loop))
    const Y = y - 96 + R(3 * Math.sin(t * 1.3) + 30 * (1 - Math.cos(loop)))
    d(ink, x - 4, y - 9, 8, 9)
    d('#d4825f', x - 3, y - 8, 6, 7)
    line('#c9b8a0', x, y - 8, X, Y + 10, 1)
    for (let v = 0; v < 22; v++) {
      const half = v < 9 ? v : R((22 - v) * 0.7)
      d(ink, X - half - 1, Y - 11 + v, 2 * half + 3, 1)
      d('#c75b55', X - half, Y - 11 + v, half, 1)
      d(peach, X, Y - 11 + v, half + 1, 1)
    }
    for (let n = 1; n < 5; n++)
      d(n % 2 ? '#3f8a7a' : '#dca440', X - 2 + R(4 * Math.sin(t * 3 + n)), Y + 9 + n * 5, 4, 2)
  },
})

export const third = [
  handshake(49, 34, 8),
  handshake(64, 34, 0),
  board,
  cage,
  warmer,
  at(56, 23, life.moths({ goal: 'lamp' })),
  vent(48, 20, 'giggle'),
  kite,
  vent(72, 20, 'pluck'),
  at(67, 19, life.pigeon({ range: 70 })),
]
