import { warm } from '@hermretro/hermatic-engine/rendering/batch'
import { emit } from '../../../lighting/lights.js'
import { once } from '../../kit/behind/marks.js'
import { done } from '../../kit/parts/finds/done.js'
import { broken } from '../tower/times.js'
import { shown } from './clock.js'
import { dial } from '../look/dial.js'
import { wind } from './winding.js'

// The clock all others were set by. It wants fourteen turns, and every turn takes a second of a storey that has ten
// and a half. What time takes back it takes back here as well. Nobody has to be quick while time stands: whoever
// has put something under the mountain winds it in peace, and it even goes easier.
export const turns = 14
const eased = 1.7
const R = Math.round
const [ink, shade, dark, wood, face, light, rim] = [
  '#2a2440',
  '#2f1f36',
  '#5a3142',
  '#8f4d49',
  '#c57351',
  '#ffcc87',
  '#fff3bb',
]
const [wide, tall] = [38, 88]
const small = dial(11)
// Where its dial is, over its foot.
const eye = 68

/** The places of the marks round the dial, from the lower left over the top to the lower right. */
const marks = Array.from({ length: turns }, (_, n) => {
  const a = Math.PI * (0.78 + (1.44 * n) / (turns - 1))
  return [R(15 * Math.cos(a)), R(15 * Math.sin(a))]
})

const body = once(wide + 12, tall + 12, (b) => {
  const { d, disk } = b
  const [x, y] = [6, 12]
  // Its head is round and has a crown of three balls, its foot stands on claws.
  disk(ink, x + 19, y + 19, 20)
  d(ink, x, y + 18, 38, 24)
  disk(wood, x + 19, y + 19, 18)
  d(wood, x + 2, y + 19, 34, 21)
  for (const u of [3, 19, 35]) {
    disk(ink, x + u, y + (u === 19 ? -4 : 4), 4)
    disk(light, x + u, y + (u === 19 ? -4 : 4), 2)
  }
  d(ink, x + 4, y + 40, 30, 36)
  d(wood, x + 5, y + 41, 28, 34)
  d(face, x + 5, y + 41, 2, 34)
  d(dark, x + 30, y + 41, 3, 34)
  d(ink, x + 1, y + 74, 36, 12)
  d(wood, x + 2, y + 75, 34, 9)
  d(light, x + 2, y + 75, 34, 1)
  d(dark, x + 2, y + 81, 34, 3)
  for (const u of [2, 31]) {
    d(ink, x + u, y + 85, 6, 3)
    d(face, x + u + 1, y + 85, 4, 2)
  }
  d(light, x + 1, y + 40, 36, 1)
  d(ink, x + 1, y + 41, 36, 1)
  // The door of the case.
  d(ink, x + 9, y + 45, 20, 27)
  d(shade, x + 10, y + 46, 18, 25)
})

// A wound spring and her hand turn the same shaft. Both cost tower time.
function turn(it, w, dt) {
  const { kept, state } = it.land
  if (gone(it) || w.kept(it)) return null
  state.hand = 1
  const before = Math.floor(kept.turns)
  const held = !!state.stuck && !state.goes
  kept.turns = Math.min(turns, kept.turns + dt * (held ? eased : 1))
  if (Math.floor(kept.turns * 6) !== Math.floor((kept.turns - dt) * 6))
    w.noise('ratchet', it.x, it.y - 40)
  const now = Math.floor(kept.turns)
  if (now > before)
    w.play(it, Math.min(4, Math.floor((now - 1) / 3)), { name: 'tick', up: eye + 22, range: 90 })
  if (now === turns) done(w, it, { y: it.y - eye, sets: 'carillon' })
  return kept.turns
}

