import { at } from '../../kit/place.js'
import { sided } from '../../kit/parts/creatures/art.js'
import { answer } from '../parts/answer.js'
import { inBelfry } from '../tower/way.js'
import { spotAt } from '../parts/hers.js'
import { block, brass, dark, face, gold, ink, light, linen, R, rim, worn } from '../look/tones.js'
import { ball, burst, drifts, rings, wisp } from './draw.js'

// The cliff opposite: the western stop, the three ledges of the Loft, and the old stair behind them.

// ---- the western stop

// It follows the belfry by itself. She only has to look.
const telescope = answer({
  w: 30,
  h: 40,
  says: 'Look',
  voice: 'lens-tap',
  does(it, w) {
    const { t } = it.land.kept
    const [col, row] = inBelfry(12, 7, t)
    w.glance(...spotAt(it.land, col, row), 2.6)
  },
})

// Whatever is in there knocks back, once less every time.
const trunk = answer({
  w: 28,
  h: 24,
  says: 'Knock',
  voice: 'knock',
  lives(it, w) {
    if (it.touched === null || it.answered === it.times || w.time - it.real < 0.8) return
    it.answered = it.times
    if (it.times % 4) w.noise('knock-back', it.x, it.y - 8)
  },
  draw(b, x, y, age, it, w) {
    const late = w.time - it.real - 0.8
    if (age < 0 || late < 0 || late > 1 || it.times % 4 === 0) return
    b.d(ink, x - 8, y - 22, 17, 3)
    b.d(rim, x - 3, y - 21, 2, 1)
    b.d(rim, x + 2, y - 21, 2, 1)
  },
})

const flower = answer({
  w: 10,
  h: 22,
  says: 'Smell',
  voice: 'sigh',
  draw(b, x, y, age, it) {
    const { d } = b
    // Every petal it loses is there again when she has sat for a while.
    const left = age < 0 ? 5 : Math.max(0, 5 - Math.floor(age * 3))
    d('#7e6258', x, y - 14, 2, 14)
    d('#a8937f', x - 4, y - 6, 4, 2)
    d('#a8937f', x + 2, y - 9, 4, 2)
    d(gold, x - 1, y - 18, 4, 4)
    for (const [n, [u, v]] of [
      [-4, -18],
      [-1, -22],
      [3, -20],
      [3, -16],
      [-2, -14],
    ].entries()) {
      if (n >= left) continue
      d(ink, x + u - 1, y + v - 1, 5, 5)
      d(rim, x + u, y + v, 3, 3)
    }
    if (it.touched !== null)
      drifts(b, x, y - 14, age, { n: 5, up: 12, wide: 30, tones: [rim, linen], long: 3 })
  },
})

// ---- the Loft

const inPockets = ['ticket', 'bone', 'spoon', 'none']
const pockets = answer({
  w: 26,
  h: 40,
  dx: -14,
  says: 'Search',
  voice: ['cloth', 'coin', 'rustle'],
  draw({ d }, x, y, age, it) {
    if (age < 0 || age > 3) return
    const what = inPockets[(it.times - 1) % 4]
    const up = R(Math.min(1, age * 4) * 8)
    const v = y - 24 - up
    if (what === 'ticket') {
      d(ink, x - 6, v, 13, 8)
      d(light, x - 5, v + 1, 11, 6)
      for (const u of [-2, 1]) d(dark, x + u, v + 3, 1, 2)
    } else if (what === 'bone') {
      d(ink, x - 7, v + 1, 15, 5)
      for (const u of [-8, 5]) d(ink, x + u, v - 1, 5, 9)
      d(rim, x - 6, v + 2, 13, 3)
      for (const u of [-7, 6]) d(rim, x + u, v, 3, 7)
    } else if (what === 'spoon') {
      d(ink, x - 6, v + 2, 12, 3)
      d(worn, x - 5, v + 3, 10, 1)
      d(ink, x + 4, v, 6, 7)
      d(linen, x + 5, v + 1, 4, 5)
    } else {
      // Nothing but the pocket itself.
      d(ink, x - 5, v + 6, 11, 11)
      d(worn, x - 4, v + 7, 9, 9)
      d(ink, x + 1, v + 14, 2, 1)
    }
  },
})

