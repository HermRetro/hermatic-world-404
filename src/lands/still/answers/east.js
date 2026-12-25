import { at } from '../../kit/place.js'
import { answer } from '../parts/answer.js'
import { dark, gold, ink, light, linen, R, rim, wood, worn } from '../look/tones.js'
import { ball, burst, drifts } from './draw.js'

// The solid side: the Lip, the Stop and the Glass.

// ---- the Lip

const spots = ['#a45658', '#7fa6b4', gold, rim]
// Every dab she puts on the picture stays there, until she sits long enough.
const easel = answer({
  w: 40,
  h: 54,
  says: 'Dab',
  voice: ['chalk', 'pencil'],
  does(it) {
    const { t } = it.land.kept
    it.dabs = [...(it.dabs ?? []).filter((one) => one <= t), t].slice(-9)
  },
  draw({ d }, x, y, age, it) {
    const { t } = it.land.kept
    for (const [n, at] of (it.dabs ?? []).entries()) {
      if (at > t) continue
      const [u, v] = [((n * 17) % 40) - 20, ((n * 11) % 24) - 48]
      d(spots[n % 4], x + u, y + v, 4, 3)
      d(spots[n % 4], x + u + 1, y + v - 1, 2, 5)
    }
  },
})

const canvases = answer({
  w: 50,
  h: 34,
  says: 'Tilt',
  voice: ['wood', 'paper'],
  // Behind the last of them stands one that is not for sale.
  draw(b, x, y, age, it, w) {
    if (age < 0 || age > 3) return
    const up = R(Math.min(1, age * 4) * (age > 2.6 ? (3 - age) * 2.5 : 1) * 20)
    const [u, v] = [x - 14, y - 32 - up]
    b.d(ink, u - 1, v - 1, 26, up + 4)
    if (up < 6) return
    b.d(light, u, v, 24, up + 2)
    b.d('#4b2a3e', u + 2, v + 2, 20, up)
    if (up < 14) return
    // Hair, headphones, and two eyes that look at whoever holds it.
    b.disk(ink, u + 12, v + 12, 6)
    b.disk('#d9a07c', u + 12, v + 13, 5)
    b.d(ink, u + 6, v + 6, 13, 4)
    for (const s of [5, 17]) b.d(gold, u + s, v + 10, 3, 5)
    const eye = Math.sign(w.hero.x - x)
    for (const s of [9, 14]) b.d(ink, u + s + eye, v + 13, 1, 2)
  },
})

const wheel = answer({
  w: 34,
  h: 24,
  says: 'Push',
  voice: ['gears', 'creak'],
  draw(b, x, y, age) {
    burst(b, x, y - 14, age, { n: 12, up: 14, wide: 60, floor: 13, tones: ['#c9b698', '#8b7873'] })
    if (age >= 0 && age < 2)
      for (const u of [-16, -6, 8]) b.d('#c9b698', x + u, y - 2 + R(age * 3), 1, 2)
  },
})

// Moths round the fire, whose wings go by the clock of the tower. While she stands they are a pattern.
const moths = answer({
  w: 60,
  h: 40,
  layer: 2,
  draw({ d }, x, y, age, it) {
    const { t } = it.land.kept
    for (let n = 0; n < 7; n++) {
      const a = t * (0.9 + n * 0.13) + n * 2.1
      const r = 13 + n * 3.4
      const [u, v] = [x + R(r * Math.cos(a)), y - 34 + R(r * 0.55 * Math.sin(a * 1.3))]
      const wing = ((Math.floor(t * 10 + n) % 2) + 2) % 2
      d(ink, u, v, 1, 2)
      for (const s of [-1, 1]) d(n % 2 ? linen : worn, u + s * (1 + wing), v - wing, 1, 2 - wing + 1)
    }
  },
})

