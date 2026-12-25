import { cream, ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import * as life from '../../kit/parts/creatures/index.js'
import { prompts } from '../../words.js'
import { isAway } from '../parts/leaves.js'
import { answers, put, vent } from './pieces.js'

// The Cold Van and the Mail Van, inside and on top.
const R = Math.round
const snow = ['#f0f6ee', '#c9dcf0']

// Whatever one draws into the frost is a picture for a moment, and then the frost has other ideas.
const sketches = [
  // A house.
  [-14, 0, -14, -14, 0, -26, 14, -14, 14, 0, -14, 0],
  // A fish.
  [-18, -12, -6, -21, 8, -12, 18, -20, 18, -5, 8, -12, -6, -4, -18, -12],
  // A face that is pleased with itself.
  [-10, -20, -10, -16, -10, -18, 10, -20, 10, -16, 12, -10, 5, -4, -5, -4, -12, -10],
  // The hills, without a step.
  [-22, -8, -13, -17, -5, -9, 4, -20, 13, -10, 22, -14],
]
const pane = put(109, 34, {
  id: 'frost-pane',
  dx: 8,
  dy: -18,
  reach: 30,
  word: prompts.touch,
  layer: -2,
  w: 56,
  h: 30,
  lasts: 6,
  busy: 0.3,
  does: (it, w) => void w.noise('glass-scrape', it.x, it.y - 12, { soft: true }),
  paint({ d, line }, x, y, u, it) {
    for (let n = 0; n < 26; n++) {
      const [a, c] = [(n * 23) % 58, (n * 13) % 30]
      d(n % 3 ? '#8fb0d0' : '#c9dcf0', x - 29 + a, y - c, 3 - (n % 3), 1)
    }
    if (!u) return
    const points = sketches[(it.times - 1) % sketches.length]
    const many = points.length / 2 - 1
    // It is drawn quickly and grows over from its beginning.
    const [from, to] = [Math.max(0, (u - 0.7) / 0.3) * many, Math.min(1, u * 6) * many]
    for (let n = Math.floor(from); n < to; n++) {
      const [a, c, e, f] = points.slice(n * 2, n * 2 + 4)
      const k = Math.min(1, to - n)
      line('#f0f6ee', x + a, y + c, x + R(a + (e - a) * k), y + R(c + (f - c) * k), 2)
    }
  },
})

// Three handfuls make somebody. The fourth is one too many for him.
const small = put(105, 34, {
  id: 'small-snowman',
  dx: 6,
  word: prompts.touch,
  w: 16,
  h: 22,
  lasts: 1,
  does(it, w) {
    w.noise(it.times % 4 ? 'sand' : 'sigh', it.x, it.y - 6)
    w.puff({ x: it.x, y: it.y - 8, vy: -20, count: 6, colors: snow })
  },
  paint({ d, disk }, x, y, u, it) {
    const made = (it.times ?? 0) % 4
    disk(ink, x, y - 2, 11, 3)
    disk(snow[1], x, y - 2, 10, 2)
    const sizes = [7, 5, 4]
    let v = y - 1
    for (let n = 0; n < made; n++) {
      const r = sizes[n]
      disk(ink, x, v - r, r + 1, r + 1)
      disk(snow[0], x, v - r, r, r)
      disk(snow[1], x + 1, v - r + 2, r - 2, r - 3)
      v -= 2 * r - 2
    }
    if (made === 3) {
      const wink = u && u < 0.5
      d(ink, x - 2, v + 1, 1, 2)
      if (!wink) d(ink, x + 2, v + 1, 1, 2)
      d('#ed965b', x, v + 4, 4, 1)
    }
  },
})

/** Under his chair, over the drain, lies his spare one. One sees it when he has got up. */
const carrot = put(101, 34, {
  id: 'spare-carrot',
  dx: 2,
  word: prompts.poke,
  layer: 1,
  w: 14,
  h: 6,
  lasts: 0.9,
  when: 'given-scarf',
  does(it, w) {
    w.noise('tick', it.x, it.y)
    w.set(it.land, 'carrot', true, true)
  },
  lives(it) {
    it.owner ??= it.land.things.find((one) => one.name === 'hodge')
  },
  paint({ d }, x, y, u, it) {
    if (!isAway(it.owner)) return
    const roll = u ? R(5 * Math.sin(u * Math.PI)) : 0
    d(ink, x - 7 + roll, y - 5, 13, 5)
    d('#ed965b', x - 6 + roll, y - 4, 11, 3)
    d('#a85c50', x - 2 + roll, y - 4, 1, 2)
    d('#5d8a5e', x + 5 + roll, y - 5, 3, 2)
  },
})

// A pile of snow on the roof: she throws one, and somebody below the bank is hit.
const snowball = put(91, 20, {
  id: 'roof-snow',
  word: prompts.throw,
  w: 26,
  h: 12,
  lasts: 2.2,
  does(it, w, h) {
    it.way = h.dir || 1
    w.noise('whoosh', it.x, it.y - 20)
  },
  lives: answers(1.35, (it, w) => {
    w.noise('sand', it.x + it.way * 140, it.y + 90)
    w.noise('inhale', it.x + it.way * 150, it.y + 90, { soft: true })
  }),
  paint({ d, disk }, x, y, u, it) {
    disk(ink, x, y - 3, 14, 5)
    disk(snow[1], x, y - 3, 13, 4)
    disk(snow[0], x - 3, y - 5, 7, 3)
    if (!u || u > 0.62) return
    const k = u / 0.62
    disk(ink, x + R(it.way * 140 * k), y - 26 - R(70 * k - 190 * k * k), 3)
    d(snow[0], x - 1 + R(it.way * 140 * k), y - 28 - R(70 * k - 190 * k * k), 3, 3)
  },
})

export const cold = [
  pane,
  small,
  carrot,
  // As white as he is, and it keeps to his newspapers.
  at(93, 33, life.mouse({ nest: -40, range: 50, dye: { g: '#c9dcf0', s: '#f0f6ee' }, gathers: false })),
  vent(86, 20, 'sigh'),
  snowball,
  vent(108, 20, 'drip'),
  at(103, 19, life.pigeon({ range: 60 })),
]

// ---- The Mail Van

const sneezes = (col, dx, id, voice) =>
  put(col, 34, {
    id,
    dx,
    word: prompts.poke,
    layer: 1,
    w: 26,
    h: 26,
    lasts: 1.8,
    does: (it, w) => void w.noise('rustle', it.x, it.y - 12),
    lives: answers(0.8, (it, w) => {
      w.noise(voice, it.x, it.y - 14)
      w.puff({ x: it.x, y: it.y - 28, vy: -26, count: 5, colors: [cream, '#a08090'] })
    }),
    paint({ d }, x, y, u) {
      // Something in there comes to the cloth, twice, and goes away again.
      if (!u) return
      const k = Math.max(0, Math.sin(u * Math.PI * 4)) * (1 - u)
      if (k < 0.1) return
      const r = R(7 * k) + 1
      for (let v = -r; v <= r; v++) {
        const half = R(Math.sqrt(r * r - v * v))
        d('#d4a27c', x - half, y - 15 + v, 2 * half, 1)
      }
      d('#8a6a58', x - r, y - 14 + r, 2 * r, 1)
    },
  })

// The stamp of the sorting table. It is loud, and there is nothing it has not stamped.
const stamp = put(129, 31, {
  id: 'counter-stamp',
  word: prompts.press,
  w: 16,
  h: 16,
  lasts: 0.8,
  does: (it, w) => void w.noise('stamp', it.x, it.y - 4),
  paint({ d }, x, y, u, it) {
    const down = u && u < 0.3 ? 0 : 5
    for (let n = 0; n < Math.min(5, it.times ?? 0); n++)
      d(n % 2 ? '#c75b55' : '#4a6a9a', x - 9 + n * 4, y - 1, 3, 1)
    d(ink, x - 4, y - 6 - down, 9, 6)
    d('#a85c50', x - 3, y - 5 - down, 7, 3)
    d(ink, x - 1, y - 13 - down, 3, 7)
    d('#ffcc87', x - 2, y - 15 - down, 5, 3)
  },
})

// The front of the counter sounds hollow, and something small rolls against it from inside.
const hollow = put(130, 34, {
  id: 'hollow-counter',
  word: prompts.knock,
  layer: 2,
  w: 20,
  h: 28,
  lasts: 1.5,
  does: (it, w) => void w.call('knock', it.x, it.y - 18, it, 120),
  lives: answers(0.7, (it, w) => w.noise('knock-back', it.x, it.y - 6, { soft: true })),
  paint: () => {},
})

// A loft for the post that is in a hurry. Behind every door somebody is asleep on a letter.
const loft = put(134, 20, {
  id: 'pigeon-loft',
  word: prompts.knock,
  w: 52,
  h: 30,
  lasts: 2.4,
  does: (it, w) => void w.noise('knock', it.x, it.y - 14),
  lives: answers(0.5, (it, w) => w.noise('pigeon', it.x, it.y - 16)),
  paint({ d, disk }, x, y, u, it) {
    for (const v of [-22, 18]) d(ink, x + v, y - 6, 4, 6)
    d(ink, x - 27, y - 28, 54, 23)
    d('#a85c50', x - 26, y - 27, 52, 21)
    for (let n = 0; n < 8; n++) d('#8a4650', x - 26 + n * 7, y - 27, 1, 21)
    d(ink, x - 30, y - 32, 60, 5)
    d('#4d5a86', x - 29, y - 31, 58, 2)
    for (let n = 0; n < 3; n++) {
      const v = x - 17 + n * 17
      d(ink, v - 5, y - 22, 11, 13)
      d('#21162a', v - 4, y - 21, 9, 11)
      d('#d4825f', v - 6, y - 9, 13, 2)
      // Each in its turn, and the wrong one first.
      const from = ((n + (it.times ?? 0)) % 3) * 0.16 + 0.12
      if (!u || u < from || u > from + 0.5) continue
      disk('#8993ae', v, y - 14, 4, 5)
      d(ink, v + 1, y - 17, 1, 2)
      d('#ed965b', v + 4, y - 15, 3, 2)
    }
  },
})

export const mail = [
  sneezes(143, -2, 'sack-1', 'sneeze'),
  sneezes(124, 10, 'sack-2', 'giggle'),
  stamp,
  hollow,
  at(136, 24, life.moths({ goal: 'lamp' })),
  vent(126, 20, 'stamp'),
  loft,
  vent(148, 20, 'clack'),
  at(140, 19, life.pigeon({ range: 70 })),
]
