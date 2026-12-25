import * as art from './art.js'
import { ride } from '../../ride.js'
import { facing } from './rails.js'
import { ink, plum, red, rose, peach, cream } from '../../../../art/brush.js'
import { prompts } from '../../../words.js'

const S = Math.sin
const R = Math.round

const down = { light: '#a9a2c0', face: '#7a7296', dark: '#4d4769' }

// A neck of three bends, thinner towards the head.
function bow(b, points, tones) {
  const [a, p, q, z] = points
  for (let i = 0; i <= 40; i++) {
    const u = i / 40
    const k = 1 - u
    const mix = (n) => k ** 3 * a[n] + 3 * k * k * u * p[n] + 3 * k * u * u * q[n] + u ** 3 * z[n]
    const half = 3 - 1.4 * u
    b.d(tones.face, mix(0) - half, mix(1), 2 * half, 3)
    b.d(tones.light, mix(0) - half + 1, mix(1), Math.max(1, half), 2)
  }
}

function head(b, x, y, { shut = false, tucked = false } = {}) {
  b.line(ink, x - 2, y - 3, x - 13, y, 2)
  b.line(ink, x - 2, y - 2, x - 10, y + 3)
  b.disk(down.light, x, y, 4, 3)
  b.d(cream, x - 2, y + 1, 5, 2)
  b.d(ink, x - 3, y - 3, 6, 2)
  b.d(shut ? down.dark : peach, x + 1, y - 1, 2, shut ? 1 : 2)
  if (!shut) b.d(ink, x + 2, y - 1)
  if (tucked) return
  b.d('#ed965b', x + 4, y - 1, 7, 2)
  b.d('#ed965b', x + 11, y, 4, 1)
  b.d(rose, x + 4, y + 1, 5, 1)
}

function trunk(b, x, y) {
  b.disk(down.face, x, y, 19, 9)
  b.disk(down.light, x + 3, y - 3, 14, 5)
  b.disk(down.dark, x - 3, y + 5, 13, 3)
  // Long feathers over the tail, and a pale breast.
  for (const [u, v, l] of [
    [-13, -1, 15],
    [-12, 2, 13],
    [-10, 5, 9],
  ]) {
    b.line(down.dark, x + u, y + v, x + u - l, y + v + 5, 2)
    b.line(down.face, x + u, y + v - 1, x + u - l + 3, y + v + 3)
  }
  for (let i = 0; i < 5; i++) b.line(cream, x + 12 + (i % 2), y - 2 + i * 2, x + 9 + i, y + 5 + i)
  // A saddle: somebody's old picnic blanket.
  b.d(red, x - 9, y - 10, 15, 6)
  b.d('#6d3945', x - 9, y - 5, 15, 2)
  for (const u of [-7, -3, 1]) b.d(cream, x + u, y - 10, 2, 7)
  b.d(peach, x - 9, y - 10, 15, 1)
}

function leg(b, points) {
  for (let i = 1; i < points.length; i++) b.line('#bf7161', ...points[i - 1], ...points[i], 2)
  const [x, y] = points.at(-1)
  b.d('#ed965b', x - 2, y, 8, 1)
  const [u, v] = points[1]
  b.d(peach, u, v - 1, 3, 3)
}

const paper = { w: 120, h: 92 }
const drawing = (paint) => art.sprite(paper.w, paper.h, art.inked(paint))
const poses = {
  wait: drawing((b) => {
    leg(b, [
      [58, 62],
      [57, 76],
      [59, 90],
    ])
    leg(b, [
      [64, 62],
      [71, 70],
      [63, 74],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [92, 40],
        [66, 34],
        [79, 20],
      ],
      down,
    )
    head(b, 81, 18)
  }),
  // Asleep, with its beak in its feathers.
  doze: drawing((b) => {
    leg(b, [
      [59, 62],
      [58, 76],
      [60, 90],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [86, 40],
        [76, 34],
        [69, 40],
      ],
      down,
    )
    head(b, 70, 41, { shut: true, tucked: true })
  }),
  stand: drawing((b) => {
    leg(b, [
      [56, 62],
      [54, 76],
      [56, 90],
    ])
    leg(b, [
      [64, 62],
      [65, 76],
      [64, 90],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 50],
        [94, 44],
        [76, 32],
        [88, 24],
      ],
      down,
    )
    head(b, 90, 22)
  }),
  fly: drawing((b) => {
    leg(b, [
      [46, 60],
      [30, 64],
      [12, 66],
    ])
    trunk(b, 60, 54)
    bow(
      b,
      [
        [74, 52],
        [92, 56],
        [84, 42],
        [95, 44],
      ],
      down,
    )
    head(b, 97, 44)
  }),
}

