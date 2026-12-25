import { at } from '../../kit/place.js'
import { answer } from '../parts/answer.js'
import { spotAt } from '../parts/hers.js'
import { block, face, gold, ink, light, linen, R, rim, wood, worn } from '../look/tones.js'
import { ball, burst, drifts, rings } from './draw.js'

// The road with its dents, the Needle and the market. What lies on the market is there until the belfry comes.

const thistle = (salt) =>
  answer({
    w: 14,
    h: 26,
    says: 'Blow',
    voice: 'puff',
    draw(b, x, y, age, it, w) {
      const { d } = b
      const lean = it.land.state.goes && !w.reduced ? 1 : 0
      d(ink, x - 1, y - 16, 3, 16)
      d('#96747a', x, y - 16, 1, 16)
      d('#96747a', x - 4, y - 7, 4, 1)
      d('#96747a', x + 1, y - 10, 4, 1)
      // Bald for as long as its seeds are under way.
      if (age < 0) {
        ball(b, x + lean, y - 20, 5, worn)
        for (const [u, v] of [
          [-3, -2],
          [0, -4],
          [3, -1],
          [1, 2],
          [-2, 2],
        ])
          d(rim, x + lean + u, y - 20 + v, 1, 1)
      } else ball(b, x, y - 18, 2, '#a8664f')
      drifts(b, x, y - 20, age, {
        n: 12,
        up: 40,
        wide: 110,
        falls: 5,
        tones: [rim, linen],
        long: 2,
        salt,
      })
    },
  })

// A lark. It goes up as time goes, and what it sings hangs in the air with it.
const lark = answer({
  w: 12,
  h: 10,
  layer: 1,
  lives(it, w) {
    const { t } = it.land.kept
    const u = (((t + 3) % 14) + 14) % 14
    const high = u < 7 ? u / 7 : 2 - u / 7
    it.up = R(120 * high * high)
    const note = Math.floor(t * 0.8)
    if (note !== it.note && it.land.state.goes > 0 && it.up > 30) w.noise('lark', it.x, it.y - it.up)
    it.note = note
  },
  draw({ d }, x, y, age, it) {
    const { up = 0 } = it
    const wing = up ? [-4, -1, 2, -1][((Math.floor(it.land.kept.t * 14) % 4) + 4) % 4] : 0
    d(ink, x - 5, y - up - 7, 10, 6)
    d('#c99e78', x - 4, y - up - 6, 8, 4)
    d(rim, x - 2, y - up - 3, 5, 1)
    d(ink, x + 4, y - up - 9, 5, 5)
    d('#c99e78', x + 5, y - up - 8, 3, 3)
    d(light, x + 9, y - up - 7, 2, 1)
    if (up)
      for (const s of [-1, 1]) {
        d(ink, x + s * 4 - 2, y - up - 6 + wing, 5, 3)
        d(worn, x + s * 4 - 1, y - up - 5 + wing, 3, 1)
      }
  },
})

// The clock of a tower that fell so long ago that the road was laid over it.
const buried = answer({
  w: 26,
  h: 14,
  says: 'Listen',
  voice: 'tock',
  draw: (b, x, y, age) => {
    for (let v = 0; v < 9; v++) {
      const half = R(13 * Math.sqrt(1 - ((9 - v) / 10) ** 2))
      b.d(ink, x - half - 1, y - 9 + v, 2 * half + 3, 1)
      b.d(v < 2 ? gold : linen, x - half, y - 9 + v, 2 * half + 1, 1)
    }
    b.d(ink, x, y - 7, 1, 7)
    b.d(ink, x - 7, y - 3, 2, 1)
    b.d(ink, x + 6, y - 3, 2, 1)
    rings(b, x, y - 8, age, { r: 17 })
  },
})

// ---- the Needle

