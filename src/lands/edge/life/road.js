import { at } from '../../kit/place.js'
import { write } from '../../kit/text/write.js'
import { beamOver } from '../parts/nightlamp.js'
import { perched } from '../parts/perched.js'
import { hopscotch } from '../parts/hopscotch.js'
import { pulse, swing, toy } from '../parts/toy.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { signs } from '../texts.js'

// Along the road, from the milestone to the last paving stone.
const R = Math.round
const S = Math.sin

const milestone = toy({
  id: 'milestone',
  w: 26,
  h: 30,
  asks: 'Look behind',
  does(it, w) {
    w.noise('stone-tap', it.x, it.y - 12)
    w.say(signs.otherSide, it, { murmur: true })
  },
  draw(b) {
    const { d } = b
    d(ink, -13, -22, 26, 22)
    d(ink, -11, -26, 22, 5)
    d(ink, -8, -29, 16, 4)
    d(chalk[1], -12, -22, 24, 22)
    d(chalk[1], -10, -25, 20, 4)
    d(chalk[0], -7, -28, 14, 4)
    d(chalk[0], -12, -20, 3, 17)
    d(chalk[3], 9, -21, 3, 21)
    d(chalk[2], -12, -4, 24, 4)
    // Moss on the side the wind does not come from.
    for (const [u, v, long] of [
      [8, -9, 4],
      [6, -5, 6],
      [-11, -3, 5],
    ])
      d(wood[1], u, v, long, 2)
    write(b, signs.milestone, 0, -17, { align: 'center', font: 'small', color: chalk[5] })
  },
})

// Its arrow says that it goes on. Turned round it thinks it over and turns back.
const back = 1.5
const roadsign = toy({
  id: 'roadsign',
  w: 30,
  h: 46,
  asks: 'Turn',
  does: (it, w) => void w.call('creak', it.x, it.y - 36, it, 120),
  lives(it, w) {
    const since = w.time - it.at
    if (since > back && !it.home) w.noise('creak', it.x, it.y - 36, { soft: true })
    it.home = since > back
  },
  draw({ d }, { w, age }) {
    d(ink, -3, -40, 6, 40)
    d(wood[2], -2, -39, 4, 39)
    d(wood[0], -2, -39, 1, 39)
    // How much of the board one sees from the side it is on: 1 to the right, -1 to the left.
    const turn = (from, u) => (w.reduced ? -from : from * Math.cos(Math.min(1, u * 3) * Math.PI))
    const face = age > back ? turn(-1, age - back) : turn(1, age)
    const way = Math.sign(face) || 1
    const long = Math.max(3, R(17 * Math.abs(face)))
    const from = way > 0 ? -8 * Math.abs(face) : -long + 8 * Math.abs(face)
    d(ink, from - 1, -40, long + 3, 13)
    d(wood[1], from, -39, long + 1, 11)
    d(wood[0], from, -39, long + 1, 1)
    if (long < 9) return
    const tip = way > 0 ? from + long + 2 : from - 1
    for (let n = 0; n < 6; n++) {
      d(ink, tip + way * n - 1, -40 + n, 3, 13 - 2 * n)
      d(wood[1], tip + way * (n - 1), -39 + n, 2, Math.max(1, 11 - 2 * n))
    }
    d(ink, from + long / 2 - 5, -34, 10, 2)
    for (const n of [0, 1, 2]) d(ink, from + long / 2 + way * (4 - n) - 1, -34 - n, 2, 2 + 2 * n)
  },
})