// One wing at four angles: feathers from the shoulder, each a little behind the last.
const beats = [-0.62, -0.25, 0.75, -0.1].map((lift) => [
  drawing((b) => wing(b, lift, { light: down.face, face: down.dark, dark: plum })),
  drawing((b) => wing(b, lift, down)),
])
function wing(b, lift, tones) {
  const [x, y] = [60, 50]
  for (let n = 0; n < 11; n++) {
    const u = n / 10
    const long = 44 - 20 * u
    const X = x - 12 - long * (0.55 + 0.45 * u) * (1 - Math.abs(lift) * 0.35) + 8 * (1 - u)
    const Y = y + long * lift * (1 - u * 0.45) + 9 * u
    b.line(n < 5 ? tones.dark : tones.face, x + 6 - n * 1.6, y + n * 0.5, X, Y, 4)
    if (n % 2) b.line(tones.dark, x - 2, y + n * 0.5 + 2, X + 3, Y + 2)
  }
  b.line(tones.light, x + 7, y - 1, x - 10, y + 24 * lift, 3)
  b.line(tones.light, x - 10, y + 24 * lift, x - 26, y + 40 * lift, 2)
}

const aloft = (it) => it.trip?.phase === 'go' || it.bound !== null

// Which beat its wings are at. Climbing it works, sinking it glides.
function beat(it, w) {
  if (w.reduced) return beats[1]
  if (it.ty * it.way > 0.12) return beats[S(it.travel * 0.03) > 0.6 ? 3 : 1]
  return beats[Math.floor(Math.abs(it.travel) / 26) % 4]
}

/**
 * A heron as tall as a gate, with a picnic blanket for a saddle. It waits on one leg and dozes off when nobody
 * comes. It climbs, looks around and sets her down on the other side. Jump lets go, E asks its opinion.
 * Options: `to`, `sag` (how high it climbs, below 0; it knows by itself), `from`, `far`, `when`, `halfway`,
 * `sets`. It needs open air all the way: it never goes through rock.
 */
export const bird = ride({
  w: 44,
  h: 70,
  word: prompts.climbOn,
  call: prompts.whistle,
  ring: 'whistle',
  toot: 'heron',
  stance: 'sit',
  seat: { x: -3, y: 45 },
  bore: null,
  brisk: 0.85,
  pull: 0.5,
  sag: (points) => {
    const [a, z] = [points[0], points.at(-1)]
    return -Math.min(110, 30 + Math.hypot(z.x - a.x, z.y - a.y) * 0.12)
  },
  run: (it) => (it.ty * it.way > 0.12 ? 'gust' : 'wings'),
  stride: 104,
  start(it, w) {
    it.lone = w.time
  },
  step(it, w) {
    it.guest = Math.hypot(w.hero.x - it.x, w.hero.y - it.y)
    if (aloft(it) || it.guest < 120) it.lone = w.time
  },
  depart: feathers,
  arrive: feathers,
  paint(it, b, w) {
    const side = facing(it)
    const flip = side < 0
    if (aloft(it)) {
      const [far] = beat(it, w)
      far(b.ctx, it.x + side * 5, it.y - 4, { flip })
      poses.fly(b.ctx, it.x, it.y, { flip })
      return
    }
    const asleep = w.time - it.lone > 6
    const awake = it.guest < 70 ? 'stand' : 'wait'
    poses[asleep ? 'doze' : awake](b.ctx, it.x, it.y, { flip })
    if (asleep && !w.reduced) {
      const u = (w.time * 0.35) % 1
      const [x, y] = [R(it.x + side * (18 + 9 * u)), R(it.y - 58 - 16 * u)]
      const size = 2 + R(2 * u)
      b.d(cream, x, y, size + 1)
      b.line(cream, x + size, y, x, y + size)
      b.d(cream, x, y + size, size + 1)
    }
  },
  near(it, b, w) {
    if (!aloft(it)) return
    const flip = facing(it) < 0
    beat(it, w)[1](b.ctx, it.x, it.y, { flip })
  },
})

function feathers(it, w) {
  w.noise('wings', it.x, it.y - 40)
  w.puff({
    x: it.x,
    y: it.y - 34,
    wide: 20,
    count: 9,
    size: 2,
    vy: -24,
    spread: 46,
    gravity: 34,
    drag: 2.4,
    life: 1.5,
    colors: [down.light, down.face, cream],
  })
}