// It lets itself down as time goes by, and climbs up again while she sits.
const spider = answer({
  w: 12,
  h: 60,
  reach: 12,
  says: 'Tap',
  voice: 'thread',
  draw({ d }, x, y, age, it) {
    const { t } = it.land.kept
    const deep =
      52 +
      R(22 + 22 * Math.sin(t * 0.7)) -
      (age >= 0 && age < 2 ? R(9 * Math.sin((age / 2) * Math.PI)) : 0)
    const top = y - 128
    d(worn, x, top, 1, deep)
    d(ink, x - 3, top + deep, 7, 6)
    d('#5e5470', x - 2, top + deep + 1, 5, 4)
    for (const s of [-1, 1])
      for (const v of [0, 2, 4]) d(ink, x + s * 4 - 1, top + deep + v + (s > 0 ? 0 : 1), 3, 1)
    d(rim, x - 1, top + deep + 4, 1, 1)
    d(rim, x + 1, top + deep + 4, 1, 1)
  },
})

const bellows = answer({
  w: 16,
  h: 10,
  says: 'Blow',
  voice: 'puff',
  draw(b, x, y, age) {
    const pressed = age >= 0 && age < 0.7 ? 3 : 0
    b.d(ink, x - 8, y - 9 + pressed, 14, 9 - pressed)
    b.d(wood, x - 7, y - 8 + pressed, 12, 2)
    b.d(dark, x - 7, y - 5 + (pressed >> 1), 12, 3)
    b.d(ink, x - 13, y - 5, 6, 3)
    b.d(gold, x - 12, y - 4, 4, 1)
    // Sparks out of the fire beside it.
    drifts(b, x - 26, y - 12, age, {
      n: 10,
      up: 40,
      wide: 30,
      falls: 3,
      tones: [light, gold, rim],
      long: 1,
    })
  },
})

// ---- the Stop

const sandwich = answer({
  w: 24,
  h: 24,
  says: 'Crumble',
  voice: ['rustle', 'bird'],
  // Half of it was for the sparrow on the arm of the bench anyway.
  draw(b, x, y, age, it) {
    const { d } = b
    const { t } = it.land.kept
    burst(b, x + 4, y - 15, age, { n: 7, up: 6, wide: 24, floor: 14, tones: [light, rim], large: 1 })
    const down = age < 0 ? 0 : Math.min(1, age * 1.4)
    const [u, v] = [x - 16 + R(14 * down), y - 27 + R(26 * down - 30 * down * (1 - down))]
    const pecks = down === 1 && Math.floor(t * 5) % 2
    d(ink, u - 4, v - 6, 9, 6)
    d(wood, u - 3, v - 5, 7, 2)
    d(worn, u - 3, v - 3, 7, 2)
    d(ink, u + 3, v - 9 + (pecks ? 4 : 0), 5, 5)
    d('#c99e78', u + 4, v - 8 + (pecks ? 4 : 0), 3, 3)
    d(light, u + 8, v - 7 + (pecks ? 4 : 0), 1, 1)
  },
})

const suitcase = answer({
  w: 40,
  h: 30,
  says: 'Open',
  voice: ['latch', 'spring'],
  // Packed by somebody who had very little time and a great many socks.
  draw(b, x, y, age, it, w) {
    if (age < 0 || age > 5) return
    const { d } = b
    d(ink, x - 15, y - 36, 32, 16)
    d(wood, x - 14, y - 35, 30, 14)
    d('#e6c28a', x - 12, y - 33, 26, 12)
    const up = Math.min(1, age * 2.4)
    for (const [n, tone] of ['#a45658', '#7fa6b4', gold].entries()) {
      const high = R((22 + n * 7) * up + (w.reduced ? 0 : 3 * Math.exp(-age) * Math.sin(age * 9 + n)))
      const u = x - 8 + n * 8
      for (let v = 0; v < high; v += 3) {
        d(ink, u - 3 + ((v / 3) % 2) * 2, y - 22 - v, 6, 3)
        d(v % 6 ? rim : tone, u - 2 + ((v / 3) % 2) * 2, y - 22 - v, 4, 2)
      }
    }
  },
})

const tile = answer({
  w: 16,
  h: 34,
  says: 'Press',
  voice: ['stone-tap', 'click', 'knock-back'],
  // One of them is loose, and has something to hide: a second one.
  draw({ d }, x, y, age) {
    const out = age >= 0 && age < 2 ? 3 : 0
    d(ink, x - 6, y - 36, 12, 12)
    d(out ? '#2f1f36' : '#e6cf9f', x - 5, y - 35, 10, 10)
    d(ink, x - 6 + out, y - 36 + out, 12, 12)
    d('#d5c3a4', x - 5 + out, y - 35 + out, 10, 10)
    d(rim, x - 5 + out, y - 35 + out, 10, 1)
  },
})