const kind = {
  layer: -3,
  both: true,
  reach: 16,
  winds: true,
  toolPoint: (it) => ({ x: it.x, y: it.y - 32 }),
  acceptsTool: (it, w) => !gone(it) && !w.kept(it),
  touchedBy: {
    key(it, w) {
      it.wound = !it.wound
      w.noise('key-ratchet', it.x, it.y - 32)
    },
  },
  start(it, w) {
    it.at = it.land.kept.t
    it.open = w.kept(it) ? 1 : 0
    it.last = 0
    it.hush = 0
    it.wound = false
  },
  step(it, w, dt) {
    const { kept } = it.land
    const went = kept.t - it.at
    it.at = kept.t
    if (w.kept(it)) {
      it.wound = false
      it.open = Math.min(1, it.open + dt * 0.7)
      it.hush = Math.max(0, it.hush - dt)
      return
    }
    // Back is back for the spring too, and the storey takes it along when it goes.
    if (went < 0) kept.turns = Math.max(0, kept.turns + went)
    if (kept.t >= broken.workshop) kept.turns = 0
    const now = Math.floor(kept.turns)
    if (now < it.last && went < 0 && near(it, w)) w.noise('ratchet', it.x, it.y - eye, { quiet: true })
    it.last = now
    if (!it.wound) return
    if (gone(it) || went < 0 || w.hero.sit > 0.4) it.wound = false
    else turn(it, w, dt)
  },
  prompt(it, w) {
    if (gone(it)) return null
    return w.kept(it) ? (it.hush ? null : 'Look in') : 'Wind'
  },
  use(it, w, h) {
    if (w.kept(it)) {
      it.hush = 3
      w.noise('cloth', it.x, it.y - 30)
      return 'operate'
    }
    it.wound = false
    return wind(it, w, h, (_, dt) => turn(it, w, dt))
  },
  light: (it) => (gone(it) ? null : { x: it.x, y: it.y - eye, radius: 40 }),
  paint(it, b, w, t) {
    if (gone(it)) return
    const [x, y] = [R(it.x), R(it.y)]
    b.ctx.drawImage(body(), x - 25, y - tall - 12)
    inside(it, b, w, x, y)
    if (it.wound && !w.kept(it)) {
      const u = w.reduced ? 4 : R(6 * Math.cos(it.land.kept.turns * 3))
      b.d(ink, x - 1, y - 37, 3, 12)
      b.d(light, x, y - 36, 1, 10)
      for (const side of [-1, 1]) {
        b.disk(ink, x + side * u, y - 37, 4)
        b.disk(light, x + side * u, y - 37, 3)
        b.disk(ink, x + side * u, y - 37, 1)
      }
    }
    // The marks: as many as there are turns on the spring.
    const wound = w.kept(it) ? turns : it.land.kept.turns
    for (const [n, [u, v]] of marks.entries()) {
      const lit = wound >= n + 1
      b.d(ink, x + u - 1, y - eye + v - 1, 3, 3)
      b.d(lit ? rim : '#7e4a4c', x + u, y - eye + v, 1, 1)
      if (lit) {
        b.d(light, x + u - 1, y - eye + v, 3, 1)
        b.d(rim, x + u, y - eye + v - 1, 1, 3)
      }
    }
    small(b, x, y - eye, shown(it.land, w))
    // The crank sticks out at its side.
    const a = kindTurn(it) * Math.PI * 2 + 0.6
    const [u, v] = [R(x + 20 + 9 * Math.cos(a)), R(y - 30 + 9 * Math.sin(a))]
    b.d(ink, x + 14, y - 32, 8, 4)
    b.d(light, x + 14, y - 31, 7, 1)
    b.line(ink, x + 19, y - 31, u - 1, v - 1, 4)
    b.line('#e6c28a', x + 20, y - 30, u, v, 2)
    b.disk(ink, u, v, 3)
    b.disk(face, u, v, 2)
    emit(b.ctx, x, y - eye, 40, warm, 0.25 + (0.5 * wound) / turns)
  },
}
const kindTurn = (it) => it.land.kept.turns
const gone = (it) => it.land.kept.t >= broken.workshop
const near = (it, w) => Math.hypot(w.hero.x - it.x, w.hero.y - it.y) < 260

/** @type {[number, number, string][]} */
const houses = [
  [0, 9, '#3a3250'],
  [3, 13, '#47405a'],
  [12, 11, '#47405a'],
  [15, 15, '#3a3250'],
]

// Behind the door hangs a curtain that moves in a draught, although every window is shut. Once the clock goes the door
// stands open: a keyhole's worth of an evening, a square, houses, and somebody in a tall hat.
function inside(it, b, w, x, y) {
  const { d } = b
  const [left, top] = [x - 9, y - 42]
  if (it.open > 0.02) {
    d('#7a5a72', left, top, 18, 25)
    d('#c98a6b', left, top + 7, 18, 6)
    d('#ffcc87', left, top + 12, 18, 3)
    for (const [u, long, tone] of houses) d(tone, left + u, top + 18 - long, 3, long)
    d('#fff3bb', left + 4, top + 9, 1, 2)
    d('#fff3bb', left + 13, top + 11, 1, 2)
    d('#5e5470', left, top + 18, 18, 7)
    d('#96747a', left, top + 18, 18, 1)
    // He sees that he is seen, and lays a finger on his lips.
    const u = left + 9
    d(ink, u - 1, top + 9, 3, 4)
    d(ink, u - 2, top + 12, 5, 1)
    d('#e69468', u - 1, top + 13, 3, 2)
    d(ink, u - 2, top + 15, 5, 7)
    if (it.hush) {
      d('#ffda9e', u + 1, top + 14, 1, 2)
      d(ink, u + 2, top + 16, 2, 1)
    }
    emit(b.ctx, x, y - 30, 26 * it.open, warm, 0.6 * it.open)
  }
  // The curtain, drawn aside.
  const cloth = R(18 * (1 - it.open) + 3 * it.open)
  const breeze = w.reduced ? 0 : Math.sin(w.time * 1.3)
  for (let u = 0; u < cloth; u++) {
    const fold = Math.sin(u * 1.1 + breeze) > 0.2
    const long = 24 - (breeze > 0 && u > cloth - 5 ? R(breeze * 2) : 0)
    d(fold ? '#a45658' : '#763853', left + u, top, 1, long)
  }
  d(light, left, top, 18, 1)
}

export const regulator = () => ({ kind, id: 'regulator', w: wide, h: tall, free: true })
