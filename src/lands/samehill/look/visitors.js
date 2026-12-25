import { halo, once, smooth } from '../../kit/behind/marks.js'
import { toward } from '../../kit/numbers.js'
import { passing } from '../../kit/behind/actors/passing.js'
import { alongOf, groundAt, seen, sound } from '../../kit/behind/stage.js'

// Who else is about. All of them pass, and none of them stays to be asked.
const R = Math.round
const S = Math.sin
/** Just outside the picture, counted from its middle. */
const edge = 400

// ---- the party of nine

/**
 * Of each: how tall, what is on the head, what is in the hand.
 * @type {[number, string, string | null][]}
 */
const wards = [
  [14, 'hat', 'lantern'],
  [13, 'bun', 'hamper'],
  [12, 'cap', 'hamper'],
  [8, 'bare', null],
  [6, 'bow', null],
  [13, 'hat', 'umbrella'],
  [7, 'cap', 'kite'],
  [13, 'bun', 'pot'],
  [10, 'bare', null],
]
const between = 15

function ward({ d, line }, x, y, n, { walks, step, way, tone, rim, light }) {
  const [tall, head, carries] = wards[n]
  const down = walks ? 0 : R(tall * 0.34)
  const top = y - tall + down
  const wide = tall > 9 ? 4 : 3
  const u = R(x - wide / 2)
  if (walks) {
    d(tone, u + (step ? 0 : 1), y - 3, 1, 3)
    d(tone, u + wide - (step ? 1 : 2), y - 3, 1, 3)
  } else d(tone, u + (way > 0 ? wide - 1 : -3), y - 2, 4, 2)
  d(tone, u, top + 4, wide, tall - down - 6)
  d(tone, u, top, wide - (tall > 9 ? 1 : 0), 4)
  d(rim, u, top, wide - 1, 1)
  if (head === 'hat') d(tone, u - 1, top, wide + 2, 1)
  if (head === 'cap') d(tone, u + (way > 0 ? wide - 1 : -2), top + 1, 2)
  if (head === 'bun') d(tone, u + (way > 0 ? -1 : wide - 1), top + 1, 2, 2)
  if (head === 'bow') d(rim, u - 1, top - 1, 2)
  const hand = R(x + way * (wide / 2 + 1))
  if (carries === 'lantern') {
    line(tone, x, top + 6, hand + way * 2, top + 5)
    d(light, hand + way * 2 - 1, top + 6, 3, 3)
  }
  // The second and the third have the hamper between them.
  if (carries === 'hamper' && n === 1) {
    d(tone, R(x - way * 7) - 4, y - 8 + down, 9, 5)
    d(rim, R(x - way * 7) - 4, y - 8 + down, 9, 1)
  }
  if (carries === 'umbrella') {
    d(tone, hand, top - 6, 1, 12)
    d(tone, hand - 5, top - 6, 11, 1)
    d(tone, hand - 4, top - 7, 9, 1)
    d(rim, hand - 2, top - 8, 5, 1)
  }
  if (carries === 'pot') d(tone, hand - 1, top + 8, 4, 3)
  if (carries === 'kite') {
    line(rim, hand, top + 5, hand - way * 13, top - 16)
    for (let v = -4; v <= 4; v++)
      d(tone, hand - way * 14 - (4 - Math.abs(v)), top - 18 + v, 9 - 2 * Math.abs(v))
  }
}

/**
 * Nine people of one family who have been told that the hill is lovely. They go over it in a row, with a hamper.
 * When she sits down they think that this must be the place, and sit down as well.
 */
