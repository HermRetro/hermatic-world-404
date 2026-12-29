import { at } from '../../kit/place.js'
import { fossilArrow } from '../parts/fossilarrow.js'
import { roller } from '../parts/roller.js'
import { swing, toy } from '../parts/toy.js'
import { chalk, ink, silk, wood } from '../look/tones.js'

// Under the road: what lives in the chalk, and what has turned into it.
const R = Math.round
const S = Math.sin

// Hands in the wet chalk of the wall. Hers is the fourth, and by the end of the visit there may be a few.
const paw = ['..K.K.K..', '..K.K.K.K', '..KKKKK.K', 'K.KKKKKKK', 'KKKKKKKK.', '.KKKKKKK.', '..KKKKK..']
const stampHand = ({ d }, x, y, tone, dir = 1) => {
  for (const [v, row] of paw.entries())
    for (let u = 0; u < row.length; u++) if (row[u] === 'K') d(tone, x + dir * (u - 4), y + v)
}
const others = [
  [-26, -36, 1],
  [-14, -29, -1],
  [-20, -20, 1],
]
const hers = [
  [0, -30, 1],
  [13, -36, -1],
  [24, -29, 1],
  [9, -20, -1],
  [30, -40, 1],
]
const hands = toy({
  id: 'hands',
  w: 32,
  reach: 4,
  h: 42,
  touchedBy: { ink: true },
  layer: -5,
  asks: 'Press',
  begin: (it) => (it.many = it.many ?? 0),
  does(it, w) {
    it.many = Math.min(hers.length, it.many + 1)
    w.noise('snow', it.x, it.y - 30)
    if (it.many < hers.length) return
    w.puff({
      x: it.x + 14,
      y: it.y - 30,
      wide: 22,
      count: 6,
      vy: 12,
      life: 1,
      colors: chalk.slice(1, 4),
    })
  },
  draw(b, { it }) {
    for (const [u, v, dir] of others) stampHand(b, u, v, chalk[4], dir)
    for (const [u, v, dir] of hers.slice(0, it.many)) {
      stampHand(b, u + 1, v + 1, '#322c49', dir)
      stampHand(b, u, v, chalk[2], dir)
    }
  },
})

// A shell as large as an ear, set in the wall. Something breathes in it, very slowly, and it is not the sea.
const breath = 9
const shell = toy({
  id: 'shell',
  reach: 2,
  w: 22,
  h: 38,
  layer: -4,
  asks: 'Listen',
  does: (it, w) => void w.noise('great-breath', it.x, it.y - 26, { volume: 0.8 }),
  draw({ d, disk }, { w, age, it }) {
    disk(ink, 0, -26, 11, 10)
    disk(chalk[3], 0, -26, 10, 9)
    disk(chalk[1], -1, -27, 8, 7)
    for (let n = 0; n < 5; n++)
      d(chalk[3], -7 + n * 3, -32 + Math.abs(n - 2), 1, 10 - 2 * Math.abs(n - 2))
    disk('#5c5273', 3, -24, 3, 4)
    d(silk[0], 4, -27, 1, 4)
    if (age > 3 || !it.turns) return
    // The lines that go out from it are as far apart as the breaths are long.
    const now = w.reduced ? 0.5 : (age / 3) * 0.9
    for (let n = 0; n < 3; n++) {
      const u = 14 + ((now * breath * 2 + n * 6) % 18)
      for (const v of [-31, -26, -21]) d(chalk[2], u + (v === -26 ? 2 : 0), v, 1, 4)
    }
  },
})

/** Light that runs along something in the wall when it is touched: `line` in pixels from its foot. */
const glimmer = (id, asks, line, long, more) =>
  toy({
    id,
    w: 60,
    h: 40,
    reach: 2,
    layer: -6,
    asks,
    draw({ d }, { w, age }) {
      if (age > long) return
      for (const [n, [x, y]] of line.entries()) {
        const far = Math.abs(age / long - (w.reduced ? 0.5 : n / (line.length - 1)))
        if (far < 0.14 || (w.reduced && age < long))
          d(far < 0.06 ? silk[0] : chalk[1], x - 1, y - 1, 3, 3)
      }
    },
    ...more,
  })

