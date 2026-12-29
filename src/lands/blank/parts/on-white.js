// What answers on the white side: the bell and the chimney of the House, its rain barrel, a corner of the Stamp
// that has come loose, the lake that is printed on it, a sock on the Wire, and the string of the Kite.
import { at } from '../../kit/place.js'
import { across, down, house, kite, stamp, wire } from '../look/places.js'
import { print } from '../look/print.js'
import { swing, touch } from './touch.js'
import { prompts } from '../../words.js'

const ink = '#11172f'

// It hangs beside the door. Somebody in there has one as well.
const bell = touch({
  id: 'house-bell',
  touchedBy: { fork: true, bobbin: true },
  reach: 8,
  verb: prompts.ring,
  sound: 'chime',
  lasts: 1.6,
  after(it, w) {
    w.noise('chime', it.x + 60, it.y, { volume: 0.35, pitch: 0.75 })
  },
  paint(b, x, y, u) {
    const aside = Math.round(3 * swing(u, 4))
    b.d(ink, x - 1, y - 15, 14, 2)
    b.d(ink, x + 1, y - 13, 1, 3)
    b.d(ink, x - 2 + aside, y - 10, 7, 6)
    b.d('#fffdf2', x - 1 + aside, y - 9, 2, 4)
    b.d(ink, x - 3 + aside, y - 4, 9, 2)
    b.d('#ffcc87', x + aside * 2, y - 2, 3, 3)
  },
})

// Whoever sits in the barrel knocks back, once more than she did, and lifts the lid to see who that was.
const answers = 3.4
const barrel = touch({
  id: 'barrel',
  touchedBy: { bobbin: true },
  reach: 8,
  verb: prompts.knock,
  sound: 'knock',
  lasts: answers,
  w: 32,
  h: 30,
  then: (it, w) => w.call('knock', it.x, it.y, it, 120),
  paint(b, x, y, u) {
    if (u === null) return
    const s = u * answers
    const up = s < 1.2 ? 0 : s < 2.6 ? 5 : s < 2.9 ? 2 : 0
    if (!up) return
    const top = y - 48
    b.d('#fffdf2', x - 16, top, 32, 4)
    b.d('#05070f', x - 14, top - up + 4, 28, up)
    b.d(ink, x - 16, top - up, 32, 4)
    if (up < 5) return
    for (const v of [-6, 3]) b.d(s % 1.1 > 1 ? '#05070f' : '#fff3bb', x + v, top - up + 5, 3, 2)
  },
  during(it, w, age, dt) {
    for (const n of [0.7, 0.95])
      if (age >= n && age - dt < n) w.noise('knock', it.x, it.y, { volume: 0.5, pitch: 0.7 })
  },
})

// A ring of smoke goes up from it, one line round, and stays in the air until the next one.
const rises = 5
const chimney = touch({
  id: 'chimney',
  touchedBy: { umbrella: true },
  verb: prompts.blow,
  sound: 'fizzle',
  lasts: rises,
  h: 22,
  layer: -5,
  reach: 16,
  paint(b, x, y, u, w, it) {
    b.d(ink, x - 6, y - 20, 13, 24)
    b.d('#fffdf2', x - 4, y - 16, 9, 20)
    b.d(ink, x - 8, y - 22, 17, 5)
    b.d('#b9b4b0', x - 4, y - 10, 5, 1)
    b.d('#b9b4b0', x, y - 5, 5, 1)
    if (!it.times) return
    const s = u ?? 1
    const [cx, cy, wide] = [x + Math.round(10 * s), y - 30 - Math.round(44 * s), 4 + Math.round(9 * s)]
    for (let n = 0; n < 40; n++) {
      const a = (n / 40) * Math.PI * 2
      b.d(ink, cx + Math.round(wide * Math.cos(a)), cy + Math.round(wide * 0.45 * Math.sin(a)), 2, 1)
    }
  },
})