const hat = answer({
  w: 16,
  h: 56,
  dx: 12,
  reach: 10,
  says: 'Tip',
  voice: ['cloth', 'pop'],
  // It greets back, a little higher than is usual.
  draw({ d }, x, y, age) {
    if (age < 0 || age > 1.8) return
    const up = R(16 * Math.sin((age / 1.8) * Math.PI))
    const v = y - 56 - up
    d(ink, x - 8, v + 6, 17, 3)
    d(ink, x - 5, v - 5, 11, 12)
    d('#4f5a5e', x - 4, v - 4, 9, 10)
    d(gold, x - 4, v + 3, 9, 1)
    d('#7e8b83', x - 7, v + 7, 15, 1)
    if (up > 8) {
      d(ink, x - 3, y - 54, 8, 6)
      d(rim, x - 2, y - 53, 2, 2)
      d(rim, x + 2, y - 53, 2, 2)
    }
  },
})

// Feathers under the hole in which the doves live.
const down = answer({
  w: 16,
  h: 8,
  says: 'Blow',
  voice: 'puff',
  draw(b, x, y, age) {
    if (age < 0) {
      for (const [u, v] of [
        [-14, 0],
        [-5, 1],
        [3, 0],
        [11, 1],
      ]) {
        b.d(linen, x + u, y - 1 - v, 6, 1)
        b.d(worn, x + u + 1, y - 2 - v, 3, 1)
      }
      return
    }
    drifts(b, x, y - 1, age, { n: 9, up: 44, wide: 60, falls: 7, tones: [linen, rim, worn], long: 5 })
  },
})

// ---- the lower ledge and the old stair

const suits = ['bell', 'cup', 'clock', 'key']
const deck = answer({
  w: 40,
  h: 24,
  says: 'Turn',
  voice: 'cards',
  draw({ d }, x, y, age, it) {
    if (age < 0) return
    const suit = suits[(it.times - 1) % 4]
    const turn = Math.min(1, age * 2)
    const wide = Math.max(1, R(6 * Math.abs(Math.cos(turn * Math.PI))))
    const [u, v] = [x + 3, y - 46]
    d(ink, u - wide - 1, v - 1, 2 * wide + 3, 21)
    d(turn < 0.5 ? '#a45658' : rim, u - wide, v, 2 * wide + 1, 19)
    if (turn < 1) return
    if (suit === 'bell') {
      d(gold, u - 2, v + 5, 5, 6)
      d(gold, u - 3, v + 10, 7, 2)
      d(ink, u, v + 12, 1, 2)
    } else if (suit === 'cup') {
      d(face, u - 3, v + 7, 6, 5)
      d(face, u + 3, v + 8, 2, 2)
      d(dark, u - 1, v + 4, 1, 2)
    } else if (suit === 'clock') {
      d(ink, u - 3, v + 5, 7, 8)
      d(linen, u - 2, v + 6, 5, 6)
      d(ink, u, v + 7, 1, 3)
    } else {
      d(gold, u - 2, v + 5, 4, 4)
      d(gold, u - 1, v + 9, 1, 6)
      d(gold, u, v + 12, 2, 1)
    }
  },
})

// It goes up to the Loft, along the rock, and nobody remembers to whom.
const tube = answer({
  w: 14,
  h: 34,
  says: 'Call',
  voice: 'hum',
  lives(it, w) {
    if (it.touched === null || it.echo >= 3) return
    if (it.heard !== it.times) [it.heard, it.echo] = [it.times, 0]
    if (w.time - it.real < 0.9 * (it.echo + 1)) return
    it.echo++
    w.noise('hum', it.x, it.y - 60 * it.echo, { quiet: true })
  },
  draw(b, x, y, age) {
    const { d } = b
    d(ink, x + 1, y - 79, 5, 63)
    d(brass, x + 2, y - 79, 3, 62)
    d(light, x + 2, y - 79, 1, 62)
    for (const v of [70, 44]) d(ink, x, y - v, 7, 3)
    d(ink, x - 7, y - 30, 12, 5)
    d(ink, x - 9, y - 33, 5, 11)
    d(gold, x - 8, y - 32, 3, 9)
    d(gold, x - 5, y - 29, 9, 3)
    rings(b, x - 6, y - 28, age, { r: 6, lasts: 0.8 })
    if (age > 0.9) rings(b, x + 3, y - 62, age - 0.9, { r: 7 })
  },
})

