// What the painters of the sky left on the planks is only furniture, see `furniture.js`. Here is what each of
// it does when somebody touches it: it paints nothing but what moves, over what stands there already.
import { at } from '../../kit/place.js'
import { emit } from '../../../lighting/lights.js'
import { touch } from './touch.js'
import { prompts } from '../../words.js'

const ink = '#1b1430'
const sky = ['#ffbf73', '#c76a5e', '#5c354a']
const hopOf = (u, times) => Math.abs(Math.sin(u * Math.PI * times)) * (1 - u)

function star(b, x, y, power) {
  b.d('#ffcc87', x - 3, y, 7, 1)
  b.d('#ffcc87', x, y - 3, 1, 7)
  b.d('#fff3bb', x - 1, y - 1, 3, 3)
  emit(b.ctx, x, y, 26, 0xffd986, power)
}

// The half gilded letter is still wet at the edge: a light runs over it, and flakes of gold come down.
const letter = touch({
  id: 'gilded',
  verb: prompts.tap,
  sound: 'chime',
  lasts: 1.4,
  w: 28,
  h: 40,
  layer: -1,
  paint(b, x, y, u) {
    if (u === null) return
    const [left, top] = [x - 22, y - 45]
    b.d('#fff9d6', left + Math.min(12, Math.round(20 * u)), top, 2, 20)
    for (let n = 0; n < 5; n++) {
      const fall = u * 1.5 - n * 0.1
      if (fall > 0 && fall < 1)
        b.d(n % 2 ? '#ffdc92' : '#fff9d6', left + 3 + n * 4, top + 21 + Math.round(24 * fall), 2, 1)
    }
  },
})

// Out of each pot, one after the other, comes a bubble with a small square of evening in it.
const pots = touch({
  id: 'pots',
  verb: prompts.touch,
  sound: 'ink-bubble',
  lasts: 2,
  w: 50,
  h: 14,
  layer: -1,
  after: (it, w) => w.noise('drip', it.x, it.y - 30, { volume: 0.3 }),
  paint(b, x, y, u) {
    if (u === null) return
    for (const [n, from] of [-23, -3, 21].entries()) {
      const rise = u * 1.6 - n * 0.25
      if (rise <= 0 || rise >= 1) continue
      const [px, py] = [x + from + Math.round(2 * Math.sin(rise * 9)), y - 14 - Math.round(34 * rise)]
      b.d('#fff3e0', px - 4, py - 3, 8, 6)
      b.d('#fff3e0', px - 3, py - 4, 6, 8)
      b.d(sky[n], px - 3, py - 3, 6, 6)
      b.d('#ffecad', px - 2, py - 2, 2, 1)
    }
  },
})

// One of the squares that were swept up does not want to lie in a heap. It hops away, looks, and comes back.
const swept = touch({
  id: 'swept',
  verb: prompts.push,
  sound: 'hop',
  lasts: 1.8,
  w: 40,
  h: 20,
  layer: -1,
  paint(b, x, y, u) {
    if (u === null) return
    const out = u < 0.4 ? u / 0.4 : u < 0.6 ? 1 : (1 - u) / 0.4
    const hop = u < 0.4 || u > 0.6 ? Math.abs(Math.sin(out * Math.PI * 2)) * 7 : 0
    const [px, py] = [x - 18 - Math.round(20 * out), y - 5 - Math.round(hop)]
    b.d(ink, px - 1, py - 1, 7, 6)
    b.d('#e9995c', px, py, 5, 5)
    b.d('#ffecad', px, py, 3, 1)
    if (u >= 0.4 && u <= 0.6) b.d(ink, px + 1, py + 2, 1, 1)
  },
})

// Dust, and somebody who has slept in the sleeve.
const coat = touch({
  id: 'coat',
  verb: prompts.tap,
  sound: 'settle',
  lasts: 1.8,
  w: 20,
  h: 50,
  layer: -1,
  paint(b, x, y, u) {
    if (u === null) return
    for (let n = 0; n < 6; n++) {
      const [px, py] = [x - 6 + n * 3 + Math.round((n - 2) * 5 * u), y - 40 + n * 4 + Math.round(10 * u)]
      if (u < 0.75) b.d('#8f8c94', px, py, u < 0.35 ? 2 : 1, 1)
    }
    const [mx, my] = [
      x - 4 - Math.round(26 * u) + Math.round(3 * Math.sin(u * 22)),
      y - 30 - Math.round(38 * u),
    ]
    const open = Math.floor(u * 12) % 2
    b.d('#e9e4d4', mx - 2 - open, my, 2 + open, 2)
    b.d('#e9e4d4', mx + 1, my, 2 + open, 2)
    b.d('#8a4d4c', mx, my, 1, 3)
  },
})

