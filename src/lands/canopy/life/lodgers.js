import { cream, ink } from '../../../art/brush.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { inTurn } from '../parts/inturn.js'

// Small things with somebody in them: a bed, a weather house, a finch of tin, a glass and a trunk.
const R = Math.round
const S = Math.sin

// Somebody of the size of a match lives here and works at night.
export const matchbox = toy({
  id: 'matchbox',
  w: 26,
  h: 16,
  word: prompts.touch,
  lasts: 2.6,
  does: (it, w) => void w.noise('mouse', it.x, it.y - 6, { volume: 0.6 }),
  paint(b, x, y, u, it, t) {
    b.d(ink, x - 13, y - 9, 27, 9)
    b.d('#c2453f', x - 12, y - 8, 25, 7)
    b.d('#ffcc87', x - 12, y - 4, 25, 3)
    b.d('#8d6f78', x - 8, y - 3, 17, 1)
    const breath = u ? 0 : R(0.5 + 0.5 * S(t * 1.6))
    const up = u > 0.12 && u < 0.85
    b.d(ink, x - 8, y - 13 - breath, 18, 5 + breath)
    for (let n = 0; n < 4; n++) b.d(['#4a9392', '#a5d8d8'][n % 2], x - 7 + n * 4, y - 12 - breath, 4, 4 + breath)
    // The cap, and under it one eye.
    const lift = up ? 4 : 0
    b.d(ink, x - 13, y - 14 - lift, 7, 6 + lift)
    b.d('#d8a386', x - 12, y - 12 - lift, 5, 4)
    b.d('#8e79b8', x - 12, y - 14 - lift, 5, 2)
    b.d(cream, x - 14, y - 13 - lift, 2, 2)
    b.d(ink, x - 9, y - 11 - lift, 1, up && (t * 0.9) % 1 > 0.15 ? 2 : 1)
    // Two feet that have been put out for the air.
    const toes = u && !up ? 0 : 2
    for (const v of [0, 3]) b.d('#d8a386', x + 10 + v, y - 10 - toes, 2, 2 + toes)
  },
}) // prettier-ignore

// It says what the weather is, to whoever stands outside in it.
const wet = new Set(['rain', 'storm', 'snow'])
export const weatherHouse = toy({
  id: 'weather-house',
  w: 34,
  h: 40,
  word: prompts.press,
  lasts: 2.2,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 18, { volume: 0.5 }),
  lives: (it, w) => void (it.wet = wet.has(w.weather())),
  paint(b, x, y, u, it) {
    b.d(ink, x - 2, y - 12, 5, 12)
    b.d('#9f514b', x - 1, y - 12, 3, 12)
    b.d(ink, x - 15, y - 28, 30, 18)
    b.d('#d48a59', x - 14, y - 27, 28, 16)
    for (let v = 0; v < 9; v++) b.d(v === 0 || v === 8 ? ink : '#4d7a56', x - 3 - v * 2, y - 36 + v, 6 + v * 4)
    b.d('#c2453f', x + 5, y - 38, 4, 7)
    const turn = u ? Math.cos(u * Math.PI * 4) : 1
    // One comes out as the other goes in: a boot with an umbrella, a sun hat with somebody under it.
    for (const [side, rains] of /** @type {[number, boolean][]} */ ([[-7, true], [7, false]])) {
      b.d(ink, x + side - 5, y - 24, 10, 13)
      b.d('#41234b', x + side - 4, y - 23, 8, 12)
      const out = (rains === !!it.wet ? 1 : -1) * turn > 0
      const v = y - 11 + (out ? 3 : 0)
      if (out) (b.d(ink, x + side - 5, y - 11, 10, 4), b.d('#ffcc87', x + side - 4, y - 10, 8, 1))
      b.d(rains ? '#c2453f' : '#4a9392', x + side - 1, v - 7, 3, 6)
      b.d(rains ? '#8e79b8' : '#ffe59a', x + side - 4, v - 10, 9, 2)
      b.d(rains ? '#b7a5d6' : '#ffe59a', x + side - 2, v - 12, 5, 2)
    }
  },
}) // prettier-ignore

