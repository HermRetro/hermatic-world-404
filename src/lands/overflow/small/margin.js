import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { write } from '../../kit/text/write.js'
import { signs } from '../texts.js'
import { rub } from '../look/margin.js'
import { lounge } from '../parts/lounge.js'
import { prompts } from '../../words.js'
import { box, brass, ink, knob, out, part, R, slate, wobble } from './paints.js'

// Half a bedroom, and somebody who lives under it.

// Half a bed holds a whole girl, if she lies the right way round.
const bed = lounge({
  id: 'half-bed',
  reach: 9,
  w: 50,
  dx: 2,
  seat: [-4, 31],
  stance: 'lie',
  word: prompts.lieDown,
  rests(it, w, still) {
    if (still > 1.2 && !it.yawned) w.noise('yawn', it.x, it.y - 34)
    it.yawned = still > 1.2
  },
})

// Where the bed was cut the springs look out. Pressed, one of them remembers what it is.
const spring = toy({
  id: 'bed-spring',
  reach: 4,
  w: 12,
  h: 28,
  dx: -2,
  word: prompts.press,
  lasts: 1.4,
  does: (it, w) => {
    w.noise('spring', it.x, it.y - 16)
    w.play(it, it.times % 5, { name: 'clank', sound: 'pluck', up: 18 })
  },
  paint(b, x, y, u) {
    const long = u ? R(5 + 13 * Math.abs(wobble(u, 3)) + 3 * out(u)) : 5
    for (let n = 0; n < 5; n++) {
      const [from, to] = [R((n * long) / 5), R(((n + 1) * long) / 5)]
      const [low, high] = n % 2 ? [y - 14, y - 19] : [y - 19, y - 14]
      b.line(ink, x + from - 1, low, x + to, high, 3)
      b.line('#a9a2c0', x + from, low, x + to, high, 1)
    }
    b.d(brass[1], x + long, y - 18, 2, 4)
  },
})

// A molehill in the floor of a bedroom. Knocked at, it answers in writing.
const molehill = toy({
  id: 'molehill',
  reach: 3,
  w: 24,
  h: 12,
  word: prompts.knock,
  lasts: 4,
  busy: 0.9,
  does: (it, w) => {
    w.call('knock', it.x, it.y - 4, it, 90)
    it.shown = false
  },
  lives(it, w) {
    if (it.shown !== false || w.time - it.at < 0.7) return
    it.shown = true
    w.noise('dig', it.x, it.y - 8)
    const tones = ['#694c5c', '#8a5c5f', '#4d4060']
    w.puff({ x: it.x, y: it.y - 9, count: 8, spread: 40, vy: -60, gravity: 260, size: 2, colors: tones })
  },
  paint(b, x, y, u) {
    const up = part(u, 0.18, 0.28) - part(u, 0.86, 0.95)
    if (up > 0) {
      const v = y - 6 - R(16 * up)
      const sway = R(2 * Math.sin(u * 26))
      b.d(ink, x - 2, v, 6, 18)
      b.d('#8f7d99', x - 1, v + 1, 4, 16)
      for (const n of [0, 1, 2]) b.d('#e4d9c4', x - 2 + n * 2, v - 1, 1, 3)
      b.line(ink, x + 1, v + 3, x + 1 + sway, v - 26, 3)
      b.line('#c9a08a', x + 1, v + 3, x + 1 + sway, v - 26, 1)
      const [left, top] = [x + 2 + sway, v - 26]
      b.d(ink, left, top - 1, 42, 13)
      b.d('#fff3d6', left, top, 41, 11)
      b.d('#ffcc87', left, top + 10, 41, 1)
      write(b, signs.marginMoleFlag, left + 21, top + 2, { font: 'small', color: ink, align: 'center' })
    }
    for (let v = 0; v < 9; v++) {
      const half = 3 + R(v * 1.2)
      b.d(ink, x - half - 1, y - 9 + v, 2 * half + 3, 1)
      b.d(v < 2 ? '#a9808a' : '#694c5c', x - half, y - 9 + v, 2 * half + 1, 1)
    }
    for (const [p, q] of [[-7, -3], [3, -5], [8, -2], [-2, -2]]) b.d('#8a5c5f', x + p, y + q, 3, 1) // prettier-ignore
    b.d(ink, x - 2, y - 9, 5, 2)
  },
})

