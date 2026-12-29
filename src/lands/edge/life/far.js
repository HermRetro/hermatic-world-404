import { hare, moths, snail } from '../../kit/parts/creatures/index.js'
import { cup } from '../../kit/parts/finds/cup.js'
import { at } from '../../kit/place.js'
import { soundings } from '../look/shoal.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { perched } from '../parts/perched.js'
import { seat } from '../parts/seat.js'
import { pulse, swing, toy } from '../parts/toy.js'

// Beyond the road: the rock with the hay, the needle with the chair, the island, and the two needles at the end.
const R = Math.round
const S = Math.sin

// ---- the rock with the hay, and what a goat has there

const bowl = toy({
  id: 'bowl',
  w: 20,
  h: 10,
  asks: 'Rattle',
  does: (it, w) => void w.call('porcelain', it.x, it.y - 6, it, 220),
  draw({ d }, now) {
    const u = R(2 * swing(now, 22, 4))
    d(ink, u - 10, -8, 20, 8)
    d(chalk[3], u - 9, -7, 18, 5)
    d(chalk[1], u - 9, -7, 18, 1)
    d(silk[0], u - 6, -8, 11, 1)
    // One edge has been tasted.
    d(ink, u + 6, -8, 3, 3)
  },
})

const thistle = toy({
  id: 'thistle',
  w: 14,
  h: 34,
  asks: 'Touch',
  does: (it, w) => w.noise('pluck', it.x, it.y - 26),
  draw({ d, line, disk }, now) {
    const u = R(4 * swing(now, 10, 1.6))
    line(wood[3], 0, 0, u, -24, 2)
    for (const v of [-7, -13]) {
      line(chalk[3], 0, v, -6, v - 4)
      line(chalk[3], 1, v - 2, 7, v - 6)
    }
    disk(ink, u, -26, 5)
    disk(chalk[4], u, -25, 4)
    for (const n of [-4, -2, 0, 2, 4]) d(n % 4 ? silk[1] : silk[0], u + n, -33 + Math.abs(n >> 1), 1, 5)
  },
})

// ---- the island: a piece of road that has kept its lamp, but not the lamp's light

const stump = toy({
  id: 'lamp-stump',
  w: 14,
  h: 40,
  layer: -2,
  asks: 'Knock',
  begin: (it) => (it.glows = 0),
  does(it, w) {
    w.call('hollow', it.x, it.y - 20, it, 200)
    it.glows = 1
  },
  lives: (it, _, dt) => (it.glows = Math.max(0, it.glows - dt / 5)),
  shines: (it) =>
    it.glows > 0.05 ? { x: it.x, y: it.y - 36, radius: R(56 * it.glows), hot: false } : null,
  draw({ d }, { it }) {
    d(ink, -6, -4, 13, 4)
    d(ink, -4, -34, 8, 31)
    d(chalk[5], -3, -33, 6, 30)
    d(chalk[4], -3, -33, 2, 30)
    for (const [u, v] of [
      [-4, -37],
      [-1, -39],
      [2, -36],
    ])
      d(ink, u, v, 3, 4)
    if (it.glows > 0.05) d(it.glows > 0.5 ? silk[0] : silk[2], -2, -36, 4, 3)
  },
})

// A grating in the old gutter. What falls in there falls for a long time, and does not arrive.
const grate = toy({
  id: 'grate',
  w: 30,
  h: 14,
  asks: 'Listen',
  touchedBy: { fork: true },
  does(it, w) {
    soundings(it, w)
    w.noise('great-breath', it.x, it.y)
  },
  lives(it, w) {
    const age = w.time - it.at
    if (!it.turns || age > 5 || w.ticks % 10) return
    // Warm, and in time with something.
    w.puff({
      x: it.x,
      y: it.y - 2,
      wide: 12,
      count: 1,
      vy: -20 * S((age / 5) * Math.PI),
      gravity: -4,
      life: 1.5,
      colors: chalk.slice(0, 2),
    })
  },
  draw({ d }) {
    d(ink, -15, -4, 30, 4)
    d(chalk[4], -14, -2, 28, 2)
    for (let u = -12; u < 13; u += 5) d(ink, u, -2, 3, 2)
  },
})

