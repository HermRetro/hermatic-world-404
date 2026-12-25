import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { label } from '../../kit/parts/notes/label.js'
import { prompts } from '../../words.js'
import { only } from '../parts/only.js'
import { signs } from '../texts.js'
import { answers, put, vent } from './pieces.js'

// The Works and the engine, inside and on top. On the roof of the Works Wyn keeps whatever has been left over from
// the country: this is where the train stops being a train.
const R = Math.round

const tones = ['#c75b55', '#dca440', '#3f8a7a', '#4a6a9a', '#8a62a0']
// The brush in the glass on the easel's ledge: a dab, and it has become somebody who flies away.
const easel = put(334, 34, {
  id: 'easel-brush',
  dx: 4,
  dy: -26,
  reach: 32,
  layer: 1,
  word: prompts.take,
  w: 34,
  h: 30,
  lasts: 2.8,
  does: (it, w) => void w.noise('pencil', it.x, it.y - 10),
  lives: answers(1.1, (it, w) => w.noise('bird', it.x + 20, it.y - 30)),
  paint({ d }, x, y, u, it) {
    if (!u) return
    const tone = tones[it.times % 5]
    if (u < 0.4) return void d(tone, x, y - 22, 1 + R(u * 22), 3)
    const k = (u - 0.4) / 0.6
    const [X, Y] = [x + 6 + R(64 * k), y - 22 - R(46 * k)]
    const wing = Math.sin(u * 60) > 0 ? -3 : 2
    d(tone, X - 3, Y, 7, 3)
    d(tone, X - 1, Y + wing, 3, 3)
    d('#ffcc87', X + 4, Y + 1, 2, 1)
  },
})
const pots = put(350, 25, {
  id: 'paint-pots',
  dx: -30,
  reach: 26,
  dy: 0,
  layer: 1,
  word: prompts.poke,
  w: 60,
  h: 18,
  lasts: 1.6,
  does(it, w, h) {
    it.which = Math.max(0, Math.min(4, Math.floor((h.x - it.x + 36) / 15)))
    w.play(it, it.which, { name: 'pot', sound: 'ink-drip', over: 20 })
    w.puff({
      x: it.x - 30 + it.which * 15,
      y: it.y - 18,
      vy: -34,
      gravity: 90,
      count: 6,
      colors: [tones[it.which], cream],
    })
  },
  paint({ d }, x, y, u, it) {
    if (!u) return
    const v = x - 34 + it.which * 15
    const long = R(17 * Math.min(1, u * 2))
    d(tones[it.which], v, y - 12, 2, long)
    d(tones[it.which], v - 1, y - 13 + long, 4, 2)
  },
})
const kettle = put(340, 34, {
  id: 'works-kettle',
  word: prompts.lift,
  w: 22,
  h: 28,
  lasts: 2,
  does(it, w) {
    w.noise('kettle', it.x, it.y - 20)
    w.puff({ x: it.x + 9, y: it.y - 26, vy: -22, count: 6, colors: ['#d9d3e6', '#c9dcf0'] })
  },
  lives: answers(1.1, (it, w) => w.noise('pour', it.x, it.y - 16, { soft: true })),
  paint({ d, disk, line }, x, y, u) {
    // A stool with the kettle and one cup.
    d(ink, x - 11, y - 12, 23, 4)
    d('#ffcc87', x - 10, y - 11, 21, 1)
    for (const v of [-8, 6]) d(ink, x + v, y - 8, 3, 8)
    const up = u ? R(8 * Math.sin(u * Math.PI)) : 0
    line(ink, x + 1, y - 17 - up, x + 7, y - 21 - up, 3)
    disk(ink, x - 4, y - 18 - up, 7, 6)
    disk('#c75b55', x - 4, y - 18 - up, 6, 5)
    d(peach, x - 7, y - 21 - up, 3, 1)
    d(ink, x - 7, y - 27 - up, 7, 2)
    d(ink, x + 6, y - 17, 6, 5)
    d(cream, x + 7, y - 16, 4, 3)
    if (up > 5) d('#8a5a48', x + 8, y - 21 - up, 1, up + 5)
  },
})

