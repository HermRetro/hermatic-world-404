import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { label } from '../../kit/parts/notes/label.js'
import { prompts } from '../../words.js'
import { signs } from '../texts.js'
import { answers, put, vent } from './pieces.js'

// The Sleeping Car and Baggage, inside and on top.
const R = Math.round

// A light over every pillow, on a chain.
const bedside = (col, id, dx = 0) =>
  put(col, 28, {
    id,
    dx,
    dy: -34,
    reach: 13,
    word: prompts.pull,
    layer: -2,
    w: 10,
    h: 14,
    lasts: 0.6,
    does: (it, w) => void w.noise('switch', it.x, it.y),
    paint(b, x, y, u, it) {
      const { d, disk } = b
      const on = (it.times ?? 0) % 2 === 0
      d(ink, x, y-26, 9,5)
      d('#a85c50', x+1,y-25,7,3)
      d('#ffcc87',x+4,y-24)
      d(ink, x + 2, y - 24, 3, 13)
      d('#a85c50', x + 3, y - 23, 1, 12)
      d(ink, x - 1, y - 13, 7, 2)
      disk(ink, x, y - 7, 6, 5)
      disk(on ? '#ffdf85' : '#7c4650', x, y - 7, 5, 4)
      d('#ffcc87', x + 3, y - 3, 1, 6 + (u ? 2 : 0))
      if (on) emit(b.ctx, x, y - 5, 46, 0xffb060, 0.8)
    },
  })

// Behind the curtain of the second compartment somebody snores, and not even that is allowed to be private.
const curtain = put(256, 28, {
  id: 'boots-curtain',
  word: prompts.tap,
  layer: 2,
  w: 40,
  h: 40,
  lasts: 3,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 20),
  lives: answers(0.7, (it, w) => w.noise(['snore', 'cough', 'sigh'][it.times % 3], it.x, it.y - 20)),
  paint({ d }, x, y, u) {
    if (!u || u > 0.8) return
    // It is drawn a hand's breadth closer from inside.
    const wide = R(6 * Math.sin(Math.min(1, u * 2) * Math.PI * 0.5))
    d('#a05a6a', x - 8, y - 46, wide, 38)
    d('#5a3158', x - 8 + wide, y - 46, 1, 38)
    d(ink, x - 5 + wide, y - 28, 5, 3)
    d('#c9a0a8', x - 5 + wide, y - 27, 4, 1)
  },
})

const plate = (col, floor, text, up, dx = 0) =>
  at(col, floor - 1, label({ text, look: 'brass', up, dx, free: true, era: 'now' }))

export const sleeping = [
  bedside(249, 'light-1'),
  bedside(262, 'light-3'),
  curtain,
  plate(251, 34, signs.compartmentTwo, 46),
  plate(272, 28, signs.compartmentFive, 78, -12),
  at(258, 25, life.moths({ goal: 'lamp' })),
  at(262, 33, life.mouse({ nest: -90, range: 60 })),
  vent(257, 18, 'snore'),
  put(264, 18, {
    id: 'skylight',
    word: prompts.knock,
    dx: 0,
    w: 30,
    h: 10,
    lasts: 2.4,
    does: (it, w) => void w.call('knock', it.x, it.y, it, 120),
    lives: answers(1, (it, w) => w.noise('knock-back', it.x, it.y)),
    paint(b, x, y, u) {
      const { d } = b
      d(ink, x - 16, y - 6, 32, 6)
      d('#ffcc87', x - 15, y - 5, 30, 1)
      d(u > 0.4 && u < 0.9 ? peach : '#c58a5f', x - 13, y - 4, 26, 3)
      for (const v of [-5, 4]) d(ink, x + v, y - 5, 1, 5)
      emit(b.ctx, x, y - 6, 30 + (u > 0.4 ? 16 : 0), 0xffb060, 0.7)
    },
  }),
  at(251, 17, life.pigeon({ range: 60 })),
]

// ---- Baggage

// A box with a crank. One knows what is in it, and one is startled all the same.
const box = put(289, 34, {
  id: 'jack',
  word: prompts.crank,
  w: 22,
  h: 20,
  lasts: 3,
  does(it, w) {
    w.noise('music-box', it.x, it.y - 10, { note: it.times % 5 })
  },
  lives: answers(0.9, (it, w) => {
    w.noise('spring', it.x, it.y - 20)
    w.puff({ x: it.x, y: it.y - 20, count: 7, colors: ['#c75b55', '#dca440', '#3f8a7a'] })
  }),
  paint({ d, disk }, x, y, u) {
    d(ink, x - 11, y - 18, 22, 18)
    d('#4a6a9a', x - 10, y - 17, 20, 16)
    d('#dca440', x - 10, y - 10, 20, 2)
    for (let n = 0; n < 4; n++) disk('#ffcc87', x - 7 + n * 5, y - 5, 1)
    const turn = u && u < 0.3 ? R(3 * Math.sin(u * 60)) : 0
    d(ink, x + 11, y - 11 + turn, 5, 3)
    if (!u || u < 0.3) return void d('#c9dcf0', x - 11, y - 20, 22, 3)
    d('#c9dcf0', x - 13, y - 26, 3, 9)
    const up = R(
      17 * Math.min(1, (u - 0.3) * 12) * Math.min(1, (1 - u) * 8) + 3 * Math.sin(u * 34) * (1 - u),
    )
    for (let v = 0; v < up; v += 3) d(v % 2 ? '#8993ae' : cream, x - 4, y - 19 - v, 8, 1)
    const top = y - 20 - up
    disk(ink, x, top - 5, 6)
    disk('#e8dcf0', x, top - 5, 5)
    d(ink, x - 3, top - 7, 1, 2)
    d(ink, x + 2, top - 7, 1, 2)
    d('#c75b55', x - 1, top - 5, 3, 2)
    d(ink, x - 5, top - 14, 10, 4)
    d('#c75b55', x - 4, top - 13, 8, 3)
  },
})