// The gum does not hold everywhere. Under the corner the paper is as new.
const corner = touch({
  id: 'loose-corner',
  reach: 8,
  verb: prompts.lift,
  sound: 'paper',
  lasts: 1.5,
  after: (it, w) => w.noise('flap', it.x, it.y, { volume: 0.4 }),
  paint(b, x, y, u) {
    const long = u === null ? 5 : Math.round(5 + 13 * Math.sin(Math.min(1, u * 1.15) * Math.PI))
    // It is the upper right corner, and it curls down and to the left.
    const [right, top] = [x + 8, y]
    for (let n = 0; n < long; n++) {
      b.d('#fffdf2', right - long + n, top, 1, n + 1)
      b.d('#e9e4d4', right - long, top + n, n + 1, 1)
      b.d(ink, right - long + n, top + n, 2, 1)
    }
    b.d(ink, right - long - 1, top, 1, long)
    b.d(ink, right - long, top + long, long, 1)
  },
})

// The lake on the Stamp is only printed, but somebody lives in it. A tap on the sheet, and he jumps.
const lake = [across(stamp.left) + print.dx, down(stamp.top) + print.dy]
const fish = touch({
  id: 'printed-fish',
  reach: 6,
  verb: prompts.tap,
  sound: 'plate',
  lasts: 1.3,
  w: 30,
  after: (it, w) => w.noise('drip', it.x, it.y + 40, { volume: 0.5 }),
  paint(b, x, y, u) {
    if (u === null) return
    const [fx, fy] = [
      lake[0] + 64 + Math.round(44 * u),
      lake[1] + 46 - Math.round(24 * Math.sin(u * Math.PI)),
    ]
    const tail = u < 0.5 ? 2 : -2
    b.d('#f4efdf', fx - 6, fy - 4, 13, 8)
    b.d(ink, fx - 3, fy - 2, 8, 4)
    b.d(ink, fx - 6, fy - 2 + tail, 3, 3)
    b.d('#f4efdf', fx + 3, fy - 1, 1, 1)
    for (const at of [64, 108]) {
      const wide = 3 + Math.round(8 * u)
      b.d(ink, lake[0] + at - wide, lake[1] + 47, 2 * wide, 1)
    }
  },
})

// Somebody's washing. One of two.
const sock = touch({
  id: 'sock',
  touchedBy: { bobbin: true, umbrella: true },
  verb: prompts.pull,
  sound: 'line-twang',
  lasts: 1.4,
  paint(b, x, y, u, w, it, t) {
    // Two pixels of peg over the Wire, and the rest swings under it.
    const lean = w.reduced ? 0 : 5 * swing(u, 2) + (w.on(it.land, 'wind') ? Math.sin(t * 1.1) : 0)
    b.d(ink, x - 1, y - 3, 3, 6)
    for (let v = 0; v < 16; v++) {
      const aside = Math.round((lean * v) / 16)
      const foot = v > 10 ? 5 : 0
      b.d(ink, x - 4 + aside, y + 2 + v, 8 + foot, 1)
      if (v > 0 && v < 15)
        b.d(v % 4 === 2 ? '#8f8c94' : '#fffdf2', x - 3 + aside, y + 2 + v, 6 + foot, 1)
    }
  },
})

const string = touch({
  id: 'kite-string',
  touchedBy: { bobbin: true, umbrella: true },
  verb: prompts.pull,
  sound: 'line-twang',
  lasts: 1.8,
  h: 90,
  reach: 18,
  then: (it, w) => (it.land.state.tugged = w.time),
})

export const onWhite = [
  at(114, 54, { ...bell, dx: -9 }),
  at(123, 55, { ...barrel, dx: 8 }),
  at(120, house.ridge + 2, { ...chimney, dy: -4 }),
  at(stamp.right - 1, stamp.top - 1, corner),
  at(150, stamp.top - 1, fish),
  at(158, wire.row - 1, sock),
  at(kite.col, kite.row + 8, string),
]
