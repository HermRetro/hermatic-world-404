import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { relic } from '../parts/relic.js'

// Above the hall: the Aerials, the Deck, the store of the moon and the room where nothing arrives.
const R = Math.round
const bow = (u) => Math.sin(Math.min(1, u) * Math.PI)
const porcelain = ['#d9d3e6', '#f7f8fb']

// ---- the Aerials

/** Insulators on a bar, each of a size of its own. Five notes, one after the other. */
const insulators = relic({
  id: 'insulators',
  w: 46,
  h: 30,
  layer: -2,
  word: prompts.tap,
  lasts: 1.2,
  does: (it, w) => void w.play(it, it.times % 5, { name: 'glass-note', up: 24 }),
  paint(b, x, y, u, it) {
    for (const v of [-21, 18]) b.d(ink, x + v, y - 14, 4, 14)
    b.d(ink, x - 23, y - 17, 47, 5)
    b.d('#7d7497', x - 22, y - 16, 45, 2)
    for (let n = 0; n < 5; n++) {
      const v = x - 18 + n * 9
      const tall = 13 - n * 2
      const up = u && it.times % 5 === n ? R(2 * bow(u * 2)) : 0
      b.d(ink, v - 4, y - 18 - tall - up, 9, tall + 1)
      for (let k = 0; k < tall - 1; k += 3) b.d(porcelain[1], v - 3, y - 17 - tall + k - up, 7, 2)
      if (up) b.d('#ffcc87', v - 1, y - 21 - tall - up, 3, 2)
    }
  },
})

const mill = relic({
  id: 'anemometer',
  w: 28,
  h: 50,
  layer: -2,
  word: prompts.turn,
  lasts: 3.2,
  opens: 40,
  does: (it, w) => void w.noise('whoosh', it.x, it.y - 44, { soft: true }),
  // Four spoons that measure the wind. There is none, so they are thankful for a hand.
  paint(b, x, y, u, it, t) {
    b.d(ink, x - 2, y - 42, 5, 42)
    b.d('#a9a2c0', x - 1, y - 42, 2, 41)
    b.d(ink, x - 8, y - 3, 17, 3)
    const a = t * 0.5 + (u ? 14 * (1 - (1 - u) ** 2) : 0)
    for (let n = 0; n < 4; n++) {
      const v = R(13 * Math.cos(a + (n * Math.PI) / 2))
      b.line(ink, x, y - 44, x + v, y - 44, 3)
      b.disk(ink, x + v, y - 44, 4)
      b.disk(n ? '#d9b45c' : '#cf554a', x + v, y - 44, 3)
    }
  },
})

const kite = relic({
  id: 'kite',
  w: 26,
  h: 36,
  layer: 3,
  free: true,
  word: prompts.tug,
  lasts: 2,
  opens: 40,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 24),
  // Somebody's kite has caught on an arm of iron. It would like to stay.
  paint(b, x, y, u, it, t) {
    const sway = R(2 * Math.sin(t * 0.9)) + (u ? R(5 * Math.sin(u * 14) * (1 - u)) : 0)
    for (let n = 0; n < 11; n++) {
      b.d(ink, x + sway - n - 1, y - 36 + n, 2 * n + 3, 1)
      b.d(n % 5 ? '#cf6a5a' : '#fff5d9', x + sway - n, y - 36 + n, 2 * n + 1, 1)
      b.d(ink, x + sway - 11 + n, y - 25 + n, 23 - 2 * n, 1)
      b.d('#5fb3a5', x + sway - 10 + n, y - 25 + n, 21 - 2 * n, 1)
    }
    for (let n = 0; n < 5; n++)
      b.d(n % 2 ? '#ffcc87' : '#a285be', x + R(sway * (1 - n / 5)) + (n % 2), y - 13 + n * 3, 3, 2)
  },
})

// ---- the Deck

const pail = relic({
  id: 'pail',
  w: 14,
  h: 18,
  layer: 0,
  word: prompts.poke,
  lasts: 1.6,
  does: (it, w) => void w.noise('drip', it.x, it.y - 8),
  // Rain has come in, and somebody who swims in it.
  paint(b, x, y, u) {
    const up = R(9 * bow(u))
    if (up) {
      b.d(ink, x - 3, y - 13 - up, 7, 8)
      b.d('#ed965b', x - 2, y - 12 - up, 5, 6)
      b.d(ink, x + 1, y - 11 - up, 1, 1)
    }
    b.d(ink, x - 7, y - 13, 14, 13)
    b.d('#7d7497', x - 6, y - 12, 12, 11)
    b.d('#5fb3a5', x - 5, y - 12, 10, 2)
    b.d('#a9a2c0', x - 6, y - 10, 2, 9)
  },
})

// ---- the store