const kerb = toy({
  id: 'puddle',
  w: 34,
  h: 12,
  asks: 'Splash',
  touchedBy: { lens: true },
  does(it, w) {
    soundings(it, w)
    w.noise('splash', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y - 3,
      wide: 14,
      count: 9,
      vy: -60,
      gravity: 300,
      life: 0.6,
      colors: ['#fff6ea', '#94a6d0'],
    })
  },
  draw({ d }, now) {
    // It has five small lights in it, and there are none above it.
    const wave = R(3 * pulse(now, 1.2))
    d(chalk[4], -17, -3, 34, 3)
    d('#d2abb8', -16, -2, 32, 2)
    d('#fff6ea', -12 + wave, -2, 9, 1)
    for (let n = 0; n < 5; n++) d('#fff3bb', -10 + n * 5 + (n % 2 ? wave : -wave), -1, 1, 1)
  },
})

// ---- the needle with the mat

// Ori stows the loose things before landing. Both cups are out on his
// next departure.
const roomForTea = (w, it) => {
  const flyer = it.land.things.find((other) => other.name === 'glider')
  return !flyer || flyer.at !== 'landing' && flyer.to !== 'landing'
}

const mat = toy({
  id: 'landing-mat',
  w: 44,
  h: 12,
  asks: 'Bounce',
  does(it, w, h) {
    w.noise('spring', it.x, it.y)
    w.puff({ x: it.x, y: it.y - 2, wide: 20, count: 6, vy: -12, colors: chalk.slice(1, 4) })
    h.vy = -330
    return 'jump'
  },
  draw({ d }, now) {
    const low = R(2 * pulse(now, 0.4))
    d(ink, -22, -4 + low, 44, 4 - low)
    d(silk[2], -21, -3 + low, 42, 2)
    d(chalk[0], -19, -4 + low, 38, 1)
  },
})

const landingKettle = toy({
  id: 'landing-kettle',
  w: 18,
  h: 18,
  asks: 'Lift lid',
  does(it, w) {
    w.noise('kettle', it.x, it.y - 10)
    w.puff({
      x: it.x,
      y: it.y - 16,
      count: 9,
      vy: -28,
      life: 1.6,
      gravity: -8,
      colors: chalk.slice(0, 3),
    })
  },
  draw({ d, disk }, now) {
    disk(ink, 0, -8, 8, 7)
    disk('#94a6d0', 0, -8, 7, 6)
    d('#fff6ea', -4, -12, 4, 1)
    d(ink, 7, -11, 6, 3)
    const up = R(5 * pulse(now, 0.7))
    d(ink, -4, -16 - up, 8, 2)
    d(silk[1], -1, -18 - up, 2, 2)
  },
})

const flag = toy({
  id: 'landing-flag',
  touchedBy: { flag: true, umbrella: true },
  w: 18,
  h: 44,
  layer: -2,
  asks: 'Turn',
  begin: (it) => (it.way = 1),
  does(it, w) {
    it.way *= -1
    w.noise('flap', it.x, it.y - 38)
  },
  draw({ d }, { it, w, t }) {
    d(ink, -2, -44, 4, 44)
    d(wood[1], -1, -43, 2, 43)
    for (let n = 0; n < 16; n++) {
      const v = w.reduced ? 0 : R(1.6 * S(t * 4 - n * 0.4) * (n / 16))
      const x = it.way > 0 ? 2 + n : -3 - n
      d(ink, x, -43 + v, 1, 11)
      d(n % 8 < 4 ? silk[1] : chalk[0], x, -42 + v, 1, 9)
    }
  },
})

// ---- the last ground, which is paper before it ends

