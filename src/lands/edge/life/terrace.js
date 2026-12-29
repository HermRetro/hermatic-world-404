import { done } from '../../kit/parts/finds/done.js'
import { at } from '../../kit/place.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { perched } from '../parts/perched.js'
import { roller } from '../parts/roller.js'
import { pulse, swing, toy } from '../parts/toy.js'
import { labels } from '../texts.js'
import { homely } from '../look/hut.js'

// Where Ori works, and what is in his house. What stands in the house goes wherever the house goes.
const R = Math.round
const S = Math.sin

// ---- on the firm ground before it

const [bench, half, tins] = [18, 36, [-19, 0, 7]]
const workbench = {
  layer: -2,
  paint(it, { d, line }) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - half, y - bench, 2 * half, 5)
    d(wood[2], x - half + 1, y - bench + 1, 2 * half - 2, 3)
    d(wood[0], x - half + 1, y - bench + 1, 2 * half - 2, 1)
    for (const u of [4 - half, half - 9]) {
      d(ink, x + u, y - bench + 5, 5, bench - 5)
      d(wood[3], x + u + 1, y - bench + 5, 3, bench - 5)
    }
    // A rib he has planed three times too short already, and what has come off it.
    line(ink, x - 24, y - bench - 2, x + 14, y - bench - 1, 4)
    line(wood[1], x - 24, y - bench - 2, x + 14, y - bench - 1, 2)
    for (let n = 0; n < 9; n++) d(wood[n % 2], x - half + ((n * 23) % (half * 2 - 2)), y - 1 - (n % 2), 3, 1)
  },
}
// Bolts, other bolts, and one with a day in it.
const inside = ['iron', 'clank', 'music-box']
const tin = (n) =>
  toy({
    id: 'tin-' + n,
    w: 11,
    h: 34,
    layer: -1,
    reach: 6,
    dx: tins[n],
    asks: 'Rattle',
    // It says on them what is in them, and one hears that it is so.
    does(it, w) {
      w.noise(inside[n], it.x, it.y - 26)
      w.say(labels.tins[n], it, { murmur: true })
    },
    draw({ d }, now) {
      const u = R(1.6 * swing(now, 30, 5))
      const v = -bench
      d(ink, u - 5, v - 10, 10, 10)
      d([chalk[3], chalk[2], silk[1]][n], u - 4, v - 9, 8, 8)
      d(chalk[0], u - 4, v - 9, 8, 1)
      d(chalk[0], u - 3, v - 6, 6, 3)
      d(ink, u - 2, v - 5, 4 - n, 1)
    },
  })

// Orange. It gets everywhere, and it stays there.
const paint = toy({
  id: 'paint',
  w: 14,
  h: 14,
  asks: 'Dip',
  does(it, w) {
    w.noise('bubble', it.x, it.y - 6)
    w.set(it.land, 'orange', true, true)
    w.puff({ x: it.x, y: it.y - 10, count: 6, vy: -30, gravity: 200, life: 0.6, colors: silk })
  },
  draw({ d }, { it, w }) {
    d(ink, -7, -11, 14, 11)
    d(chalk[3], -6, -10, 12, 9)
    d(chalk[1], -6, -10, 2, 9)
    d(ink, -6, -11, 12, 3)
    d(silk[1], -5, -11, 10, 2)
    d(silk[0], -4, -11, 4, 1)
    d(silk[1], 3, -9, 2, 5)
    if (!w.on(it.land, 'orange')) return
    // Her finger was the size of hers.
    for (const u of [-4, -1, 2]) d(silk[1], u, -5, 2, 2)
  },
})

// ---- in the house

