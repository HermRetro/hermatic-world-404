import { at } from '../../kit/place.js'
import { answer } from '../parts/answer.js'
import { dark, gold, ink, light, linen, R, rim, worn } from '../look/tones.js'
import { ball, burst } from './draw.js'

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
  w: 36,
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

// The exposed tooth is a demonstration on safe ground. She can let it
// run on by itself, or catch the tooth with her thread and pull it back.
function windWheel(it, w, way) {
  it.land.state.wheel = { until: w.time + 2, way }
  w.noise('ratchet', it.x, it.y - 12)
}

const wheel = answer({
  id: 'lip-wheel',
  touchedBy: { key: true, bobbin: (it, w) => windWheel(it, w, -1) },
  does: (it, w) => windWheel(it, w, 1),
  w: 34,
  h: 24,
  says: 'Push',
  voice: ['gears', 'creak'],
  draw(b, x, y, age, it) {
    const a = it.land.kept.t * 1.8
    const u = x + R(14 * Math.cos(a))
    const v = y - 5 - R(12 * Math.abs(Math.sin(a)))
    b.disk(ink, u, v, 4)
    b.disk(gold, u, v, 3)
    b.disk(ink, u, v, 1)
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
    for (let n = 0; n < 4; n++) {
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
  at(133, 32, { ...wheel, dx: 8, reach: 6 }),
  at(130, 33, moths),
  at(127, 33, spider),
  at(124, 48, castle),
  at(130, 49, { ...shell, dx: -18 }),
  at(137, 49, beetle),
]