// The pencil that ruled the margin is still willing. What it writes does not stay.
const pencil = toy({
  id: 'pencil',
  reach: 8,
  w: 14,
  h: 40,
  dx: 10,
  word: prompts.push,
  lasts: 3,
  touchedBy: { lens: rub, bobbin: true },
  does: rub,
  paint(b, x, y, u) {
    if (!u) return
    // A little graphite comes off the point as the dotted line begins.
    const length = R(11 * (1 - part(u, 0.7, 1)) * part(u, 0, 0.15))
    b.d(ink, x + 3 - length, y - 1, length, 1)
    b.d('#fff3bb', x + 1, y - 3, 2, 2)
  },
})

// ---- the shaft with the rope

// A mouthpiece on the end of a pipe. Whoever is at the other end is having soup.
const tube = toy({
  id: 'speaking-tube',
  w: 14,
  h: 30,
  dx: 3,
  word: prompts.call,
  lasts: 2.6,
  busy: 0.95,
  does: (it, w) => {
    w.call('whistle', it.x, it.y - 24, it, 130)
    it.back = true
  },
  lives(it, w) {
    if (!it.back || w.time - it.at < 1.5) return
    it.back = false
    w.noise('bubbles', it.x, it.y - 24)
  },
  paint(b, x, y, u) {
    const hum = u > 0.55 && u < 0.85 ? R(Math.sin(u * 120)) : 0
    // A collar at the ceiling of the recess, with room for the bell below.
    b.d(ink, x - 3, y - 32, 6, 6)
    b.d(brass[0], x - 2, y - 32, 4, 6)
    b.d(brass[1], x - 2, y - 32, 1, 6)
    b.d(ink, x - 6, y - 32, 12, 2)
    for (let n = 0; n < 7; n++) {
      b.d(ink, x - 3 - n + hum, y - 30 + n, 7 + 2 * n, 2)
      b.d(n > 4 ? brass[1] : brass[0], x - 2 - n + hum, y - 30 + n, 5 + 2 * n, 1)
    }
    b.d('#3a2d49', x - 6 + hum, y - 22, 13, 2)
  },
})

// ---- the bank before the blue door

// A pull for a bell that hangs on the other side. One hears it go on and on, room after room.
const pull = toy({
  id: 'door-pull',
  w: 10,
  h: 36,
  dx: 2,
  word: prompts.pull,
  lasts: 2.4,
  does: (it, w) => {
    it.rung = 0
    w.noise('ratchet', it.x, it.y - 26)
  },
  lives(it, w) {
    if (it.rung === undefined || it.rung > 3 || w.time - it.at < 0.4 + it.rung * 0.45) return
    const far = it.rung++
    if (far) w.noise('handbell', it.x - 60 * far, it.y - 30, { volume: 0.7 - far * 0.18 })
    else w.call('bell', it.x - 20, it.y - 30, it, 160, { sound: 'handbell' })
  },
  paint(b, x, y, u) {
    const down = R(8 * (part(u, 0, 0.1) - part(u, 0.12, 0.4)))
    box(b, x - 5, y - 40, 10, 8, slate)
    b.line('#c9a08a', x, y - 33, x, y - 24 + down, 1)
    knob(b, x, y - 21 + down, 3, brass)
  },
})

export const margin = [at(4, 35, bed), at(8, 35, spring), at(10, 35, molehill), at(27, 35, pencil)]
export const shaft = [at(32, 46, tube)]
export const bank = [at(42, 25, pull)]