const lemonade = answer({
  w: 10,
  h: 12,
  says: 'Sip',
  voice: ['bubble', 'glass'],
  draw(b, x, y, age, it) {
    const { d } = b
    const drunk = age < 0 ? 0 : Math.min(8, ((it.times - 1) % 3) * 3 + R(Math.min(1, age) * 3))
    b.line(ink, x + 1, y - 4, x + 5, y - 19, 2)
    d(rim, x + 4, y - 18, 1, 5)
    d(ink, x - 5, y - 13, 10, 13)
    d('#7f8ba8', x - 4, y - 13, 8, 12)
    d(light, x - 4, y - 11 + drunk, 8, 10 - drunk)
    d(rim, x - 3, y - 12, 1, 9)
    if (age >= 0 && age < 2)
      for (let n = 0; n < 3; n++) d(rim, x - 2 + n * 2, y - 4 - R(((age * 9 + n * 3) % 9) * 1), 1, 1)
  },
})

// Two halves of opera glasses. They look at the hole in the roof, as somebody has before her.
const glasses = answer({
  w: 14,
  h: 10,
  says: 'Look',
  voice: 'lens-ratchet',
  does: (it, w) => w.glance(...spotAt(it.land, 107, 4), 2.6),
  draw({ d }, x, y) {
    for (const u of [-6, 1]) {
      d(ink, x + u, y - 8, 6, 8)
      d(wood, x + u + 1, y - 7, 4, 6)
      d(light, x + u + 1, y - 8, 4, 2)
    }
    d(gold, x - 1, y - 5, 2, 2)
  },
})

// A butterfly for whoever sits still. It lands on her while time goes back.
const butterfly = answer({
  w: 8,
  h: 8,
  layer: 3,
  lives(it, w) {
    const h = w.hero
    const sits = h.sit > 0.8 && Math.abs(h.x - it.homeX) < 60 && Math.abs(h.y - it.homeY) < 40
    const { t } = it.land.kept
    const [x, y] = sits
      ? [h.x + 3, h.y - 25]
      : [it.homeX + 34 * Math.sin(t * 0.9), it.homeY - 26 - 14 * Math.sin(t * 1.7)]
    it.x += Math.max(-1.5, Math.min(1.5, x - it.x))
    it.y += Math.max(-1.2, Math.min(1.2, y - it.y))
    it.sits = sits && Math.abs(x - it.x) < 1
  },
  draw({ d }, x, y, age, it, w) {
    const open = it.sits
      ? w.reduced
        ? 2
        : 1 + (Math.floor(w.time * 0.8) % 2) * 2
      : 1 + (Math.abs(Math.floor(it.land.kept.t * 9)) % 3)
    d(ink, x, y - 3, 1, 5)
    for (const s of [-1, 1]) {
      const u = s < 0 ? x - open : x + 1
      d(ink, u - (s < 0 ? 1 : 0), y - 5, open + 1, 6)
      d(gold, u, y - 4, open, 2)
      d(face, u, y - 2, open, 2)
    }
  },
})

// ---- the market, until the belfry comes

const free = (t) => t < 32

const orange = answer({
  w: 12,
  h: 10,
  there: free,
  says: 'Nudge',
  voice: 'thud',
  draw(b, x, y, age, it) {
    // It rolls with the time, one way today and the other way next time.
    const way = it.times % 2 ? 1 : -1
    const u = age < 0 ? 0 : R(way * 60 * (1 - Math.exp(-age * 0.7)))
    ball(b, x + u, y - 5, 4, gold)
    b.d(light, x + u - 2, y - 8, 3, 2)
    const a = u * 0.22
    b.d(ink, x + u + R(3 * Math.cos(a)), y - 5 + R(3 * Math.sin(a)), 1, 1)
  },
})

const cloth = answer({
  w: 40,
  h: 20,
  there: free,
  says: 'Lift',
  voice: ['flap', 'scuttle'],
  draw(b, x, y, age, it) {
    if (age < 0 || age > 3) return
    const up = R(9 * Math.sin((age / 3) * Math.PI))
    b.d(ink, x - 14, y - 6 - up, 27, 6 + up)
    b.d('#2f1f36', x - 13, y - 5 - up, 25, 5 + up)
    b.d('#d99a5f', x - 15, y - 8 - up, 29, 2)
    if (up < 5) return
    // Who had the stall next door has moved in.
    const u = x - 5 + ((it.times * 5) % 9)
    b.d(rim, u, y - 6, 2, 2)
    b.d(rim, u + 5, y - 6, 2, 2)
    b.d(face, u + 2, y - 3, 3, 1)
  },
})