export const party = ({ way = -1, pace = 17, tone, rim, light = '#ffcc87', ...rest }) => ({
  act: {
    name: 'party',
    passes: true,
    fade: 1.6,
    lasts: 14,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate - way * edge
      it.gone = 0
      it.speed = 1
    },
    hold(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + way * between * 4 + 150
      it.speed = 0
    },
    step(it, w, dt) {
      it.speed = toward(it.speed, w.quiet >= 1 ? 0 : 1, dt * 0.9)
      it.gone += pace * it.speed * dt
      it.x += way * pace * it.speed * dt
      const place = seen(it, w).x * way
      if (place > edge + between * 9 || place < -3 * edge) it.over = true
    },
    paint(it, b, s) {
      for (let n = 8; n >= 0; n--) {
        // The last one is always a little behind.
        const x = it.x - way * (n * between + (n === 8 ? 9 + 5 * S(it.gone * 0.05) : 0))
        if (x < s.left - 20 || x > s.right + 20) continue
        const walks = it.speed > 0.25
        const step = Math.floor((it.gone + n * 5) / 4) % 2
        ward(b, x, R(groundAt(it, x)) + 1, n, { walks, step, way, tone, rim, light })
      }
      const front = [it.x + way * 5, groundAt(it, it.x) - 7]
      halo(b.ctx, front[0], front[1], 12, light)
    },
  },
  comes: { after: 5, chance: 0.7, rest: 200 },
  ...rest,
})

// ---- somebody very large in a hat

const [brim, crown] = [86, 40]
const [black, white] = ['#10142c', '#c9d6de']

const hat = once(200, 190, ({ d }) => {
  const m = 100
  const row = (v, half, dy = 0) => {
    d(white, m - half - 1, v + dy, 2 * half + 2, 1)
    d(black, m - half + 1, v + dy, 2 * half - 2, 1)
  }
  // Seen from behind: a round crown, the brim, and the collar turned up. There is nothing else to be seen.
  for (let v = 0; v < 46; v++)
    row(v + 2, R(crown * Math.sqrt(1 - Math.max(0, (14 - v) / 14) ** 2) + v * 0.06))
  d(white, m - crown + 6, 1, 2 * crown - 12, 1)
  d('#2a3357', m - crown, 38, 2 * crown + 2, 5)
  for (let v = 0; v < 11; v++) row(v + 48, R(brim * Math.sqrt(1 - ((v - 5) / 5.6) ** 2) + 2))
  for (let v = 0; v < 130; v++) {
    const half = R(38 + 34 * smooth((v - 12) / 60))
    row(v + 58, half)
    if (v > 6 && v % 3) d('#2a3357', m + (v < 40 ? 22 : 30), v + 58, 1)
  }
  for (let v = 0; v < 34; v++) d(white, m - 30 - R(v * 0.2), 60 + v, 1)
})

const finger = once(34, 120, ({ d }) => {
  for (let v = 0; v < 120; v++) {
    const half = v < 6 ? 2 + R(Math.sqrt(v) * 1.9) : v < 58 ? 7 : 15
    const tone = v < 58 ? white : black
    d(v < 58 ? black : white, 17 - half - 1, v, 2 * half + 2)
    d(tone, 17 - half, v, 2 * half)
  }
  d('#8ea3bd', 14, 22, 7)
  d('#8ea3bd', 14, 25, 6)
  d('#ffffff', 14, 4, 5, 6)
})

/**
 * How the fog closes round it: how far below the surface, half as wide, in which tone.
 * @type {[number, number, string][]}
 */
const closing = [
  [9, 84, '#a9b7cc'],
  [12, 98, '#d9c0ae'],
  [15, 70, '#a9b7cc'],
]

/**
 * It comes up out of the sea of fog to its collar, with its back to her, and looks the way she looks. While she
 * sits and is about to say something it lifts one finger.
 */