const kettle = toy({
  id: 'kettle',
  w: 20,
  h: 24,
  layer: -1,
  rides: 'house',
  asks: 'Lift lid',
  does(it, w) {
    w.noise('kettle', it.x, it.y - 20)
    w.puff({
      x: it.x + 3,
      y: it.y - 24,
      count: 10,
      vy: -30,
      spread: 12,
      life: 1.8,
      gravity: -8,
      colors: chalk.slice(0, 3),
    })
  },
  draw({ d, disk }, now) {
    const { t, w, it } = now
    // A small iron stove with the kettle on it, and nine orange fingers on that.
    d(ink, -8, -13, 17, 11)
    d(chalk[5], -7, -12, 15, 9)
    d(silk[S(t * 3) > 0 && !w.reduced ? 1 : 2], -3, -9, 6, 4)
    for (const u of [-7, 6]) d(ink, u, -3, 2, 3)
    disk(ink, 0, -18, 6, 5)
    disk(chalk[3], 0, -18, 5, 4)
    d(chalk[0], -3, -21, 3, 1)
    d(ink, 5, -21, 5, 2)
    const up = R(5 * pulse(now, 0.7))
    d(ink, -3, -24 - up, 6, 2)
    d(ink, -1, -26 - up, 2, 2)
    for (const [u, v] of [
      [-4, -18],
      [-1, -16],
      [2, -19],
    ])
      d(silk[1], u, v, 1, 2)
    if (w.on(it.land, 'orange')) d(silk[0], 0, -20, 1, 2)
  },
})

const sock = toy({
  id: 'wet-sock',
  w: 14,
  h: 44,
  layer: -1,
  rides: 'house',
  asks: 'Wring',
  // Until the pipe draws there is always some water left in it.
  does(it, w) {
    const wet = !w.found.has('home:edge-2')
    w.noise(wet ? 'drip' : 'cloth', it.x, it.y - 30)
    if (wet)
      w.puff({ x: it.x, y: it.y - 26, count: 4, vy: 20, spread: 4, gravity: 300, colors: ['#94a6d0'] })
  },
  draw({ d }, now) {
    const u = R(3 * swing(now, 8, 1.6))
    d(ink, -3, -40, 7, 6)
    d(ink, u - 3, -36, 7, 13)
    d(ink, u + 2, -28, 6, 5)
    d(silk[1], u - 2, -39, 5, 15)
    d(silk[1], u + 2, -27, 5, 3)
    d(silk[0], u - 2, -36, 5, 2)
    d(silk[0], u - 2, -31, 5, 2)
    d(silk[2], 0, -41, 1, 4)
  },
})

// On the roof. Everywhere else such a sock hangs, or it points somewhere. This one stands straight up. Whoever
// opens an umbrella on ground that leaves has understood it.
const sail = {
  always: true,
  layer: -2,
  start(it) {
    Object.defineProperty(it, 'host', {
      value: it.land.things.find((one) => one.name === 'house'),
      configurable: true,
    })
  },
  step(it, w) {
    const { ground } = w.hero
    const [x, y] = [it.host.x - 36, it.host.y - 16 - 6 * 16]
    it.x = x
    it.y = y
    if (w.kept(it) || w.gear.tools.umbrella.open < 0.9 || ground?.mode !== 'flies') return
    done(w, it, { x: w.hero.x, y: w.hero.y - 60 })
  },
  paint(it, { d }, w, t) {
    const [x, y] = [R(it.x), R(it.y)]
    d(ink, x - 2, y - 14, 4, 14)
    d(wood[1], x - 1, y - 13, 2, 13)
    for (let n = 0; n < 24; n++) {
      const u = w.reduced ? 0 : R(n * 0.08 * S(t * 3 - n * 0.3))
      const half = 4 - (n >> 3)
      d(ink, x + u - half - 1, y - 15 - n, 2 * half + 2, 1)
      d(n % 8 < 4 ? silk[1] : chalk[0], x + u - half, y - 15 - n, 2 * half, 1)
    }
  },
}

export const terrace = [
  at(87, 49, { kind: workbench, era: 'now', w: 2 * half, h: bench }),
  at(87, 49, [0, 2].map(tin)),
  at(94, 49, paint),
  at(82, 49, roller({ id: 'terrace-roller', range: 30 })),
  at(87, 49, perched({ id: 'bench-birds', seats: [1.6, 2].map((col) => [col, bench]), shy: 90 })),
  at(
    107,
    49,
    toy({ id: 'hut-room', w: 80, h: 80, layer: -4, rides: 'house', draw: (b) => homely(b.ctx, 0, 0) }),
  ),
  at(105, 49, kettle),
  at(100, 49, sock),
  at(108, 43, { kind: sail, id: 'sail', era: 'now', free: true, w: 12, h: 40 }),
]