const fernLine = Array.from({ length: 21 }, (_, n) => [R(14 * S(n * 5 * 0.018)), 16 - n * 5])
const fern = glimmer('fern', 'Touch', fernLine, 1.6, {
  h: 90,
  does: (it, w) => void w.play(it, 1, { name: 'fossil', sound: 'glass-note', up: 70 }),
})
const fishLine = Array.from({ length: 15 }, (_, n) => [34 - n * 4.6, -18 + R(1.4 * S(n))])
const fish = glimmer('fish', 'Touch', fishLine, 1.1, {
  w: 76,
  does: (it, w) => void w.play(it, 3, { name: 'fossil', sound: 'glass-note', up: 46 }),
  // It goes on swimming in the wall for a moment: bubbles, from somebody who has been stone for so long.
  lives(it, w) {
    if (w.time - it.at > 1.2 || w.ticks % 20 || w.reduced) return
    w.puff({
      x: it.x - 32,
      y: it.y - 20,
      count: 1,
      vy: -26,
      gravity: -10,
      life: 1.1,
      colors: [chalk[1]],
    })
  },
})

// A straw that hangs from the roof with one drop at its end.
const straw = (id, note) =>
  toy({
    id,
    hang: true,
    w: 12,
    h: 26,
    reach: 40,
    asks: null,
    // Whatever rings makes it ring as well, a little later.
    hears(it, w, call) {
      if (call.name !== 'bell' && call.name !== 'thud') return
      it.answers = w.time + 0.5 + note * 0.18
    },
    lives(it, w) {
      if (!it.answers || w.time < it.answers) return
      it.answers = 0
      it.at = w.time
      w.play(it, note, { name: 'drip', sound: 'glass-note', up: 0, range: 90 })
      w.puff({ x: it.x, y: it.y + 20, count: 1, gravity: 300, life: 0.8, colors: [chalk[0]] })
    },
    draw({ d }, now) {
      const u = R(swing(now, 30, 3))
      for (const [n, long] of [18, 11, 7].entries()) {
        const x = [0, -4, 4][n] + (n ? 0 : u)
        d(chalk[4], x - 1, -2, 3, long + 2)
        d(chalk[2], x, -2, 1, long + 2)
      }
      d(chalk[0], u, 18, 1, 2)
    },
  })

// Mud from the pool. Three swallows' worth of footprints lead away from it.
const mud = toy({
  id: 'mud',
  w: 26,
  h: 8,
  layer: -3,
  asks: 'Knead',
  does(it, w) {
    w.noise('lick', it.x, it.y)
    it.high = Math.min(5, (it.high ?? 0) + 1)
  },
  draw({ d }, { it, age }) {
    const high = 3 + (it.high ?? 0) * 2
    for (let v = 0; v < high; v++) {
      const half = R(11 - v * (11 / (high + 1)))
      d(ink, -half - 1, -v - 1, 2 * half + 2, 1)
      d(v % 3 ? wood[3] : wood[4], -half, -v - 1, 2 * half, 1)
      d(wood[2], -half, -v - 1, 3, 1)
    }
    // From five handfuls on it is a nest, and somebody has a look at it.
    if (high < 13) return
    d(ink, -4, -high + 1, 8, 3)
    if (age < 1.5) return
    d('#1c1b33', -2, -high - 1, 4, 4)
    d('#c57351', -1, -high + 1, 2, 1)
    d(chalk[0], -3, -high)
  },
})

export const caves = [
  at(46, 48, straw('straw-1', 0)),
  at(45, 43, { ...shell, dx: -4 }),
  at(62, 44, hands),
  at(70, 47, straw('straw-2', 3)),
  at(58, 57, mud),
  at(68, 57, roller({ id: 'roller-hall', range: 60 })),
  at(76, 53, straw('straw-3', 4)),
  // The Keys.
  at(49, 64, fossilArrow({ id: 'arrow' })),
  at(48, 72, fern),
  at(70, 72, fish),
  at(74, 72, roller({ id: 'roller-keys', range: 34 })),
  at(75, 64, roller({ id: 'roller-top', range: 26 })),
]