export const hatted = (rest) => ({
  act: {
    name: 'hatted',
    large: true,
    passes: true,
    fade: 1.2,
    lasts: 10,
    begin(it, w) {
      it.x = alongOf(it, w) * it.layer.rate + w.hero.dir * 128
      it.up = it.lifted = 0
      it.stays = 10
      sound(it, w, 'great-breath', { volume: 0.5 })
    },
    hold(it, w) {
      it.up = 1
      it.lifted = w.quiet >= 1 ? 1 : 0
    },
    step(it, w, dt) {
      const quiet = w.quiet >= 1
      it.lifted = toward(it.lifted, quiet && it.up > 0.9 ? 1 : 0, dt * 0.7)
      // It has time as long as she has.
      if (it.up === 1 && !quiet) it.stays -= dt
      const goal = it.stays > 0 && it.age < 60 ? 1 : 0
      it.up = toward(it.up, goal, dt / 4)
      if (!goal && !it.up) it.over = true
    },
    paint(it, { ctx, d }, s) {
      const y = R(it.y - 104 * smooth(it.up) + 2 * S(s.t * 0.8))
      const x = R(it.x)
      const up = R(92 * smooth(it.lifted))
      if (up) {
        // The hand on the side away from her.
        const beside = x + (it.x > alongOf(it, s.w) * it.layer.rate ? 100 : -134)
        ctx.drawImage(finger(), 0, 0, 34, up, beside, R(it.y) + 13 - up, 34, up)
        d('#d9c0ae', beside - 6, R(it.y) + 13, 46)
      }
      // The fog closes round it: nothing of it is seen below the surface.
      const out = Math.max(0, Math.min(190, R(it.y) + 12 - y))
      if (out) ctx.drawImage(hat(), 0, 0, 200, out, x - 100, y, 200, out)
      for (const [dy, half, tone] of closing) {
        const wide = R(half * smooth(it.up) + 4 * S(s.t * 0.7 + dy))
        d(tone, x - wide, R(it.y) + dy, 2 * wide)
      }
    },
  },
  comes: { after: 7, chance: 0.6, rest: 240 },
  ...rest,
})

// ---- the coach

const coachwork = once(116, 50, ({ d }) => {
  const [body, shade, rim, glass] = ['#4c4568', '#3b3857', '#a98a94', '#ffcc87']
  d(shade, 6, 8, 98, 30)
  d(body, 4, 10, 102, 24)
  d(body, 10, 5, 88, 6)
  d(rim, 10, 5, 88, 1)
  d(rim, 98, 7, 6, 1)
  d(shade, 4, 28, 104, 3)
  // The luggage of everybody who has got off long ago.
  for (const [x, w, h] of [
    [18, 14, 5],
    [34, 9, 7],
    [46, 18, 4],
  ]) {
    d(shade, x, 5 - h, w, h)
    d(rim, x, 5 - h, w)
  }
  for (let n = 0; n < 7; n++) {
    const x = 12 + n * 12
    d('#2b2a45', x - 1, 12, 11, 12)
    d(glass, x, 13, 9, 10)
    d('#fff3bb', x, 13, 9, 2)
  }
  d('#2b2a45', 96, 12, 9, 13)
  d(glass, 97, 13, 8, 10)
  // The driver: a wide hat, and nothing under it.
  d('#2b2a45', 96, 17, 8, 2)
  d('#2b2a45', 98, 15, 4, 2)
  d('#fff3bb', 107, 27, 3, 4)
  for (const x of [22, 84])
    for (let v = -8; v <= 8; v++) {
      const half = R(Math.sqrt(64 - v * v))
      d('#2b2a45', x - half, 38 + v, 2 * half + 1)
      if (Math.abs(v) < 3) d(rim, x - 2, 38 + v, 4)
    }
})

/** The coach that was due soon. It goes over the fog as if there were a road, always on the other side. */
export const coach = (rest) =>
  passing({
    wide: 116,
    pace: 38,
    sits: 'slows',
    calls: 'motor',
    calling: 260,
    path: (u) => 2 * S(u * 70),
    paint({ ctx, d }, s, it) {
      for (let j = 0; j < 60; j += 4)
        d(j < 28 ? '#ffdb8740' : '#ffdb8720', 54 + j, -21 - j * 0.07, 4, 6 + j * 0.16)
      ctx.drawImage(coachwork(), -58, -44)
      for (const u of [-36, 26])
        d('#a98a94', u + R(4 * S(it.gone * 0.25)), -6 + R(4 * Math.cos(it.gone * 0.25)), 2, 2)
      // What it throws up before it and leaves behind.
      for (let n = 0; n < 9; n++)
        d('#a9b7cc', -70 - n * 9 - ((it.gone * 0.6) % 9), -1 - (n % 2), 9 - n, 1)
    },
    comes: { after: 6, chance: 0.6, rest: 170 },
    ...rest,
  })