// One of the trunks at the bottom snores. Everything else rests on it.
const snorer = put(286, 34, {
  id: 'snoring-trunk',
  dx: 9,
  word: prompts.knock,
  w: 18,
  h: 22,
  lasts: 3.2,
  does: (it, w) => void w.noise('knock', it.x, it.y - 12),
  lives: answers(1.6, (it, w) => w.noise('snore', it.x, it.y - 10)),
  paint({ d }, x, y, u, it, t) {
    const breath = u && u < 0.5 ? 0 : Math.max(0, Math.sin(t * 1.6))
    d(ink, x - 9, y - 17 - R(2 * breath), 19, 17 + R(2 * breath))
    d('#7a4260', x - 8, y - 16 - R(2 * breath), 17, 9)
    d('#5a3158', x - 8, y - 6, 17, 5)
    d('#c9a0a8', x - 8, y - 16 - R(2 * breath), 17, 1)
    d('#ffcc87', x - 1, y - 9, 3, 4)
    if (breath > 0.4) d('#21162a', x - 7, y - 7, 15, 1)
  },
})

const pike = put(310, 18, {
  id: 'pike',
  dx: -8,
  word: prompts.poke,
  layer: 1,
  w: 30,
  h: 32,
  lasts: 1.2,
  does: (it, w) => void w.noise('snap', it.x, it.y - 22),
  paint({ d }, x, y, u) {
    if (!u || u > 0.7) return
    // It has been stuffed, and not thoroughly.
    d(ink, x - 24, y - 26, 12, 5)
    d(cream, x - 22, y - 25, 9, 1)
    d('#c75b55', x - 21, y - 24, 8, 2)
  },
})
const horn = put(294, 18, {
  id: 'tuba',
  word: prompts.blow,
  w: 40,
  h: 44,
  lasts: 2,
  does(it, w) {
    w.play(it, it.times % 3, { name: 'tuba', sound: 'horn', up: 46 })
    w.puff({ x: it.x - 4, y: it.y - 46, vy: -34, spread: 26, count: 8, colors: ['#a08090', '#c9a0a8'] })
  },
  paint: ({ d }, x, y, u) => (u && u < 0.4 ? d('#fff3bb', x - 20, y - 46, 34, 1) : undefined),
})

// A parcel that would rather walk.
const parcel = put(305, 34, {
  id: 'parcel',
  word: prompts.lift,
  w: 22,
  h: 18,
  lasts: 2.4,
  does: (it, w) => void w.noise('paper', it.x, it.y - 8),
  lives: answers(0.5, (it, w) => w.noise('steps', it.x, it.y)),
  paint({ d }, x, y, u) {
    const up = u ? R(4 * Math.min(1, u * 6) * Math.min(1, (1 - u) * 6)) : 0
    const v = x + (up ? R(7 * Math.sin(u * Math.PI * 2)) : 0)
    if (up)
      for (const [n, side] of [-6, 3].entries()) {
        const step = Math.sin(u * 40 + n * Math.PI) > 0 ? 1 : 0
        d(ink, v + side, y - up - 1, 3, up + 1 - step)
        d(ink, v + side, y - 2 - step, 6, 2)
      }
    d(ink, v - 11, y - 17 - up, 22, 17)
    d('#b98a5c', v - 10, y - 16 - up, 20, 15)
    d('#d8ab78', v - 10, y - 16 - up, 20, 2)
    d('#c75b55', v - 2, y - 16 - up, 2, 15)
    d('#c75b55', v - 10, y - 9 - up, 20, 1)
    d('#c75b55', v - 5, y - 19 - up, 3, 2)
    d('#c75b55', v, y - 19 - up, 3, 2)
    d(cream, v + 2, y - 14 - up, 7, 4)
  },
})

export const baggage = [
  parcel,
  box,
  snorer,
  pike,
  horn,
  at(304, 33, life.mouse({ nest: -70, range: 60 })),
  at(
    296,
    27,
    life.cat({
      spots: [
        [-6 * 16, -10 * 16],
        [14 * 16, -10 * 16],
      ],
    }),
  ),
  at(314, 24, life.moths({ goal: 'lamp' })),
]