const folds = [
  [14, -13],
  [6, -5],
  [18, 3],
  [9, 11],
]
/** Something under a sheet. Lifted, it is half a horse, and it is the half that looks. */
const sheeted = relic({
  id: 'sheeted',
  w: 46,
  h: 46,
  layer: -3,
  word: prompts.lift,
  lasts: 2.4,
  opens: 50,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 20),
  paint(b, x, y, u) {
    const up = R(20 * bow(u))
    b.d(ink, x - 16, y - 14, 5, 14)
    b.d(ink, x + 10, y - 14, 5, 14)
    b.d('#c98a5b', x - 15, y - 14, 3, 13)
    b.d('#c98a5b', x + 11, y - 14, 3, 13)
    b.line(ink, x + 8, y - 22, x + 17, y - 38, 10)
    b.line('#c98a5b', x + 8, y - 22, x + 17, y - 38, 8)
    b.d(ink, x + 14, y - 44, 15, 10)
    b.d('#c98a5b', x + 15, y - 43, 13, 8)
    b.d(ink, x + 19, y - 41, 2, 3)
    b.d('#fff3bb', x + 20, y - 41, 1, 1)
    for (let n = 0; n < 40; n++) {
      const left = x - 20 + ((n * 3) >> 4)
      const right = x + 20 + Math.max(0, 9 - Math.abs(n - 6))
      const top = y - 46 + n - up
      if (up && n > 26 - up / 2) break
      b.d(ink, left - 1, top, right - left + 2, 1)
      b.d(n % 9 > 6 ? '#a9a2c0' : porcelain[0], left, top, right - left, 1)
      // Folds, which fall from its back and its brow.
      for (const [from, v] of folds) if (n > from) b.d(ink, x + v + ((n * v) >> 6), top, 1, 1)
    }
  },
})

const thunder = relic({
  id: 'thunder-sheet',
  w: 30,
  h: 60,
  layer: -3,
  word: prompts.shake,
  lasts: 2.6,
  opens: 44,
  does: (it, w) => void w.noise('thunder', it.x, it.y - 30, { soft: true }),
  paint(b, x, y, u) {
    for (const v of [-15, 12]) b.d(ink, x + v, y - 60, 4, 60)
    b.d(ink, x - 15, y - 60, 31, 4)
    for (const v of [-14, 13]) b.d('#a9a2c0', x + v, y - 59, 1, 58)
    b.d('#a9a2c0', x - 14, y - 59, 28, 1)
    for (let n = 0; n < 40; n++) {
      const off = u ? R(4 * Math.sin(n * 0.35 - u * 22) * (1 - u) * (n / 40)) : 0
      b.d(ink, x - 11 + off, y - 54 + n, 23, 1)
      b.d(n % 11 > 7 ? '#d9d3e6' : '#7d7497', x - 10 + off, y - 54 + n, 21, 1)
    }
  },
})

const stars = relic({
  id: 'box-of-stars',
  w: 30,
  h: 18,
  layer: -1,
  word: prompts.open,
  lasts: 2.6,
  opens: 44,
  does: (it, w) => void w.noise('chime', it.x, it.y - 20),
  // The rest of the sky, packed in straw. A few of them are always let out for a moment.
  paint(b, x, y, u) {
    if (u)
      for (let n = 0; n < 5; n++) {
        const up = R(34 * bow(Math.min(1, u * 1.1)) * (0.6 + n * 0.1))
        const [v, r] = [x - 12 + n * 6 + R(3 * Math.sin(u * 5 + n)), n % 2 ? 1 : 2]
        b.d('#fff3bb', v - r, y - 10 - up, 2 * r + 1, 1)
        b.d('#fff3bb', v, y - 10 - r - up, 1, 2 * r + 1)
      }
    b.d(ink, x - 15, y - 14, 30, 14)
    b.d('#8d4a4c', x - 14, y - 13, 28, 12)
    b.d('#c98a5b', x - 14, y - 13, 28, 2)
    b.d('#fff3bb', x - 2, y - 8, 5, 1)
    b.d('#fff3bb', x, y - 10, 1, 5)
    for (const v of [-10, -4, 5, 9]) b.d('#f3bd6b', x + v, y - 15, 3, 2)
  },
})

// ---- the Dead Spot

/** It switches nothing. Somewhere else something small goes on and off. */
const tumbler = relic({
  id: 'dead-switch',
  w: 14,
  h: 36,
  layer: -3,
  word: prompts.press,
  lasts: 0.6,
  does: (it, w) => void w.noise('switch', it.x, it.y - 30),
  paint(b, x, y, u, it) {
    b.d(ink, x - 6, y - 38, 13, 16)
    b.d('#7d6a8e', x - 5, y - 37, 11, 14)
    const on = it.times % 2
    b.d(ink, x - 2, y - 34, 5, 8)
    b.d('#fff5d9', x - 1, y - (on ? 33 : 30), 3, 4)
    b.d('#5a4a63', x, y - 22, 1, 22)
  },
})