// Somebody lives in the lunch tin. The bread is long gone.
const tin = touch({
  id: 'lunch-tin',
  verb: prompts.tap,
  sound: 'plate',
  lasts: 2.2,
  layer: -1,
  paint(b, x, y, u) {
    if (u === null) return
    const up = u < 0.15 || u > 0.9 ? 1 : 3
    b.d('#05070f', x - 7, y - 9 - up, 14, up + 1)
    b.d(ink, x - 8, y - 12 - up, 16, 4)
    b.d('#bf7161', x - 7, y - 11 - up, 14, 2)
    // It blinks once, and looks along the planks.
    if (up < 3 || (u > 0.45 && u < 0.52)) return
    const look = u > 0.6 ? 1 : 0
    for (const eye of [-3, 2]) b.d('#fff3bb', x + eye + look, y - 11, 1, 2)
  },
})

// One star of the crate tries how high it can. It does not hold yet.
const crate = touch({
  id: 'crate-star',
  verb: prompts.tap,
  sound: 'glass-note',
  lasts: 2.4,
  w: 40,
  h: 26,
  layer: -1,
  after: (it, w) => w.noise('settle', it.x, it.y - 20, { volume: 0.3 }),
  paint(b, x, y, u) {
    if (u === null) return
    const rise = u < 0.55 ? Math.sin((u / 0.55) * (Math.PI / 2)) : 1 - (u - 0.55) / 0.45
    star(b, x - 5, y - 24 - Math.round(22 * rise), 0.4 + 0.4 * rise)
  },
})

// The tear in the night, one stitch farther each time. When it is closed, the last star in it can be seen, and
// then the old cloth gives way again.
const open = 4
const cloth = touch({
  id: 'stitches',
  verb: prompts.pull,
  sound: 'thread',
  lasts: 0.8,
  w: 40,
  h: 40,
  layer: -1,
  then(it, w) {
    it.sewn = ((it.sewn ?? 0) + 1) % (open + 1)
    if (it.sewn === open) w.noise('gleam-light', it.x, it.y - 24, { volume: 0.5 })
  },
  paint(b, x, y, u, w, it) {
    const { sewn = 0 } = it
    const [left, top] = [x - 31, y - 52]
    // The five first ones are part of the cloth.
    for (let n = 5; n < 5 + sewn; n++) {
      const share = n === 4 + sewn && u !== null ? u : 1
      b.d('#1c2148', left + 25 + n, top + 17 + n * 2, 2, 3)
      b.d('#e9e4d4', left + 23 + n, top + 18 + n * 2, Math.max(1, Math.round(5 * share)), 1)
    }
    if (sewn === open) star(b, left + 38, top + 24, 0.35)
  },
})

// Sand that has kept the big words upright for years.
const sand = touch({
  id: 'sand',
  verb: prompts.push,
  sound: 'settle',
  lasts: 1.3,
  w: 40,
  h: 20,
  layer: -1,
  paint(b, x, y, u) {
    if (u === null) return
    // It runs out of a seam, and then it stops by itself.
    const long = Math.round(Math.min(1, u * 3) * 9)
    const from = u > 0.7 ? Math.round(((u - 0.7) / 0.3) * 9) : 0
    b.d('#c9b59b', x + 14, y - 10 + from, 1, Math.max(0, long - from))
    b.d('#c9b59b', x + 12 - Math.round(3 * u), y - 1, 5 + Math.round(5 * u), 1)
  },
})

// ---- high up, where the sky is let down on threads

/** A star nobody has hung yet, on a thread from the rock above the picture. It has a face when it is near. */
const single = touch({
  id: 'low-star',
  verb: prompts.tap,
  sound: 'glass-note',
  lasts: 2,
  h: 12,
  reach: 18,
  layer: -3,
  paint(b, x, y, u, w, it) {
    const bounce = u === null ? 0 : Math.round(9 * hopOf(u, 5))
    const top = Math.round(it.y) - 16 * it.rows
    b.d('#555073', x, top, 1, y + bounce - 8 - top)
    star(b, x, y + bounce - 6, u === null ? 0.4 : 0.7)
    if (u === null) return
    b.d('#8a4650', x - 1, y + bounce - 6, 1, 1)
    b.d('#8a4650', x + 1, y + bounce - 6, 1, 1)
  },
})

export const leftBehind = [
  at(181, 55, letter),
  at(194, 56, pots),
  at(188, 56, swept),
  at(172, 56, coat),
  at(194, 47, tin),
  at(4, 56, crate),
  at(18, 55, cloth),
  at(23, 52, sand),
  // In the dark by the two highest windows, where only a drawn line leads.
  at(49, 15, { ...single, id: 'low-star-1', rows: 15 }),
  at(37, 13, { ...single, id: 'low-star-2', rows: 13 }),
]
