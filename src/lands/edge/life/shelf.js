import { done } from '../../kit/parts/finds/done.js'
import { snail } from '../../kit/parts/creatures/index.js'
import { at } from '../../kit/place.js'
import { chalk, ink, silk, wood } from '../look/tones.js'
import { gloves, tub } from '../parts/gloves.js'
import { pulse, swing, toy } from '../parts/toy.js'

// On the Shelf: a home that is a drawing, where one can do with everything what one does with a drawing, and
// what had been set down beside the line and never fetched.
const R = Math.round
const S = Math.sin
const pale = '#fff6ea'

const strokes = ({ line }, points, tone = pale) => {
  for (let n = 0; n + 3 < points.length; n += 2)
    line(tone, points[n], points[n + 1], points[n + 2], points[n + 3])
}

// It is a line, and purrs like one.
const cat = toy({
  id: 'drawn-cat',
  w: 30,
  h: 26,
  layer: 0,
  asks: 'Stroke',
  does: (it, w) => w.noise('purr', it.x, it.y - 8),
  draw(b, now) {
    const { t, w, age } = now
    const long = pulse(now, 1.6)
    const back = -13 - R(4 * long)
    const tail = w.reduced ? 0 : R(2 * S(t * 1.1))
    strokes(b, [
      -10,
      0,
      -10,
      back + 4,
      -6,
      back,
      5,
      back,
      9,
      back + 3,
      9,
      0,
      6,
      0,
      6,
      -5,
      -6,
      -5,
      -6,
      0,
      -10,
      0,
    ])
    strokes(b, [-10, back + 4, -15, back - 2, -14 + tail, back - 9, -17 + tail, back - 12])
    const v = back - 4
    strokes(b, [
      7,
      v + 6,
      6,
      v - 1,
      6,
      v - 6,
      9,
      v - 3,
      13,
      v - 3,
      16,
      v - 6,
      16,
      v + 1,
      13,
      v + 5,
      7,
      v + 6,
    ])
    // Shut while it is being stroked.
    const shut = age < 2.4
    for (const u of [9, 13]) b.d(pale, u, v + (shut ? 1 : 0), shut ? 2 : 1, shut ? 1 : 2)
  },
})

// Knocked at, it is knocked at from the other side of the chalk as well.
const door = toy({
  id: 'drawn-door',
  touchedBy: { bobbin: true, key: true },
  w: 24,
  h: 40,
  layer: -4,
  asks: 'Knock',
  begin: (it) => (it.left = 0),
  does(it, w) {
    it.left = 2
    w.call('knock', it.x, it.y - 24, it, 120, { sound: 'chalk' })
  },
  lives(it, w) {
    if (!it.left || w.time - it.at < 1.1 + (2 - it.left) * 0.3) return
    it.left--
    w.noise('chalk', it.x + 6, it.y - 14, { soft: true })
  },
  draw(b, { it, age }) {
    if (!it.turns || age > 2 || age < 1) return
    for (const v of [-22, -14]) strokes(b, [-12, v, -16, v - 2])
  },
})

const lamp = toy({
  id: 'drawn-lamp',
  touchedBy: { bobbin: true, key: true },
  w: 24,
  h: 60,
  layer: -4,
  asks: 'Pull',
  begin: (it) => (it.on = false),
  does(it, w) {
    it.on = !it.on
    w.noise('chalk', it.x, it.y - 50)
  },
  draw(b, { it, t, w }) {
    strokes(b, [0, -70, 0, -58], chalk[2])
    if (!it.on) return
    // Rays, as many as somebody had patience for, and they go round a little.
    const turn = w.reduced ? 0 : t * 0.25
    for (let n = 0; n < 9; n++) {
      const a = turn + (n * 2 * Math.PI) / 9
      const long = n % 2 ? 26 : 21
      strokes(
        b,
        [15 * S(a), -78 - 15 * Math.cos(a), long * S(a), -78 - long * Math.cos(a)].map(R),
        silk[0],
      )
    }
  },
})

// The cup on his table. Somebody drew it full.
const cup = toy({
  id: 'drawn-cup',
  touchedBy: { umbrella: true },
  w: 26,
  h: 36,
  layer: -4,
  asks: 'Blow',
  does: (it, w) => w.noise('puff', it.x, it.y - 30),
  draw(b, now) {
    const u = R(5 * pulse(now, 1.4))
    strokes(b, [-1, -30, 1 + u, -34, -1 + 2 * u, -38, 1 + 3 * u, -43], chalk[2])
  },
})