// A snail that has been on its way up since the tower began to fall, and will be there when it lies.
const snail = answer({
  w: 16,
  h: 60,
  reach: 12,
  says: 'Tap',
  voice: 'snail',
  draw(b, x, y, age, it) {
    const d = sided(b, x, y, -1)
    const v = -8 - R(it.land.kept.t * 1.1)
    for (let n = 0; n < -v / 6 - 1; n++) d('#96747a', 8, -6 - n * 6, 1, 3)
    d(ink, -2, v - 8, 10, 11)
    d(gold, -1, v - 7, 8, 9)
    d(brass, 1, v - 5, 5, 5)
    d(light, 2, v - 4, 2, 2)
    // Touched, it is a house and nobody is in.
    if (age >= 0 && age < 3) return
    d(ink, 4, v - 14, 5, 20)
    d(worn, 5, v - 13, 3, 18)
    for (const u of [2, 6]) d(worn, u, v - 17, 1, 4)
  },
})

const swing = answer({
  w: 14,
  h: 34,
  says: 'Push',
  voice: 'creak',
  // A lantern on a hook, long out. It throws the shadow it threw last.
  draw({ d }, x, y, age, it, w) {
    const sway = age < 0 || w.reduced ? 0 : R(9 * Math.exp(-age * 0.4) * Math.sin(age * 4))
    d(ink, x - 5, y - 80, 11, 3)
    for (let v = 0; v < 36; v++) d(ink, x + R((sway * v) / 36), y - 77 + v)
    const u = x + sway
    d(ink, u - 5, y - 42, 11, 14)
    d('#5e5470', u - 4, y - 41, 9, 12)
    d('#7f6474', u - 4, y - 41, 2, 12)
    d(ink, u - 6, y - 43, 13, 3)
    d(gold, u - 5, y - 42, 11, 1)
    d(ink, u - 1, y - 36, 3, 5)
  },
})

const step = answer({
  w: 22,
  h: 8,
  says: 'Knock',
  voice: ['stone', 'knock-back'],
  draw: (b, x, y, age) => burst(b, x, y, age, { n: 9, up: 14, wide: 34, tones: [worn, '#7e6258'] }),
})

// Somebody has left a cup of tea on the edge, for later. It is later.
const tea = answer({
  w: 12,
  h: 10,
  says: 'Stir',
  voice: ['spoon', 'porcelain'],
  draw(b, x, y, age, it, w) {
    const turn = age < 0 || w.reduced ? 0 : R(3 * Math.sin(age * 8) * Math.exp(-age * 0.3))
    b.line(ink, x + turn, y - 8, x + 2 + turn, y - 16, 2)
    b.d(light, x + 1 + turn, y - 15, 1, 6)
    block(b, x - 5, y - 8, 10, 7, linen, rim, rim)
    b.d(face, x - 4, y - 8, 8, 1)
    b.d(ink, x + 5, y - 7, 3, 4)
    wisp(b, x, y - 10, it.land.kept.t % 4, { high: 12, lasts: 4 })
  },
})

const marble = answer({
  w: 12,
  h: 10,
  range: 38,
  says: 'Flick',
  voice: 'glass-tap',
  // It rolls as far as the ledge is long, and back, because the ledge is not quite level.
  draw(b, x, y, age) {
    const u = age < 0 ? 0 : R(38 * Math.sin(Math.min(Math.PI, age * 1.1)))
    ball(b, x + u, y - 4, 3, '#7fa6b4')
    b.d(rim, x + u - 1, y - 6, 2, 1)
  },
})

export const onTheCliff = [
  at(14, 10, telescope),
  at(10, 10, trunk),
  at(17, 10, flower),
  at(12, 34, { ...pockets, reach: 6 }),
  at(13, 34, { ...hat, reach: 5 }),
  at(16, 34, { ...down, reach: 5 }),
  at(14, 23, tea),
  at(9, 44, marble),
  at(6, 44, deck),
  at(13, 44, tube),
  at(8, 53, snail),
  at(15, 56, swing),
  at(9, 65, step),
]