// ---- the Glass

// A tower of sand on a table of sand, that leans as the great one falls. She may put it right.
const castle = answer({
  w: 34,
  h: 30,
  says: 'Pat',
  voice: 'sand',
  draw({ d }, x, y, age, it) {
    const { t } = it.land.kept
    const straight = age >= 0 && age < 6
    const lean = straight ? 0 : Math.max(0, Math.min(40, t)) / 40
    for (let v = 0; v < 10; v++)
      d(v ? '#c9b698' : '#f6e7bd', x - 15 + v - (v >> 1), y - 1 - v, 30 - v, 1)
    for (let v = 0; v < 24; v++) {
      const u = x + R(lean * v * 0.7)
      const half = v > 18 ? 6 : 5
      if (v > 20 && (v + 1) % 2 && lean > 0.8) continue
      d('#a8937f', u - half - 1, y - 10 - v, 2 * half + 2, 1)
      d(v === 23 ? '#f6e7bd' : '#d5c3a4', u - half, y - 10 - v, 2 * half, 1)
      if (v === 12 || v === 13) d(dark, u - 1, y - 10 - v, 3, 1)
    }
    const top = [x + R(lean * 17), y - 34]
    d(ink, top[0], top[1] - 9, 1, 9)
    d('#a45658', top[0] + 1, top[1] - 9, age >= 0 && age < 1 ? 7 : 5, 4)
  },
})

const shell = answer({
  w: 14,
  h: 10,
  says: 'Listen',
  voice: 'water',
  draw(b, x, y, age) {
    const { d } = b
    for (let v = 0; v < 7; v++) {
      const half = 6 - R(v * v * 0.13)
      d(ink, x - half - 1, y - 1 - v, 2 * half + 3, 1)
      d(v % 2 ? '#e69468' : linen, x - half, y - 1 - v, 2 * half + 1, 1)
    }
    if (age < 0 || age > 3) return
    // A very small sea.
    for (let u = -14; u < 15; u++) d('#7fa6b4', x + u, y - 16 - R(3 * Math.sin(u * 0.5 + age * 4)), 1, 2)
    d(ink, x + 4, y - 22, 5, 2)
    d(linen, x + 6, y - 27, 1, 5)
    d(rim, x + 7, y - 26, 3, 3)
  },
})

// It has a ball of sand to bring somewhere. When time goes back it has to bring it back.
const beetle = answer({
  w: 16,
  h: 10,
  says: 'Tickle',
  voice: 'scuttle',
  lives(it) {
    const u = (((it.land.kept.t / 11) % 2) + 2) % 2
    it.x = it.homeX + 74 * (u < 1 ? u : 2 - u)
    it.dir = u < 1 ? 1 : -1
  },
  draw(b, x, y, age, it) {
    const { d } = b
    const kicks = age >= 0 && age < 1.5
    const leg = Math.floor(it.land.kept.t * 9) % 2
    ball(b, x + it.dir * 9, y - 6, 5, '#d5c3a4')
    const a = it.x * 0.2
    d('#8b7873', x + it.dir * 9 + R(3 * Math.cos(a)), y - 6 + R(3 * Math.sin(a)), 2, 1)
    d(ink, x - 4, y - 7 - (kicks ? 2 : 0), 9, 6)
    d('#5e5470', x - 3, y - 6 - (kicks ? 2 : 0), 7, 3)
    d(rim, x - 2, y - 6 - (kicks ? 2 : 0), 2, 1)
    for (const u of [-3, 0, 3]) d(ink, x + u + (leg ? 1 : 0), y - 2 - (kicks ? 1 : 0), 1, 2)
  },
})

export const outside = [
  at(145, 33, easel),
  at(149, 32, canvases),
  at(133, 32, { ...wheel, dx: 8 }),
  at(130, 33, moths),
  at(127, 33, spider),
  at(132, 33, { ...bellows, dx: 4 }),
  at(126, 10, sandwich),
  at(134, 10, suitcase),
  at(128, 10, tile),
  at(124, 48, castle),
  at(130, 49, { ...shell, dx: -18 }),
  at(137, 49, beetle),
]