// A tin finch with a key in its back. It does what finches do, only that one can hear why.
export const tin = toy({
  id: 'tin-finch',
  touchedBy:{ key: true },
  w: 24,
  h: 20,
  word: prompts.wind,
  lasts: 3,
  ...inTurn(8, (n) => 0.5 + n * 0.28, (it, w, n) =>
    w.noise(n > 6 ? 'bird' : 'tick', it.x, it.y - 8, { pitch: 1.3, volume: 0.5 })),
  paint(b, x, y, u, it, t) {
    const age = u * 3 - 0.5
    const goes = age > 0 && age < 2.24
    const n = Math.floor(age / 0.28)
    const hop = goes ? Math.abs(S((age / 0.28) * Math.PI)) : 0
    const along = goes ? [0, 5, 10, 14, 10, 5, 0, 0, 0][n] : 0
    const [p, q] = [x - 6 + along, y - R(hop * 5)]
    const dir = goes && n > 2 ? -1 : 1
    b.d(ink, p - 6, q - 12, 12, 10)
    b.d('#4a9392', p - 5, q - 11, 10, 8)
    b.d('#efa855', p - 4, q - 6, 8, 3)
    b.d('#a5d8d8', p - 4, q - 11, 6, 1)
    b.d(ink, p + dir * 5 - 1, q - 16, 4, 6)
    b.d('#4a9392', p + dir * 4 - 2, q - 15, 5, 5)
    b.d(ink, p + dir * 5, q - 14, 1, 2)
    b.d('#ffcc87', p + dir * 8 - 1, q - 13, 3, 2)
    for (const s of [-2, 2]) b.d(ink, p + s, q - 2, 1, 2)
    // The key goes round while there is anything in the spring.
    const flat = u ? Math.abs(S(t * 8)) : 1
    b.d(ink, p - dir * 7 - 1, q - 9, 3, 2)
    b.d('#ffe08a', p - dir * 9 - R(flat * 2), q - 11, 2 + R(flat * 3), 6)
  },
}) // prettier-ignore

// A glass with a hill in it. Shaken, it does what the hill never does outside.
export const globe = toy({
  id: 'globe',
  w: 20,
  h: 22,
  word: prompts.shake,
  lasts: 3.4,
  does: (it, w) => void w.noise('glass', it.x, it.y - 12, { volume: 0.35 }),
  paint(b, x, y, u, it, t) {
    const jolts = u && u < 0.15 ? R(2 * S(u * 90)) : 0
    const m = x + jolts
    b.d(ink, m - 7, y - 5, 14, 5)
    b.d('#8d4c47', m - 6, y - 4, 12, 3)
    b.disk(ink, m, y - 12, 9)
    b.disk('#41628a', m, y - 12, 8)
    // The hill, and under its edge something that looks out while the leaves fall.
    b.d('#4d7a56', m - 6, y - 9, 12, 3)
    b.d('#8fae62', m - 4, y - 11, 8, 2)
    b.d('#c2453f', m - 1, y - 14, 2, 3)
    if (u > 0.3 && u < 0.8) (b.d(cream, m - 5, y - 8, 2, 2), b.d(ink, m - 4, y - 7))
    for (let n = 0; n < (u ? 9 : 0); n++) {
      const v = (n * 0.37 + u * 1.4) % 1
      const wide = Math.sqrt(Math.max(0, 1 - (v * 2 - 1) ** 2)) * 6
      b.d(n % 2 ? '#ffcc87' : '#e17c50', m + R(wide * S(n * 2.4 + t * 1.5)), y - 19 + R(v * 13))
    }
    b.d('#a5d8d8', m - 5, y - 18, 2, 3)
  },
})

// A trunk nobody has asked for. Whoever knocks is looked at.
export const lodger = toy({
  id: 'lodger',
  w: 28,
  h: 20,
  word: prompts.knock,
  lasts: 2.2,
  does: (it, w) => void (w.noise('knock', it.x, it.y - 10), (it.sees = Math.sign(w.hero.x - it.x) || 1)),
  paint(b, x, y, u, it) {
    const up = u > 0.2 && u < 0.88 ? 5 : 0
    b.d(ink, x - 14, y - 13, 28, 13)
    b.d('#8d4c47', x - 13, y - 12, 26, 11)
    b.d('#d48a59', x - 13, y - 9, 26, 1)
    for (const v of [-9, 7]) b.d('#ffcc87', x + v, y - 12, 2, 11)
    if (up) {
      b.d('#241734', x - 13, y - 13 - up, 26, up + 1)
      for (const v of [-4, 2]) (b.d(cream, x + v + it.sees * 2, y - 16, 3, 3), b.d(ink, x + v + it.sees * 3 + 1, y - 15))
    }
    b.d(ink, x - 14, y - 18 - up, 28, 6)
    b.d('#a45658', x - 13, y - 17 - up, 26, 4)
    b.d('#d9655a', x - 13, y - 17 - up, 26, 1)
    for (const v of [-9, 7]) b.d('#ffcc87', x + v, y - 17 - up, 2, 4)
    b.d('#4a9392', x - 4, y - 7, 8, 4)
  },
}) // prettier-ignore
