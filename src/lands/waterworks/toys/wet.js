import { ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { cues } from './cues.js'
import { brass, iron } from '../pieces/metal.js'

// Small things that have water in them. Each is touched, does its one thing and is what it was before.
const R = Math.round

/** Drops that fall from `y` to `foot`, one after the other, while `u` runs from 0 to 1. */
export function drops(b, u, spots, foot, tone = '#7fd0cf') {
  if (!u) return
  for (const [n, [x, y]] of spots.entries()) {
    const k = u * 1.6 - n * 0.18
    if (k < 0 || k > 1.25) continue
    if (k < 1) b.d(tone, x, R(y + (foot - y) * k * k), 1, 3)
    else for (const side of [-1, 1]) b.d(tone, x + side * R(2 + (k - 1) * 14), foot - 2, 2, 1)
  }
}

/** Something of the painter's that stands there already and drips when it is touched: `spots` from its foot. */
export const soaked = ({ w, h, spots, noise = 'cloth', ...more }) =>
  toy({
    w,
    h,
    lasts: 1.4,
    ...cues([noise, 0, 20], ['drip', 0.3]),
    paint: (b, x, y, u) => drops(b, u, spots.map(([p, v]) => [x + p, y + v]), y), // prettier-ignore
    ...more,
  })

/** A tub turned over, and each has its own voice: `note` from 0, a wash tub, to 4, a tin mug. */
export const drum = ({ note, tone, light, ...more }) => {
  const [wide, high] = [30 - note * 4, 20 - note * 2]
  return toy({
    w: wide,
    h: high,
    word: prompts.tap,
    lasts: 0.5,
    busy: 0.3,
    does: (it, w) => void w.play(it, note, { name: 'gong', up: high + 6 }),
    paint(b, x, y, u) {
      const low = u ? R(2 * Math.sin(u * Math.PI * 3) * (1 - u)) : 0
      const from = x - (wide >> 1)
      b.d(ink, from, y - high + low, wide, high - low)
      b.d(tone, from + 1, y - high + 1 + low, wide - 2, high - 2 - low)
      b.d(light, from + 1, y - high + 1 + low, wide - 2, 2)
      b.d(light, from + 3, y - high + 5 + low, 2, high - 8 - low)
      b.d(ink, from - 1, y - 3, wide + 2, 3)
      b.d(light, from, y - 2, wide, 1)
      if (u && u < 0.6)
        for (const side of [-1, 0, 1]) b.d('#7fd0cf', x + side * R(5 + u * 12), y - high - R(12 * Math.sin(u * 5)), 1, 2) // prettier-ignore
    },
    ...more,
  })
}

/** Gumboots somebody has left full. Tipped over, they give back what lives in them. */
export const boots = (more = {}) =>
  toy({
    w: 26,
    h: 16,
    word: prompts.kick,
    lasts: 1.8,
    ...cues(['splash', 0], ['croak', 0.6]),
    paint({ d }, x, y, u, it) {
      const tip = u > 0 && u < 0.75
      d(ink, x - 12, y - 16, 9, 16)
      d('#c98446', x - 11, y - 15, 6, 14)
      d('#ffcc87', x - 11, y - 15, 6, 2)
      d(ink, x - 6, y - 6, 7, 6)
      d('#c98446', x - 6, y - 5, 6, 4)
      if (!tip) {
        d(ink, x + 1, y - 16, 9, 16)
        d('#c98446', x + 2, y - 15, 6, 14)
        d('#ffcc87', x + 2, y - 15, 6, 2)
        d(ink, x + 7, y - 6, 7, 6)
        d('#c98446', x + 7, y - 5, 6, 4)
        // Two eyes over the rim.
        if (!u && it.times % 2 === 0) (d('#8fc09a', x + 2, y - 17, 6, 2), d(ink, x + 3, y - 17, 1, 1), d(ink, x + 6, y - 17, 1, 1)) // prettier-ignore
        return
      }
      d(ink, x + 1, y - 8, 17, 8)
      d('#c98446', x + 2, y - 7, 15, 6)
      d(ink, x + 1, y - 13, 7, 6)
      d('#c98446', x + 2, y - 12, 5, 5)
      const far = R(12 * Math.min(1, u * 3))
      d('#7fd0cf', x + 18, y - 2, far, 2)
      if (u > 0.2) (d('#4f7a5a', x + 20, y - 7, 8, 5), d('#8fc09a', x + 21, y - 8, 3, 2), d('#8fc09a', x + 25, y - 8, 3, 2), d(ink, x + 22, y - 7, 1, 1), d(ink, x + 26, y - 7, 1, 1)) // prettier-ignore
    },
    ...more,
  })

/** A shower that has one drop left, and is proud of it. After it a whole minute of rust. */
export const shower = (more = {}) =>
  toy({
    w: 20,
    h: 70,
    layer: -3,
    word: prompts.pull,
    lasts: 2.2,
    ...cues(['chain', 0, 50], ['gurgle', 0.3, 60], ['plip', 1.5]),
    paint(b, x, y, u) {
      const { d } = b
      d(ink, x + 5, y - 78, 5, 78)
      d(brass.body, x + 6, y - 77, 3, 77)
      d(brass.light, x + 6, y - 77, 1, 77)
      d(ink, x - 9, y - 80, 19, 5)
      d(brass.light, x - 8, y - 79, 17, 3)
      d(ink, x - 14, y - 76, 13, 5)
      d(brass.rim, x - 13, y - 75, 11, 2)
      const pull = u && u < 0.4 ? 5 : 0
      for (let v = 0; v < 24 + pull; v += 2) d(iron.rim, x + 13, y - 76 + v)
      d(ink, x + 11, y - 52 + pull, 5, 5)
      d('#c4545c', x + 12, y - 51 + pull, 3, 3)
      // It shivers, thinks, and lets go of one.
      if (u > 0.15 && u < 0.6) d('#7fd0cf', x - 9 + (R(u * 40) % 2), y - 71, 3, 3)
      if (u >= 0.6) drops(b, (u - 0.6) * 2, [[x - 8, y - 70]], y)
    },
    ...more,
  })

/** A tap over a drain. It gives what it has: a bubble. */
export const tap = (more = {}) =>
  toy({
    w: 14,
    h: 26,
    layer: -3,
    word: prompts.turn,
    lasts: 2.6,
    free: true,
    ...cues(['creak', 0, 20], ['bubble', 0.5, 14]),
    paint({ d, disk }, x, y, u, it, t) {
      d(ink, x - 5, y - 26, 13, 6)
      d(brass.light, x - 4, y - 25, 11, 3)
      d(ink, x - 6, y - 24, 5, 9)
      d(brass.light, x - 5, y - 23, 3, 7)
      const turn = u && u < 0.3 ? 2 : 0
      d(ink, x - 1 - turn, y - 31, 7 + 2 * turn, 4)
      d('#c4545c', x - turn, y - 30, 5 + 2 * turn, 2)
      if (!u || u < 0.15) return
      const k = Math.min(1, (u - 0.15) * 2)
      const up = Math.max(0, u - 0.6) * 90
      const [cx, cy] = [x - 4 + R(2 * Math.sin(t * 4)), R(y - 11 - up)]
      disk('#cfeadb', cx, cy, 2 + R(4 * k))
      disk('#2f7f7a', cx, cy, 1 + R(4 * k))
      d('#ffffff', cx - 2, cy - 2)
    },
    ...more,
  })

/** A cake of soap on the floor. Whoever touches it knows more about it afterwards. */
export const cake = (more = {}) =>
  toy({
    w: 14,
    h: 6,
    word: prompts.touch,
    lasts: 1.6,
    does(it, w, h) {
      it.way = Math.sign(it.x - h.x) || 1
      w.noise('slide', it.x, it.y, { soft: true })
    },
    paint({ d }, x, y, u, it) {
      // Along the floor to the wall it always comes back from.
      const off = u ? R(it.way * 38 * Math.sin(Math.PI * u)) : 0
      d(ink, x - 6 + off, y - 6, 12, 6)
      d('#e8a9a0', x - 5 + off, y - 5, 10, 4)
      d('#fbd9cf', x - 5 + off, y - 5, 10, 1)
      if (u) for (const n of [1, 2, 3]) d('#cfeadb', x + R(off * (1 - n * 0.2)), y - 2 - n * 3, 2, 2)
    },
    ...more,
  })

/** A jam jar with somebody in it who looks at whoever looks. */
export const jam = (more = {}) =>
  toy({
    w: 16,
    h: 18,
    word: prompts.tap,
    lasts: 2.4,
    does: (it, w) => void w.noise('glass-tap', it.x, it.y - 8),
    paint({ d }, x, y, u, it, t) {
      d(ink, x - 7, y - 18, 14, 18)
      d('#79b8b0', x - 6, y - 14, 12, 13)
      d('#cfeadb', x - 6, y - 17, 12, 2)
      d('#cfeadb', x - 5, y - 13, 1, 10)
      // It turns round, stares, and blows a bubble.
      const swim = u ? 0 : R(2 * Math.sin(t * 0.8))
      d('#c4545c', x - 3 + swim, y - 8, 6, 3)
      d('#ed965b', x - 2 + swim, y - 9, 4, 1)
      if (u) (d('#fff3bb', x - 1, y - 9, 3, 3), d(ink, x, y - 8, 1, 1))
      else (d('#c4545c', x - 5 + swim, y - 9, 2, 5), d(ink, x + 2 + swim, y - 8, 1, 1))
      if (u > 0.4) d('#ffffff', x + 3, y - 9 - R((u - 0.4) * 9), 2, 2)
    },
    ...more,
  })