// Three sparrows that hop as time goes. With crumbs they hop to her.
const sparrows = answer({
  w: 40,
  h: 10,
  there: free,
  says: 'Crumble',
  voice: ['rustle', 'bird'],
  draw(b, x, y, age, it) {
    const { t } = it.land.kept
    burst(b, x, y - 14, age, { n: 9, up: 4, wide: 34, floor: 13, tones: [light, rim], large: 1 })
    for (let n = 0; n < 3; n++) {
      const beat = t * 2.2 + n * 0.37
      const hop = R(4 * Math.abs(Math.sin(beat * Math.PI)))
      const near = age < 0 ? 1 : Math.max(0.35, 1 - age * 0.5)
      const u = x + R((n - 1) * 24 * near + 5 * Math.sin(Math.floor(beat) * 1.7 + n))
      const pecks = age > 1 && Math.floor(beat * 2) % 2 === 0
      b.d(ink, u - 4, y - 8 - hop, 9, 7)
      b.d(wood, u - 3, y - 7 - hop, 7, 3)
      b.d(worn, u - 3, y - 4 - hop, 7, 2)
      b.d(ink, u - 7, y - (pecks ? 6 : 10) - hop, 5, 5)
      b.d('#c99e78', u - 6, y - (pecks ? 5 : 9) - hop, 3, 3)
      b.d(ink, u - 1, y - 1 - hop, 1, 1 + hop)
    }
  },
})

// Six squares in chalk on the flags. Whoever hops through them in order hears what they are for.
const tuneOf = [0, 2, 4, 5, 7, 9]
const wide = 14
const hopscotch = {
  layer: 2,
  start(it) {
    it.at = -1
    it.real = it.land.kept.t
  },
  step(it, w) {
    const h = w.hero
    if (!free(it.land.kept.t) || h.ground === null || Math.abs(h.y - it.y) > 2) return
    const n = Math.floor((h.x - it.x) / wide + 3)
    if (n === it.at) return
    it.at = n >= 0 && n < 6 ? n : -1
    if (it.at >= 0) w.play(it, tuneOf[n], { name: 'music-box', up: 20, range: 60 })
  },
  paint(it, { d }) {
    if (!free(it.land.kept.t)) return
    const [x, y] = [R(it.x), R(it.y)]
    for (let n = 0; n < 6; n++) {
      const u = x + (n - 3) * wide
      const on = it.at === n
      d(on ? rim : worn, u, y + 1, wide - 2, 1)
      d(on ? rim : '#a98d78', u, y + 1, 1, 4)
      if (on) d(rim, u + 2, y, wide - 6, 1)
    }
  },
}
const chalk = { kind: hopscotch, id: 'hopscotch', w: 6 * wide, h: 4 }

const box = answer({
  w: 18,
  h: 14,
  there: free,
  says: 'Shake',
  voice: ['coin', 'chain'],
  // The market's cash box. It is a very small market.
  draw(b, x, y, age, it, w) {
    const jumps = age >= 0 && age < 0.8 && !w.reduced ? R(3 * Math.abs(Math.sin(age * 12))) : 0
    block(b, x - 8, y - 11 - jumps, 16, 10, '#5e5470', '#7f6474', worn)
    b.d(ink, x - 2, y - 13 - jumps, 5, 2)
    b.d(gold, x - 1, y - 7 - jumps, 3, 2)
    if (age >= 0)
      burst(b, x, y - 12, age, { n: 1, up: 20, wide: 40, floor: 11, tones: [light], large: 2, salt: 9 })
  },
})

export const onTheRoad = [
  at(56, 65, thistle(3)),
  at(84, 65, thistle(8)),
  at(60, 65, buried),
  at(68, 65, lark),
  at(91, 52, { ...lemonade, dx: 6, sign: { x: 16, y: -8 } }),
  at(88, 52, glasses),
  at(90, 52, butterfly),
  at(94, 65, box),
  at(104, 65, orange),
  at(100, 65, cloth),
  at(107, 65, sparrows),
  at(113, 65, chalk),
]