// All he looks at is the stand for the hat he does not have. With ink one can draw.
const hatStand = toy({
  id: 'hat',
  touchedBy: { ink: true },
  reach: 5,
  w: 22,
  h: 50,
  layer: -4,
  asks: (it, w) => (w.kept(it) ? 'Touch' : w.found.has('item:ink') ? 'Set down the ink' : 'Touch'),
  does(it, w) {
    if (w.kept(it) || !w.found.has('item:ink')) return void w.noise('chalk', it.x, it.y - 30)
    w.noise('pencil', it.x, it.y - 30)
    w.puff({ x: it.x, y: it.y - 40, count: 9, vy: -20, colors: [ink, chalk[4]] })
    done(w, it, { x: it.x, y: it.y - 40, sets: 'hat' })
    return 'found'
  },
  draw({ d }, { it, w }) {
    if (!w.kept(it)) return
    // The bottle stays where it is, with a finger mark on it.
    d(ink, 8, -8, 8, 8)
    d('#52699d', 9, -7, 6, 6)
    d('#b4c4ea', 9, -7, 2, 6)
    d(ink, 10, -11, 4, 3)
    d(pale, 12, -5, 2, 3)
  },
})

// Half of a piano. It still has all the low notes.
const piano = toy({
  id: 'half-piano',
  w: 44,
  h: 34,
  layer: -2,
  asks: 'Play',
  does: (it, w) =>
    void w.play(it, [0, 2, 1, 3, 0, 4][it.turns % 6], {
      name: 'piano',
      sound: 'pluck',
      up: 24,
      over: 14,
    }),
  draw({ d }, now) {
    d(ink, -22, -32, 38, 32)
    d(wood[4], -21, -31, 36, 30)
    d(wood[3], -21, -31, 36, 3)
    d(wood[2], -21, -31, 36, 1)
    // Sawn off, or bitten.
    for (let v = -31; v < -1; v += 3) d(wood[1], 14 + ((v * 5) % 4), v, 3, 2)
    d(ink, -22, -18, 42, 6)
    d(chalk[0], -21, -17, 38, 3)
    const down = [0, 2, 1, 3, 0, 4][(now.it.turns + 5) % 6]
    for (let n = 0; n < 9; n++) d(chalk[3], -21 + n * 4, -17, 1, 3)
    if (now.age < 0.25) d(chalk[2], -20 + down * 4, -16, 3, 2)
    for (const n of [0, 1, 3, 4, 5, 7]) d(ink, -19 + n * 4, -17, 2, 2)
    d(wood[2], -15, -28, 22, 6)
    d(silk[0], 9, -28, 2, 4)
  },
})

const boat = toy({
  id: 'half-boat',
  w: 50,
  h: 22,
  layer: -2,
  asks: 'Rock',
  does: (it, w) => void w.call('creak', it.x, it.y, it, 90),
  draw({ d }, now) {
    const tilt = swing(now, 4, 0.9)
    for (let u = -24; u < 20; u++) {
      const v = R((u / 24) * 4 * tilt)
      const deep = R(15 * Math.sqrt(Math.max(0, 1 - ((u - 20) / 46) ** 2)))
      d(ink, u, v - 17, 1, deep + 3)
      d(u % 9 ? wood[2] : wood[3], u, v - 16, 1, deep)
      d(wood[0], u, v - 16, 1, 1)
      d('#94a6d0', u, v - 9, 1, 2)
    }
    d(ink, 19, -18, 2, 18)
  },
})

export const shelf = [
  at(49, 87, { ...door, dx: 3 }),
  at(58, 87, { ...cup, dx: 8, reach: 3 }),
  at(56, 87, { ...lamp, reach: 4 }),
  at(51, 87, { ...cat, dx: 8 }),
  at(63, 87, hatStand),
  at(67, 87, boat),
  at(74, 84, gloves()),
  at(83, 87, { ...piano, dx: 10, reach: 3 }),
  at(86, 87, { ...tub(), dx: 8, reach: 3 }),
  at(95, 87, snail({ id: 'shelf-snail', speed: 9 })),
]