const post = ({ d }, u, high) => {
  d(ink, u - 3, -high - 3, 6, high + 3)
  d(wood[2], u - 2, -high - 2, 4, high + 2)
  d(wood[0], u - 2, -high - 2, 1, high + 2)
}
// Somebody has mended it in one place and stopped at another. Knocked at, it hums all along.
const fence = toy({
  id: 'fence',
  w: 200,
  h: 28,
  reach: 4,
  layer: -3,
  asks: 'Knock',
  begin: (it) => (it.sign = { x: 0, y: 4 }),
  // The button goes along with her, for it is a long fence.
  lives: (it, w) => (it.sign.x = Math.max(-90, Math.min(90, w.hero.x - it.x))),
  does: (it, w) => void w.call('knock', w.hero.x, it.y - 24, it, 260),
  draw(b, now) {
    const { d } = b
    for (const u of [-98, -58, 58, 98]) post(b, u, 24)
    const shakes = swing(now, 26, 3)
    for (let u = -104; u < 104; u += 4) {
      const sag = Math.abs(u) < 58 ? R(3 * Math.cos((u / 58) * (Math.PI / 2))) : 0
      const v = -25 + sag + R(1.6 * shakes * S(u * 0.12))
      d(ink, u, v, 4, 4)
      d(wood[1], u, v + 1, 4, 2)
      d(wood[0], u, v + 1, 4, 1)
      if (Math.abs(u) > 58) d(wood[3], u, v + 11, 4, 2)
    }
  },
})
/** Seven of them. Between the third and the fourth there would be room for five more, and nobody sits there. */
const seats = [-5.4, -4.5, -3.1, 2.7, 3.6, 4.2, 5.6].map((col) => [col, 25])

// A flower that has gone to seed. Blown at, or run past, it is bare for a while.
const clock = (id) =>
  toy({
    id,
    w: 14,
    h: 30,
    asks: (it, w) => (w.time - it.at > 14 ? 'Blow' : null),
    does(it, w) {
      w.noise('puff', it.x, it.y - 24)
      const way = Math.sign(it.x - w.hero.x) || 1
      w.puff({
        x: it.x,
        y: it.y - 26,
        vx: 26 * way,
        vy: -14,
        spread: 22,
        count: 16,
        life: 3.4,
        gravity: -3,
        drag: 0.4,
        colors: [chalk[0], chalk[1], chalk[3]],
      })
    },
    draw({ d, line, disk }, { w, t, age }) {
      const u = w.reduced ? 2 : R(2 + 1.5 * S(t * 0.8))
      line(wood[3], 0, 0, u, -20)
      d(wood[1], -4, -2, 4, 1)
      d(wood[1], 1, -3, 4, 1)
      const grown = Math.min(1, Math.max(0, (age - 9) / 5))
      if (grown) {
        const r = R(5 * grown)
        disk(chalk[3] + '99', u, -24, r + 1)
        disk(chalk[0], u, -24, r)
        for (const [a, c] of [
          [-3, -2],
          [2, -3],
          [3, 1],
          [-1, 3],
        ])
          if (grown > 0.9) d(chalk[2], u + a, -24 + c)
      }
      d(silk[1], u - 1, -25, 2, 2)
    },
  })

// The button of a door that is a wall. Somebody seems to come.
const steps = [1.1, 1.6, 2.1]
const doorbell = toy({
  id: 'doorbell',
  touchedBy: { bobbin: true, key: true },
  w: 12,
  h: 40,
  asks: 'Ring',
  layer: -3,
  begin: (it) => (it.coming = 9),
  does(it, w) {
    w.noise('handbell', it.x, it.y - 26)
    it.coming = 0
  },
  // Three steps over her head, and then nobody opens, for there is nothing that could be opened.
  lives(it, w) {
    if (it.coming >= steps.length || w.time - it.at < steps[it.coming]) return
    it.coming++
    const [x, y] = [it.x + 50 - it.coming * 14, it.y - 196]
    w.call('knock', x, y, it, 90, { sound: 'wood' })
    if (w.reduced) return
    w.puff({
      x,
      y: y + 6,
      count: 3,
      spread: 6,
      vy: 20,
      gravity: 260,
      life: 0.9,
      colors: chalk.slice(0, 3),
    })
  },
  draw({ d, disk }, now) {
    d(ink, -6, -34, 12, 16)
    d(chalk[4], -5, -33, 10, 14)
    d(silk[2], -5, -33, 10, 1)
    disk(ink, 0, -26, 4)
    disk(silk[pulse(now, 0.3) > 0.3 ? 2 : 1], 0, -26, 3)
    d(silk[0], -1, -28, 2, 1)
  },
})