const [from, wires] = [-30, 3]
const line = toy({
  id: 'blue-line',
  w: 60,
  h: 26,
  layer: -1,
  asks: 'Pluck',
  begin: (it) => (it.n = 0),
  does(it, w) {
    it.n = it.turns % wires
    w.play(it, it.n * 2, { name: 'line', sound: 'line-twang', up: 16, over: 12 })
  },
  draw({ d }, now) {
    // The lines of the paper have come loose at one end.
    for (let n = 0; n < wires; n++) {
      const shakes = now.it.n === n ? swing(now, 34, 2) : 0
      for (let u = 0; u < 60; u += 2) {
        const bow = S((u / 60) * Math.PI)
        d('#94a6d0', from + u, -6 - n * 7 + R(3 * shakes * bow), 2, 1)
      }
    }
  },
})

const pencilTree = toy({
  id: 'pencil-tree',
  w: 30,
  h: 46,
  layer: -2,
  asks: 'Shake',
  does(it, w) {
    w.noise('pencil', it.x, it.y - 30)
    w.puff({
      x: it.x,
      y: it.y - 34,
      wide: 14,
      count: 7,
      vy: 10,
      gravity: 30,
      life: 2,
      colors: [chalk[4]],
    })
  },
  draw({ line: l }, now) {
    const u = R(2 * swing(now, 14, 2.4))
    const tone = chalk[4]
    l(tone, -2, 0, -2, -18)
    l(tone, 2, 0, 2, -18)
    // Round, as all trees are that somebody draws first.
    for (let n = 0; n < 12; n++) {
      const [a, e] = [n, n + 1].map((k) => (k * Math.PI) / 6)
      const bump = (k) => 14 + (k % 2)
      l(
        tone,
        u + R(bump(n) * S(a)),
        -30 - R(bump(n) * Math.cos(a)),
        u + R(bump(n + 1) * S(e)),
        -30 - R(bump(n + 1) * Math.cos(e)),
      )
    }
    for (const [x, y] of [
      [-6, -34],
      [4, -28],
      [2, -38],
    ])
      l(tone, u + x, y, u + x + 3, y + 1)
  },
})

const echo = toy({
  id: 'echo',
  w: 40,
  h: 60,
  layer: -4,
  asks: 'Call',
  // The Eye gives everything back, later, and a little lower each time.
  begin: (it) => (it.left = 0),
  does(it, w) {
    it.left = 3
    w.play(it, 4, { name: 'hum', sound: 'glass-note', up: 40 })
  },
  lives(it, w) {
    if (!it.left || w.time - it.at < 0.7 * (4 - it.left)) return
    w.play(it, it.left - 1, {
      name: 'hum',
      sound: 'glass-note',
      up: 40,
      aside: (3 - it.left) * 26 - 26,
      volume: it.left / 4,
      range: 60,
    })
    it.left--
  },
})

export const far = [
  // The rock with the hay.
  at(114, 71, bowl),
  at(116, 71, { ...thistle, dx: -8 }),
  // The needle of the Fold has its chair, and nothing else.
  at(134, 60, seat()),
  // The island.
  at(157, 42, stump),
  at(162, 42, { ...kerb, reach: 2, dx: -5 }),
  at(164, 42, { ...grate, reach: 2, dx: 4 }),
  at(170, 44, hare({ id: 'island-hare', den: 24, dye: { h: chalk[2], H: chalk[4], q: chalk[0] } })),
  at(184, 60, moths({ id: 'light-moths', count: 10, keen: 420 })),
  // The Landing.
  at(209, 25, { ...mat, reach: 2 }),
  at(207, 25, { ...landingKettle, reach: 3, dx: -4, only: roomForTea }),
  at(212, 25, { ...flag, dx: 4, reach: 4 }),
  at(206,25, cup({ id: 'landing-cup', dx:-7, only:roomForTea })),
  at(211, 25, cup({ id: 'landing-cup-2', only: [roomForTea, (w) => w.found.has('edge/glider')] })),
  at(213, 25, perched({ id: 'landing-birds', seats: [[-1.2, 44]], shy: 80, w: 40 })),
  // The Eye, and the last step.
  at(209, 48, echo),
  at(206, 48, snail({ id: 'eye-snail', speed: 8 })),
  at(237, 51, line),
  at(233, 51, pencilTree),
]