// Five pots of flowers that have been meant for a hill. Each of them opens with a note of its own.
const flowers = (col, note, tone) =>
  put(col, 20, {
    id: 'flower-' + note,
    word: prompts.tap,
    w: 14,
    h: 26,
    lasts: 3.4,
    busy: 0.15,
    does: (it, w) => void w.play(it, note, { name: 'flower', sound: 'glass-note', up: 32 }),
    paint({ d, disk }, x, y, u) {
      d(ink, x - 6, y - 9, 13, 9)
      d('#a85c50', x - 5, y - 8, 11, 7)
      d('#d4825f', x - 5, y - 8, 11, 2)
      const open = u ? Math.min(1, u * 8) * Math.min(1, (1 - u) * 3) : 0
      const high = 17 + R(3 * open)
      d('#3f7f7a', x, y - high, 1, high - 9)
      d('#5d8a5e', x + 1, y - 13, 3, 1)
      const r = 2 + R(4 * open)
      disk(ink, x, y - high, r + 1)
      disk(tone, x, y - high, r)
      if (r > 3) disk('#fff3bb', x, y - high, 2)
    },
  })
// A telescope that looks along the train. The far end of it is painted.
const telescope = put(342, 20, {
  id: 'telescope',
  word: prompts.turn,
  w: 30,
  h: 32,
  lasts: 2.6,
  does: (it, w) => void w.noise('lens-ratchet', it.x, it.y - 22),
  lives: answers(1.7, (it, w) => w.noise('curio-pop', it.x + 12, it.y - 30, { soft: true })),
  paint(b, x, y, u) {
    const { line, disk } = b
    for (const v of [-9, 0, 9]) line(ink, x, y - 17, x + v, y - 1, 3)
    const a = -0.35 - (u ? 0.8 * Math.sin(u * Math.PI) : 0)
    const [c, s] = [Math.cos(a), Math.sin(a)]
    line(ink, x - 10 * c, y - 19 - 10 * s, x + 16 * c, y - 19 + 16 * s, 8)
    line('#ed965b', x - 10 * c, y - 19 - 10 * s, x + 16 * c, y - 19 + 16 * s, 5)
    line('#ffcc87', x + 5 * c, y - 20 + 5 * s, x + 15 * c, y - 20 + 15 * s, 1)
    const [X, Y] = [R(x + 18 * c), R(y - 19 + 18 * s)]
    disk(ink, X, Y, 5)
    disk('#7fb6c6', X, Y, 4)
    // For whoever looks into it from the wrong side there is an eye.
    if (u > 0.6 && u < 0.95) {
      disk(cream, X, Y, 3, 2)
      disk(ink, X, Y, 1)
    }
    emit(b.ctx, X, Y, 24, 0xa9d3d8, 0.5)
  },
})
// A cloud that has not been hung up yet. It is tied down, for it would like to.
const cloud = put(327, 20, {
  id: 'spare-cloud',
  word: prompts.letGo,
  w: 40,
  h: 40,
  lasts: 4.5,
  does: (it, w) => void w.noise('creak', it.x, it.y - 10),
  lives(it, w) {
    if (it.at > 0 && it.rained !== it.at && w.time - it.at > 2) {
      it.rained = it.at
      w.puff({
        x: it.x,
        y: it.y - 60,
        vy: 40,
        spread: 30,
        count: 12,
        gravity: 120,
        colors: ['#a9d3d8', '#c9dcf0'],
      })
      w.noise('drip', it.x, it.y - 20)
    }
  },
  paint({ d, disk, line }, x, y, u, it, t) {
    const up = 26 + R(34 * (u ? Math.sin(u * Math.PI) : 0) + 2 * Math.sin(t))
    d(ink, x - 9, y - 6, 19, 6)
    d('#a5643c', x - 8, y - 5, 17, 4)
    line('#c9b8a0', x, y - 6, x, y - up, 1)
    for (const [v, w, r] of [
      [-12, -4, 7],
      [0, -9, 10],
      [12, -4, 8],
      [2, -2, 11],
    ])
      disk(ink, x + v, y - up + w, r + 1, r * 0.8 + 1)
    for (const [v, w, r] of [
      [-12, -4, 7],
      [0, -9, 10],
      [12, -4, 8],
      [2, -2, 11],
    ])
      disk('#a9b4d4', x + v, y - up + w, r, r * 0.8)
    d('#e8dcf0', x - 6, y - up - 16, 10, 2)
  },
})

// It hangs from the empty hook, in front of the board.
const asked = only(
  label({ text: signs.hookThirteen, look: 'tag', up: 40, dx: 7, when: '!fits', free: true, era: 'now' }),
)
const tag = { ...asked, kind: { ...asked.kind, layer: 1 } }

export const works = [
  at(343, 28, tag),
  at(347, 27, label({ text: signs.boardBell, look: 'brass', up: 32, dx: 2, free: true, era: 'now' })),
  easel,
  pots,
  kettle,
  at(332, 33, life.mouse({ nest: -110, range: 70, dye: { g: '#a9b4d4' } })),
  at(345, 24, life.moths({ goal: 'lamp' })),
  flowers(325, 0, '#c75b55'),
  flowers(329, 2, '#dca440'),
  flowers(331, 3, '#a9d3d8'),
  flowers(333, 4, '#f0a0a8'),
  flowers(339, 5, '#c9a0e0'),
  cloud,
  telescope,
  vent(353, 20, 'needle'),
  at(343, 19, life.pigeon({ range: 50 })),
]

