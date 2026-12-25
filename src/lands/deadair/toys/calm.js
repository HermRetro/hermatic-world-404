import { emit } from '../../../lighting/lights.js'
import { ink } from '../../../art/brush.js'
import { at } from '../../kit/place.js'
import { prompts } from '../../words.js'
import { figure } from '../look/numerals.js'
import { relic } from '../parts/relic.js'

// In the calm rooms the furniture answers: what stands there is painted in `furniture/`, here is only what it does.
const R = Math.round
const bow = (u) => Math.sin(Math.min(1, u) * Math.PI)
const calm = (options) => relic({ layer: -1, bright: true, ...options })

// ---- Please Stand By

/** One hanger on eight hooks. */
const hanger = calm({
  id: 'hanger',
  w: 26,
  h: 56,
  lasts: 2.4,
  does: (it, w) => void w.noise('clack', it.x, it.y - 50, { soft: true }),
  paint(b, x, y, u) {
    const [p, q] = [x + 11, y - 54]
    const v = R(5 * Math.sin(u * Math.PI * 5) * (1 - u))
    b.line(ink, p, q, p + v, q + 5, 1)
    b.line('#ed965b', p + v, q + 5, p + v * 2 - 7, q + 10, 2)
    b.line('#ed965b', p + v, q + 5, p + v * 2 + 7, q + 10, 2)
    b.line('#c57351', p + v * 2 - 7, q + 11, p + v * 2 + 7, q + 11, 1)
  },
})

/** Somebody's gloves on the bench. Whoever touches them is greeted. */
const gloves = calm({
  id: 'gloves',
  w: 30,
  h: 26,
  lasts: 1.8,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 22, { soft: true }),
  paint(b, x, y, u) {
    if (!u) return
    const up = R(9 * Math.min(1, 3 * bow(u)))
    const v = R(2 * Math.sin(u * Math.PI * 6))
    const [p, q] = [x + 6 + v, y - 19 - up]
    b.d(ink, p - 1, q + 3, 7, up + 1)
    b.d('#63548a', p, q + 4, 5, up)
    for (const n of [0, 2, 4]) {
      b.d(ink, p + n - 1, q - (n === 2 ? 2 : 1), 3, 5)
      b.d('#a285be', p + n, q - (n === 2 ? 1 : 0), 1, 4)
    }
    b.d('#a285be', p - 2, q + 5, 2, 2)
  },
})

/** The control desk: for a moment both cue lights are on, which nobody has allowed, and a screen counts down to it. */
const cue = calm({
  id: 'cue',
  w: 60,
  h: 44,
  word: prompts.press,
  lasts: 2.4,
  does: (it, w) => void w.noise('switch', it.x, it.y - 40),
  paint(b, x, y, u) {
    if (!u) return
    const [left, top] = [x - 36, y - 58]
    b.d('#ed965b', left + 37, top + 13, 5, 5)
    b.d('#99e3ca', left + 31, top + 13, 5, 5)
    b.d('#1f4c46', left + 47, top + 13, 15, 12)
    figure(b, 5 - Math.min(4, Math.floor(u * 5)), left + 51, top + 14, 2, '#d6fff0')
    b.d(ink, left + 51, top + 2, 14, 8)
    for (let n = 0; n < 14; n++)
      b.d('#d6fff0', left + 51 + n, top + 6 + R(3 * bow(u) * Math.sin(n * 0.9 + u * 14)), 1, 1)
    emit(b.ctx, left + 36, top + 14, 46, '#ffcc87', 0.8 * bow(u))
    emit(b.ctx, left + 56, top + 14, 60, '#99e3ca', 0.9 * bow(u))
  },
})

// ---- Interval

/** Sweets on the tray of the usherette. The one that is touched thinks better of it. */
const sweets = calm({
  id: 'sweets',
  w: 32,
  h: 34,
  word: prompts.take,
  does: (it, w) => void w.noise('pop', it.x, it.y - 32, { soft: true }),
  paint(b, x, y, u, it) {
    if (!u) return
    const n = it.times % 5
    const [p, q] = [x - 12 + n * 5, y - 33 - R(17 * bow(u))]
    b.d(ink, p - 2, q - 1, 8, 5)
    b.d(['#5fb3a5', '#fff3bb', '#a285be', '#ed965b', '#5fb3a5'][n], p, q, 4, 3)
    for (const v of [-1, 4]) b.d('#fff8e0', p + v, q + (R(u * 8) % 2), 1, 2)
  },
})

/** A tin that has been shut for too long: the film in it wants to see who it is. */
const tin = calm({
  id: 'film-tin',
  w: 30,
  h: 32,
  word: prompts.open,
  lasts: 1.8,
  does: (it, w) => void w.noise('rewind', it.x, it.y - 24, { soft: true }),
  paint(b, x, y, u) {
    if (!u) return
    const [left, top] = [x - 7, y - 25]
    const up = R(12 * Math.min(1, 2 * bow(u)))
    for (let n = 0; n < up; n++) {
      const v = left + 9 + R(3 * Math.sin(n * 0.7 + u * 8))
      b.d(ink, v - 1, top - n, 5, 1)
      b.d(n % 3 ? '#6d3f45' : '#e8d3a0', v, top - n, 3, 1)
    }
    b.d(ink, left, top - up - 4, 19, 4)
    b.d('#a9a2c0', left + 1, top - up - 3, 17, 2)
  },
})

