import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, ink, knob, letterTones, out, part, R, red, slate, wobble } from './paints.js'

// Where text is ground its small signs stand about like posts, and in the hall below are the machines of an
// office that has moved out and left them switched on.

// It was put here to be louder than the rest, and has a spring.
const exclaims = toy({
  id: 'exclamation',
  reach: 8,
  w: 12,
  h: 40,
  word: prompts.push,
  lasts: 1.6,
  does: (it, w, h) => {
    it.way = Math.sign(it.x - h.x) || 1
    w.noise('spring', it.x, it.y - 20)
  },
  paint(b, x, y, u, it) {
    const lean = wobble(u, 3) * 11 * (it.way ?? 1)
    const tilt = (v) => x + R((lean * v * v) / 1400)
    b.d(ink, x - 5, y - 9, 10, 9)
    b.d('#7ea6e6', x - 4, y - 8, 8, 7)
    b.d('#e4f0f5', x - 4, y - 8, 8, 1)
    for (let v = 13; v < 42; v++) {
      const wide = v > 38 ? 4 : v < 20 ? 3 : 4
      b.d(ink, tilt(v) - wide - 1, y - v, 2 * wide + 2, 1)
      b.d('#7ea6e6', tilt(v) - wide, y - v, 2 * wide, 1)
      b.d('#e4f0f5', tilt(v) - wide, y - v, 1, 1)
    }
    b.d(ink, tilt(12) - 4, y - 13, 8, 1)
    b.d(ink, tilt(42) - 4, y - 42, 8, 1)
    // The spring between dot and stroke.
    b.d('#a9a2c0', tilt(10) - 2, y - 12, 4, 1)
    b.d('#a9a2c0', tilt(9) - 1, y - 10, 3, 1)
  },
})

// It hangs its head. Asked, it pulls itself up, is quite sure for a moment, and then no longer.
const wonders = toy({
  id: 'question',
  w: 14,
  h: 32,
  lasts: 2.4,
  does: (it, w) => {
    w.play(it, 1, { name: 'clank', sound: 'pluck', up: 36 })
    it.sure = false
  },
  lives(it, w) {
    if (it.sure !== false || w.time - it.at < 0.5) return
    it.sure = true
    w.play(it, 4, { name: 'clank', sound: 'pluck', up: 40 })
  },
  paint(b, x, y, u) {
    const up = part(u, 0.1, 0.25) - part(u, 0.6, 0.95)
    const hook = [
      [-6, -26],
      [-3, -31],
      [3, -31],
      [6, -27],
      [5, -22],
      [0, -18],
      [0, -12],
    ].map(([a, v]) => [x + R(a * (1 - up)) + R(3 * (1 - up)), y + v + R(5 * (1 - up)) - R(5 * up)])
    for (const [tone, more] of /** @type {[string, number][]} */ ([
      [ink, 7],
      ['#b27fc4', 4],
    ]))
      for (let n = 1; n < hook.length; n++) {
        const half = more >> 1
        b.line(
          tone,
          hook[n - 1][0] - half,
          hook[n - 1][1] - half,
          hook[n][0] - half,
          hook[n][1] - half,
          more,
        )
      }
    knob(b, x, y - 4, 3, ['#b27fc4', '#fff3d6'])
  },
})

// A bell with a cord, screwed to one of the chains of the hanging step. Everybody wants to ring it.
const bell = toy({
  id: 'step-bell',
  w: 14,
  h: 34,
  word: prompts.ring,
  lasts: 1.6,
  busy: 0.3,
  does: (it, w) => void w.call('bell', it.x, it.y - 30, it, 260),
  paint(b, x, y, u) {
    const swing = R(4 * wobble(u, 3))
    b.d(ink, x - 6, y - 46, 14, 3)
    b.d(brass[2], x - 5, y - 45, 12, 1)
    b.d(ink, x + swing - 3, y - 43, 8, 3)
    for (let v = 0; v < 9; v++) {
      const wide = 7 + (v > 6 ? 5 : v >> 1)
      b.d(ink, x + 1 + swing - (wide >> 1) - 1, y - 41 + v, wide + 2, 1)
      b.d(brass[0], x + 1 + swing - (wide >> 1), y - 41 + v, wide, 1)
      b.d(brass[1], x + 1 + swing - (wide >> 1), y - 41 + v, 2, 1)
    }
    b.d(ink, x - swing, y - 32, 3, 4)
    b.line('#c9a08a', x + 1 - swing, y - 28, x + 1, y - 17, 1)
    b.d('#9f514b', x, y - 17, 3, 4)
  },
})

// ---- the hall

// One of the thousand pigeonholes. The letter in it would rather stay.
const pigeonhole = toy({
  id: 'pigeonhole',
  w: 22,
  h: 26,
  word: prompts.take,
  lasts: 2,
  does: (it, w) => void w.noise('paper-out', it.x, it.y - 24),
  lives(it, w) {
    const age = w.time - it.at
    if (it.gone && age > 1.35) w.noise('paper', it.x, it.y - 24)
    it.gone = age <= 1.35
  },
  paint(b, x, y, u) {
    box(b, x - 11, y - 34, 22, 14, slate)
    b.d(ink, x - 9, y - 32, 18, 11)
    const far = R(15 * (part(u, 0, 0.3) - part(u, 0.66, 0.74)))
    const tug = u > 0.35 && u < 0.62 ? R(1.4 * Math.sin(u * 70)) : 0
    b.d(ink, x - 7, y - 28 + far + tug, 14, 8)
    b.d('#fff3d6', x - 6, y - 27 + far + tug, 12, 6)
    b.d('#c9a08a', x - 6, y - 22 + far + tug, 12, 1)
    b.d('#9f514b', x + 2, y - 26 + far + tug, 3, 3)
    b.d(brass[0], x - 4, y - 19, 8, 2)
  },
})