const phone = relic({
  id: 'dead-phone',
  w: 24,
  h: 24,
  layer: -2,
  word: prompts.listen,
  lasts: 2.2,
  // Nobody is on it, but whoever that is breathes in.
  does: (it, w) => void w.noise('breath', it.x, it.y - 16, { soft: true }),
  paint(b, x, y, u) {
    for (const v of [-9, 7]) b.d(ink, x + v, y - 9, 3, 9)
    b.d(ink, x - 12, y - 12, 25, 4)
    b.d('#7d6a8e', x - 11, y - 11, 23, 2)
    b.d(ink, x - 8, y - 20, 17, 9)
    b.d('#5a4a63', x - 7, y - 19, 15, 7)
    b.disk('#a9a2c0', x, y - 16, 3)
    const up = R(9 * bow(Math.min(1, u * 1.2)))
    b.d(ink, x - 11, y - 25 - up, 23, 6)
    b.d('#a9a2c0', x - 10, y - 24 - up, 21, 2)
    if (up > 1) b.line('#5a4a63', x - 9, y - 19, x - 9, y - 20 - up, 1)
  },
})

const plugs = relic({
  id: 'plugs',
  w: 28,
  h: 12,
  layer: 0,
  word: prompts.poke,
  lasts: 1.2,
  does: (it, w) => void w.noise('unplug', it.x, it.y - 4),
  // Everything that has ever been pulled out. One of them is still warm.
  paint(b, x, y, u) {
    for (let n = 0; n < 5; n++) {
      const v = x - 11 + n * 5
      const up = R((n === 2 ? 7 : 2) * bow(u))
      b.d(ink, v - 1, y - 7 - (n % 2) * 3 - up, 7, 6)
      b.d(n === 2 && u ? '#ed965b' : '#7d6a8e', v, y - 6 - (n % 2) * 3 - up, 5, 4)
      b.d('#d9d3e6', v + 1, y - 9 - (n % 2) * 3 - up, 1, 2)
      b.d('#d9d3e6', v + 3, y - 9 - (n % 2) * 3 - up, 1, 2)
      b.d('#5a4a63', v + 2, y - 2, 1, 2)
    }
  },
})

// ---- where Dot sleeps

const chewed = relic({
  id: 'chewed-knob',
  w: 12,
  h: 10,
  layer: 0,
  when: 'two',
  word: prompts.turn,
  lasts: 1,
  // It still clicks.
  does: (it, w) => void w.noise('switch', it.x, it.y - 4),
  paint(b, x, y, u) {
    const v = R(3 * Math.sin(u * 2 * Math.PI))
    b.disk(ink, x + v, y - 5, 5)
    b.disk('#c57351', x + v, y - 5, 4)
    b.d(ink, x + v + 2, y - 9, 3, 3)
    b.d(ink, x + v - 4, y - 2, 2, 2)
    b.d('#ffcc87', x + v - 1, y - 8, 1, 4)
  },
})
const rubber = relic({
  id: 'den-ball',
  w: 12,
  h: 12,
  layer: 0,
  when: 'two',
  word: prompts.poke,
  lasts: 1.4,
  does: (it, w) => void w.noise('squeak', it.x, it.y - 6),
  paint(b, x, y, u) {
    const up = R(12 * Math.abs(Math.sin(u * 2 * Math.PI)) * (1 - u))
    b.disk(ink, x, y - 6 - up, 6)
    b.disk('#cf554a', x, y - 6 - up, 5)
    b.d('#fff5d9', x - 5, y - 7 - up, 11, 2)
  },
})
const blankets = relic({
  id: 'den-blankets',
  w: 30,
  h: 12,
  layer: -1,
  when: 'two',
  word: prompts.touch,
  lasts: 1.6,
  does: (it, w) => void w.noise('purr', it.x, it.y - 6, { soft: true }),
  // Still warm, and they breathe out when one pats them. So does a good deal of white hair.
  paint(b, x, y, u) {
    const puff = R(3 * bow(u))
    for (const [n, tone] of ['#a45658', '#5fb3a5', '#d9b45c'].entries()) {
      b.d(ink, x - 15 + n * 2, y - 4 - n * 4 - (n === 2 ? puff : 0), 30 - n * 4, 5)
      b.d(tone, x - 14 + n * 2, y - 3 - n * 4 - (n === 2 ? puff : 0), 28 - n * 4, 3)
      b.d('#fff5d9', x - 9 + n * 7, y - 3 - n * 4, 4, 1)
    }
    if (u) for (let n = 0; n < 4; n++) b.d('#fbf6e8', x - 9 + n * 6, y - 14 - R(12 * u) - n, 2, 1)
  },
})

export const upstairs = [
  at(125, 35, insulators),
  at(156, 35, mill),
  at(149, 33, kite),
  at(122, 15, pail),
  at(107, 15, sheeted),
  at(117, 15, thunder),
  at(99, 15, stars),
  at(97, 35, phone),
  at(92, 35, tumbler),
  at(115, 35, plugs),
  at(105, 97, chewed),
  at(103, 97, rubber),
  at(98, 97, blankets),
]