// ---- The engine

const whistles = put(366, 20, {
  id: 'three-whistles',
  word: prompts.blow,
  w: 30,
  h: 26,
  lasts: 1.6,
  busy: 0.3,
  does(it, w) {
    const n = (it.times - 1) % 3
    w.play(it, [0, 2, 4][n], { name: 'pipe', sound: 'whistle', up: 34 })
    w.puff({
      x: it.x - 10 + n * 10,
      y: it.y - 26 + n * 4,
      vy: -44,
      count: 6,
      colors: ['#d9d3e6', '#c9dcf0'],
    })
  },
  paint({ d }, x, y, u, it) {
    const now = u ? (it.times - 1) % 3 : -1
    d(ink, x - 15, y - 5, 31, 5)
    d('#7c4650', x - 14, y - 4, 29, 3)
    for (let n = 0; n < 3; n++) {
      const [v, high] = [x - 12 + n * 10, 24 - n * 4]
      d(ink, v - 1, y - high - 1, 7, high - 3)
      d('#ed965b', v, y - high, 5, high - 5)
      d('#ffcc87', v, y - high, 1, high - 5)
      d(ink, v, y - high + 7, 5, 2)
      if (n === now) d(cream, v, y - high - 1, 5, 1)
    }
  },
})
// Under the bed. Whoever is asleep here is one of those who hold on to the other's hand.
const blanket = put(384, 32, {
  id: 'quilt-lump',
  word: prompts.poke,
  reach: 26,
  layer: 1,
  w: 60,
  h: 24,
  lasts: 2.8,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 18),
  lives: answers(0.9, (it, w) => w.noise(it.times % 2 ? 'purr' : 'snore', it.x, it.y - 18)),
  paint({ d, disk }, x, y, u) {
    if (!u) return
    // A lump goes from one end to the other and settles down.
    const v = x - 14 + R(50 * Math.min(1, u * 1.5))
    disk(ink, v, y - 24, 9, 5)
    disk('#dca440', v, y - 23, 8, 4)
    d('#3a2233', v, y - 27, 1, 5)
  },
})
const dials = put(366, 34, {
  id: 'dials',
  dx: -8,
  word: prompts.tap,
  reach: 20,
  w: 50,
  h: 30,
  lasts: 1.6,
  does: (it, w) => void w.noise('glass-tap', it.x, it.y - 30),
  paint({ d, line }, x, y, u) {
    // Low enough to be tapped: how much there is left of what they do not need.
    d(ink, x - 9, y - 38, 19, 19)
    d('#ffcc87', x - 8, y - 37, 17, 17)
    d(cream, x - 6, y - 35, 13, 13)
    const swing = u ? Math.sin(u * 24) * (1 - u) : 0
    line(
      '#a45658',
      x,
      y - 24,
      x + R(8 * Math.sin(-0.8 + swing)),
      y - 24 - R(8 * Math.cos(-0.8 + swing)),
      1,
    )
    d(ink, x - 1, y - 25, 3, 3)
    d(ink, x - 2, y - 19, 5, 19)
    d('#a5643c', x - 1, y - 19, 3, 19)
  },
})
const slippers = put(389, 32, {
  id: 'slippers',
  word: prompts.try,
  layer: 1,
  w: 46,
  h: 8,
  lasts: 1.4,
  does: (it, w) => void w.noise('steps', it.x, it.y),
  lives: answers(0.8, (it, w) => w.noise('steps', it.x + 12, it.y, { soft: true })),
  paint({ d }, x, y, u) {
    if (!u) return
    const [v, up] = [x - 22 + R(9 * Math.sin(u * Math.PI)), R(4 * Math.abs(Math.sin(u * Math.PI * 3)))]
    d(ink, v, y - 6 - up, 10, 6)
    d('#a45658', v + 3, y - 5 - up, 6, 4)
    d(peach, v + 1, y - 3 - up, 8, 2)
  },
})

export const engine = [
  whistles,
  blanket,
  dials,
  slippers,
  at(384, 28, life.moths({ goal: 'lamp' })),
  at(368, 33, life.mouse({ nest: -60, range: 30 })),
  at(363, 19, life.pigeon({ range: 30 })),
  at(386, 15, life.pigeon({ range: 14, dye: { h: '#e8dcf0', H: '#c9a0a8' } })),
]