// ---- a hill that is on its way as well

const sunk = (u) => R(3 + 2 * S(u * 0.09) + 1.5 * S(u * 0.23 + 1))

const wanders = once(300, 190, (b) => {
  const { d, disk } = b
  const [m, base] = [150, 186]
  const [body, shade, rim] = ['#545f8a', '#49547c', '#a98a94']
  // The foot, long and flat, that shows only where it lifts.
  for (let u = 0; u < 276; u++) {
    const high = R(17 * Math.sqrt(1 - ((u - 138) / 138.5) ** 2))
    // Nobody sees where it ends: the fog lies about it, here higher and there lower.
    d(shade, 12 + u, base - high, 1, Math.max(0, high + 1 - sunk(u - 138)))
  }
  const steps = [
    [48, 62],
    [62, 55],
    [74, 48],
    [106, 27],
    [116, 19],
  ]
  for (let u = -118; u <= 118; u++) {
    let sum = 0
    for (let n = -4; n <= 4; n++) sum += steps.find(([to]) => Math.abs(u + n * 2) <= to)?.[1] ?? 12
    const y = base - R(sum / 9)
    d(body, m + u, y, 1, base - y - sunk(u))
    d(rim, m + u, y)
  }
  // Turn within turn, for whoever looks twice.
  for (let a = 1.2; a < 17; a += 0.012) {
    const r = 1.5 * 1.19 ** a
    const [x, y] = [m - 6 + r * Math.cos(a) * 1.5, base - 24 + r * S(a) * 0.62]
    if (y < base - 6 && Math.abs(x - m) < 104 && y > base - 54) d('#6b5a7c', x, y)
  }
  // A tree and a lamp.
  d(shade, m - 32, base - 132, 5, 72)
  for (const [x, y, r] of [
    [-40, -128, 15],
    [-20, -134, 17],
    [-30, -148, 14],
    [-12, -118, 9],
  ])
    disk(shade, m + x, base + y, r, r * 0.7)
  d(shade, m + 30, base - 86, 2, 26)
  d(shade, m - 4, base - 67, 18, 2)
  for (const u of [-3, 11]) d(shade, m + u, base - 66, 2, 5)
})

/** One of the others, a long way off. When she sits down it takes her for one of its own kind. */
export const otherHill = (rest) =>
  passing({
    wide: 300,
    pace: 15,
    sits: 'slows',
    paint({ ctx, d, disk }, s, it) {
      const { w } = s
      const creep = w.reduced ? 0 : 2 * S(it.gone * 0.21)
      // Two stalks go ahead of it, and see where there is something to be seen.
      const looks = w.quiet >= 1
      for (const [n, u] of [122, 137].entries()) {
        const high = (looks ? 74 : 56) - n * 9
        for (let v = 0; v < high; v += 2) {
          const lean = 11 * (v / high) ** 2 + (w.reduced ? 0 : 2 * S(s.t * 0.9 + n + v * 0.03))
          d('#545f8a', u + R(lean) - 2, -8 - v, 5, 2)
        }
        const x = u + 11 + (w.reduced ? 0 : R(2 * S(s.t * 0.9 + n + high * 0.03)))
        disk('#545f8a', x, -10 - high, 7)
        if (looks) d('#d8c3b4', x - 5, -13 - high, 3, 4)
      }
      ctx.drawImage(wanders(), -150, -186 + R(creep))
      const glow = looks ? 26 + (w.reduced ? 0 : 3 * S(s.t * 1.6)) : 17
      const y = -91 + R(creep)
      halo(ctx, 31, y, R(glow), '#ffcc87')
      d('#ffcc87', 28, y - 3, 6, 7)
      d('#fff3bb', 29, y - 2, 4, 4)
      // The road it leaves behind.
      for (let n = 0; n < 26; n++) d(n % 3 ? '#8fc9d3' : '#fff3bb', -146 - n * 11, -2 + (n % 2), 7)
    },
    comes: { after: 8, chance: 0.6, rest: 260 },
    ...rest,
  })