const armchair = calm({
  id: 'armchair',
  w: 34,
  h: 34,
  word: prompts.press,
  lasts: 0.9,
  does(it, w) {
    w.noise('spring', it.x, it.y - 18)
    const colors = ['#e8c9a0', '#a85c50']
    w.puff({ x: it.x, y: it.y - 20, count: 7, spread: 22, vy: -12, gravity: 14, life: 1.4, colors })
  },
  // The seat goes down under her hand and comes up again, a little too far.
  paint(b, x, y, u) {
    if (!u) return
    const v = R(4 * Math.cos(u * Math.PI * 3) * (1 - u))
    b.d('#5c344a', x - 14, y - 20, 28, 5)
    b.d('#c57351', x - 14, y - 19 + v, 28, 3)
    b.d('#a85c50', x - 14, y - 16 + v, 28, Math.max(1, 6 - v))
  },
})

// ---- the Duct

// Where on the backs of the sets there is a lamp, from the floor up, as she sees them light up.
const lamps = [
  [-27, 14],
  [-9, 22],
  [15, 15],
  [27, 26],
  [9, 38],
  [-18, 44],
  [-33, 52],
]
/** The back of a television. A knock on one, and they pass it on. */
const back = calm({
  id: 'set-back',
  w: 32,
  h: 34,
  layer: -4,
  word: prompts.knock,
  lasts: 2.2,
  opens: 44,
  does: (it, w) => void w.noise('knock', it.x, it.y - 20, { soft: true }),
  paint(b, x, y, u) {
    if (!u) return
    for (const [n, [dx, dy]] of lamps.entries()) {
      const on = bow(Math.max(0, Math.min(1, (u - n * 0.08) * 2)))
      if (on <= 0) continue
      b.d(on > 0.5 ? '#ffdc92' : '#c57351', x + dx, y - dy, 3, 2)
      emit(b.ctx, x + dx + 1, y - dy, 26, '#ff9a51', 0.7 * on)
    }
  },
})

/** The dot that stays in the glass of an old set for a while, and becomes smaller. */
const dot = calm({
  id: 'last-dot',
  w: 30,
  h: 50,
  word: prompts.tap,
  lasts: 2,
  does: (it, w) => void w.noise('glass-tap', it.x, it.y - 30),
  paint(b, x, y, u) {
    if (!u) return
    const half = Math.max(1, R(7 * (1 - u) ** 3))
    const [p, q] = [x, y - 45]
    b.d('#dbe3f1', p - half, q, half * 2, 1)
    b.d('#fff8e0', p - (half >> 1) - 1, q - 1, (half >> 1) * 2 + 2, half > 2 ? 3 : 2)
    emit(b.ctx, p, q, 34, '#8fb4d0', 0.7 * (1 - u))
  },
})

// ---- where Sol listens

const kettle = calm({
  id: 'sol-kettle',
  era: 'now',
  w: 26,
  h: 34,
  lasts: 1.9,
  does: (it, w) => void w.noise('kettle', it.x, it.y - 30, { soft: true }),
  paint(b, x, y, u) {
    if (!u) return
    const hop = Math.abs(R(2 * Math.sin(u * Math.PI * 6)))
    b.d(ink, x - 5, y - 34 - hop, 10, 3)
    b.d('#ffcc87', x - 4, y - 33 - hop, 8, 1)
    for (let n = 0; n < 5; n++) {
      const v = (u * 2 + n / 5) % 1
      const size = 1 + R(v * 3)
      b.d(v < 0.6 ? '#e6e0f0' : '#a9a2c0', x + 12 + R(v * 9), y - 31 - R(v * 22), size, size)
    }
  },
})

/** Five sets on one shelf. Whoever turns one takes the hands of the others along. */
const dials = [
  [6, 40, 18],
  [34, 34, 12],
  [56, 42, 22],
  [10, 18, 22],
  [62, 18, 14],
]
const receivers = calm({
  id: 'sol-dials',
  era: 'now',
  w: 26,
  h: 40,
  layer: -2,
  word: prompts.turn,
  lasts: 2.2,
  opens: 46,
  does: (it, w) => void w.noise('tuning', it.x, it.y - 40, { soft: true }),
  paint(b, x, y, u) {
    if (!u) return
    // The shelf reaches from here to behind Sol.
    const [left, top] = [x - 30, y - 70]
    for (const [n, [dx, dy, wide]] of dials.entries()) {
      const hand = R((0.5 + 0.5 * Math.sin(u * 7 + n)) * (wide - 1))
      b.d('#7fd8c4', left + dx, top + dy, wide, 4)
      b.d('#d6fff0', left + dx, top + dy, wide, 1)
      b.d('#ed965b', left + dx + hand, top + dy, 1, 4)
      emit(b.ctx, left + dx + wide / 2, top + dy + 2, 26, '#7fd8c4', 0.5 * bow(u))
    }
  },
})

export const inside = [
  at(134, 95, { ...hanger, dx: -10 }),
  at(145, 95, { ...gloves, dx: 12 }),
  at(155, 95, { ...cue, dx: 6 }),
  at(122, 55, { ...sweets, dx: 2 }),
  at(145, 55, { ...tin, dx: -5 }),
  at(153, 55, { ...armchair, dx: 4 }),
  at(132, 71, back),
  at(149, 71, { ...dot, dx: 6 }),
  at(148, 15, kettle),
  at(150, 15, { ...receivers, dx: 4 }),
]