// A stamp that never tires. It leaves another sign each time, and the floor forgets it again.
const marks = [
  [[-3, 0, 7, 1], [0, -3, 1, 7], [-2, -2, 1, 1], [2, -2, 1, 1], [-2, 2, 1, 1], [2, 2, 1, 1]], // prettier-ignore
  [[-3, -2, 7, 1], [-3, 2, 7, 1], [-3, -2, 1, 5], [3, -2, 1, 5], [0, 0, 1, 1]], // prettier-ignore
  [[-3, 0, 2, 2], [-1, 1, 2, 2], [1, -1, 1, 2], [2, -3, 1, 2]], // prettier-ignore
]
const stamp = toy({
  id: 'stamp',
  w: 22,
  h: 30,
  word: prompts.press,
  lasts: 1,
  does: (it, w) => {
    w.call('thud', it.x, it.y, it, 60, { sound: 'stamp' })
    w.puff({ x: it.x, y: it.y - 2, wide: 8, count: 5, spread: 24, vy: -8 })
  },
  paint(b, x, y, u, it) {
    const down = u ? (u < 0.12 ? part(u, 0, 0.12) : 1 - part(u, 0.45, 1)) : 0
    box(b, x - 11, y - 30, 4, 30, red)
    box(b, x - 11, y - 31, 22, 5, red)
    b.d(ink, x - 1, y - 27, 4, 5 + R(12 * down))
    b.d(brass[1], x, y - 27, 1, 5 + R(12 * down))
    box(b, x - 5, y - 23 + R(15 * down), 12, 6, brass)
    box(b, x - 7, y - 3, 18, 3, slate)
    if (it.times && down < 0.9)
      for (const [mx, my, mw, mh] of marks[it.times % marks.length])
        b.d('#b27fc4', x + 2 + mx, y - 8 + my, mw, mh)
  },
})

// It gives a number to everybody and takes it back.
const tickets = toy({
  id: 'tickets',
  w: 16,
  h: 36,
  word: prompts.pull,
  lasts: 2.2,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 26),
  lives(it, w) {
    const age = w.time - it.at
    if (it.long && age > 1.55) w.noise('slither', it.x, it.y - 26)
    it.long = age <= 1.55
  },
  paint(b, x, y, u, it) {
    box(b, x - 2, y - 20, 4, 20, slate)
    box(b, x - 6, y - 3, 12, 3, slate)
    const far = R(26 * (part(u, 0, 0.5) - part(u, 0.7, 0.78)))
    for (let n = 0; n < far; n++) {
      const curl = R(3 * Math.sin(n * 0.32))
      b.d('#fff3d6', x - 10 - (n >> 1), y - 26 + n + (curl >> 1), 6, 1)
      if (n % 9 === 5) b.d('#9f514b', x - 9 - (n >> 1), y - 26 + n, 4, 1)
    }
    knob(b, x, y - 28, 8, red)
    b.d(ink, x - 9, y - 28, 5, 3)
    b.d('#fff3d6', x - 1, y - 32, 4, 7)
    b.d('#9f514b', x, y - 31 + (it.times % 3), 2, 3)
  },
})

// Up to the elbow in letters. What comes out is never the one she wanted.
const dig = toy({
  id: 'dig',
  w: 26,
  h: 10,
  word: prompts.pull,
  lasts: 1.3,
  does: (it, w) => {
    w.noise('rubble', it.x, it.y)
    w.puff({
      x: it.x,
      y: it.y - 6,
      wide: 14,
      count: 18,
      vy: -120,
      spread: 60,
      gravity: 380,
      life: 0.9,
      size: 3,
      colors: letterTones,
    })
  },
  paint(b, x, y, u, it) {
    if (!u) return
    const high = R(38 * out(u))
    const [px, py] = [x + R(12 * wobble(u, 1)), y - 8 - high]
    // A sock, a spoon, a small horn, in turns.
    const n = it.times % 3
    if (n === 1) {
      box(b, px - 3, py - 10, 7, 9, red)
      box(b, px - 3, py - 4, 11, 6, red)
    } else if (n === 2) {
      knob(b, px, py - 8, 3, ['#a9bfd6', '#e4f0f5'])
      b.d(ink, px - 1, py - 5, 3, 9)
      b.d('#a9bfd6', px, py - 5, 1, 8)
    } else
      for (let v = 0; v < 9; v++) {
        b.d(ink, px - 6 + v, py - 6 - (v >> 1), 1, 4 + v)
        if (v) b.d(brass[0], px - 6 + v, py - 5 - (v >> 1), 1, 2 + v)
      }
  },
})

export const wordsAsGround = [at(162, 35, exclaims), at(183, 35, bell), at(197, 30, wonders)]
export const hall = [at(161, 55, stamp), at(175, 55, pigeonhole), at(179, 57, dig), at(194, 55, tickets)]