// The bench for whoever has walked as far as one can. The boards are worn in two places, and in a third.
const bench = toy({
  id: 'end-bench',
  reach: 3,
  w: 34,
  h: 28,
  layer: -2,
  asks: 'Knock',
  does: (it, w) => w.noise('wood', it.x, it.y - 10),
  draw({ d }) {
    // A back to lean on, so that one sees from afar what it is.
    for (const u of [-17, 13]) {
      d(ink, u, -27, 5, 16)
      d(wood[3], u + 1, -26, 3, 14)
    }
    d(ink, -21, -26, 42, 9)
    d(wood[2], -20, -25, 40, 7)
    d(wood[0], -20, -25, 40, 1)
    d(ink, -20, -22, 40, 1)
    for (const u of [-17, 13]) {
      d(ink, u, -9, 5, 9)
      d(chalk[3], u + 1, -9, 3, 8)
    }
    d(ink, -21, -13, 42, 5)
    d(wood[1], -20, -12, 40, 3)
    d(wood[0], -20, -12, 40, 1)
    for (const u of [-14, -1, 11]) d(wood[2], u, -12, 7, 1)
  },
})

// A round pebble on the last stone but one. Kicked over the edge it is not heard again. Next time another
// one lies there, or the same.
const pebble = toy({
  id: 'pebble',
  w: 10,
  h: 8,
  asks: (it, w) => (it.u === null && w.time - it.at > 20 ? 'Kick' : null),
  begin: (it) => Object.assign(it, { u: null, v: 0 }),
  does(it, w) {
    Object.assign(it, { u: 0, v: 0, fast: -70 })
    w.noise('stone-tap', it.x, it.y)
  },
  lives(it, w, dt) {
    if (it.u === null) return
    it.u += 150 * dt
    it.fast += 420 * dt
    it.v += it.fast * dt
    if (it.v > 0 && it.x + it.u < it.land.left + 97 * 16) {
      it.v = 0
      it.fast *= -0.45
      w.noise('stone-tap', it.x + it.u, it.y, { soft: true })
    }
    if (it.v > 1600) it.u = null
  },
  draw({ d }, { it, age }) {
    if (it.u === null && age < 20) return
    const [x, y] = [R(it.u ?? 0), R(it.v)]
    d(ink, x - 4, y - 6, 8, 6)
    d(ink, x - 3, y - 7, 6, 8)
    d(chalk[2], x - 3, y - 5, 6, 4)
    d(chalk[0], x - 2, y - 6, 3, 2)
  },
})

// Holes the wind has worn into the chimney, one on each storey, and each has its note.
const hole = (n) =>
  toy({
    id: 'wind-' + n,
    w: 14,
    h: 16,
    reach: 5,
    layer: -4,
    touchedBy: { fork: true, umbrella: true },
    asks: 'Cover',
    does: (it, w) => void w.play(it, n, { name: 'hum', sound: 'organ', up: 30, over: 20 }),
    draw({ d, disk }, now) {
      const wide = R(2 * pulse(now, 0.8))
      disk(chalk[4], 0, -15, 7)
      disk('#241f38', 0, -16, 6)
      d(chalk[2], -3, -10, 6, 1)
      for (let i = 0; i < 3; i++) d(chalk[3], 7 + wide * 2, -18 + i * 3, 2 + ((i * 2) % 3) + wide, 1)
    },
  })

export const road = [
  at(5, 33, milestone),
  at(15, 32, clock('clock-1')),
  at(23, 33, fence, perched({ id: 'fence-birds', seats, shy: 110, w: 210 })),
  at(31, 33, roadsign),
  at(34, 32, clock('clock-2')),
  at(60, 33, doorbell),
  at(70, 25, hole(0)),
  at(71, 23, hole(2)),
  at(71, 19, hole(4)),
  at(77, 33, hopscotch({ id: 'hopscotch' })),
  at(
    93,
    33,
    perched({
      id: 'lamp-birds',
      seats: [
        [0.9, beamOver(14)],
        [1.6, beamOver(26)],
      ],
      shy: 90,
    }),
  ),
  at(89, 33, bench),
  at(95, 33, { ...pebble, reach: 3 }),
]
