import { cream, ink, peach } from '../../../art/brush.js'
import { emit } from '../../../lighting/lights.js'
import { still } from '../../kit/paint/decor.js'
import { prompts } from '../../words.js'

// What there is on board of the country itself: a cloth on the hill over the Tunnel, and a room in the crown of
// the Wood. Both go by once a lap and were never meant for passengers.
const R = Math.round

const cloth = still(72, 14, ({ d }, w, h) => {
  for (let v = 0; v < 6; v++) {
    const slant = v * 2
    d(ink, 8 - slant + 2, h - 6 + v, w - 16 + slant, 1)
    for (let x = 10 - slant; x < w - 8; x += 6)
      d((x + v * 3) % 12 < 6 ? '#c75b55' : cream, x, h - 6 + v, 6, 1)
  }
  // A thermos flask, and a hat to keep the wind off.
  d(ink, 54, h - 14, 7, 11)
  d('#3f8a7a', 55, h - 13, 5, 9)
  d('#dca440', 55, h - 14, 5, 2)
})

/** Two sandwiches. She may have one; the other is for whoever comes next. For a `toy`. */
export const sandwiches = {
  w: 34,
  h: 12,
  lasts: 0.8,
  does(it, w) {
    w.noise('chew', it.x, it.y - 6)
    w.puff({ x: it.x - 8, y: it.y - 8, count: 4, vy: -14, colors: [peach, cream] })
  },
  paint(b, x, y, u, it) {
    cloth(b.ctx, x + 6, y + 2)
    const { d } = b
    // Every bite is one bite. Of the last corner she leaves the crust.
    const left = Math.max(3, 14 - 3 * (it.times ?? 0))
    for (const [from, wide] of [
      [x - 16, left],
      [x + 3, 14],
    ]) {
      d(ink, from, y - 9, wide + 1, 8)
      d(peach, from, y - 8, wide, 2)
      d('#7fa060', from, y - 6, wide, 1)
      d('#c75b55', from, y - 5, wide, 1)
      d('#efc49a', from, y - 4, wide, 2)
    }
  },
}

/** The furniture of the room in the tree: a chair, a table with a candle, a door with a mat before it. */
const furnished = still(150, 46, ({ d }, w, h) => {
  d(ink, 24, h - 26, 4, 26)
  d('#a85c50', 25, h - 25, 2, 24)
  d(ink, 24, h - 12, 20, 4)
  d('#7a4260', 25, h - 11, 18, 2)
  d(ink, 40, h - 9, 3, 9)
  d(ink, 52, h - 17, 22, 3)
  d('#d4825f', 53, h - 16, 20, 1)
  d(ink, 62, h - 14, 3, 14)
  d('#e8dcc0', 61, h - 22, 4, 5)
  // A door that leads into the trunk.
  d(ink, 125, h - 38, 22, 38)
  d('#3f8a7a', 126, h - 37, 20, 37)
  d('#7fb6a0', 126, h - 37, 20, 1)
  for (const y of [32, 16]) d('#2f6b5f', 129, h - y, 14, 11)
  d('#ffcc87', 142, h - 18, 2, 2)
  d('#a5743c', 121, h - 2, 29, 2)
  d('#d4a27c', 122, h - 2, 27, 1)
})

export const treeRoom = {
  layer: 4,
  paint: (it, b) => furnished(b.ctx, it.x, it.y),
}

/** The candle. Lit, it stays lit, and whoever stands on the road in front of the train sees the window. */
export const candle = {
  reach: 14,
  layer: 5,
  prompt: (it, w) => (w.on(it.land, 'tree-candle') ? prompts.putOut : prompts.light),
  use(it, w) {
    const lit = !w.on(it.land, 'tree-candle')
    w.set(it.land, 'tree-candle', lit, true)
    w.noise(lit ? 'flare' : 'fizzle', it.x, it.y - 22)
    return 'operate'
  },
  light: (it) => ({ x: it.x, y: it.y - 24, radius: 60 }),
  paint(it, b, w, t) {
    if (!w.on(it.land, 'tree-candle')) return
    const [x, y] = [R(it.x), R(it.y) - 23]
    const lean = w.reduced ? 0 : R(Math.sin(t * 5))
    b.d('#ed965b', x - 1, y - 5, 3, 5)
    b.d('#fff3bb', x + (lean > 0 ? 1 : 0), y - 6, 1, 4)
    emit(b.ctx, x, y - 3, 60, 0xffb060, 0.9)
  },
}

/** Somebody knocks back from inside the tree. For a `toy` without a drawing of its own. */
export const door = {
  w: 22,
  h: 38,
  lasts: 1.6,
  does(it, w) {
    w.call('knock', it.x, it.y - 20, it, 100)
    it.answers = w.time + 1
  },
  lives(it, w) {
    if (!it.answers || w.time < it.answers) return
    it.answers = 0
    w.noise('knock-back', it.x, it.y - 20)
  },
  // Behind the keyhole it grows light for a moment.
  paint: ({ d }, x, y, u) => (u > 0.55 ? d(peach, x + 7, y - 15, 2, 3) : undefined),
}
