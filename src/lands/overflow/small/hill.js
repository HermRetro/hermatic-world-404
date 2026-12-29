import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { lounge } from '../parts/lounge.js'
import { prompts } from '../../words.js'
import { ink, out, part, R, wobble } from './paints.js'

// What answers on the hillside. All of it rides along with the hill, so its place is a letter of the hill's map
// and not a square of the land.

// Three strokes and it gives something. It is a very deep well.
export const pumping = toy({
  id: 'pump-handle',
  w: 30,
  h: 40,
  word: prompts.pull,
  lasts: 1.8,
  busy: 0.5,
  does: (it, w) => {
    w.noise('piston', it.x, it.y - 20)
    it.pours = it.times % 3 === 0
    if (it.pours) w.noise('pour', it.x - 16, it.y - 10)
  },
  paint(b, x, y, u, it, t) {
    if (!u) return
    if (!it.pours) {
      // Only the pump clearing its throat.
      const v = R(5 * out(u))
      b.d('#a5f3ee', x - 18, y - 22 - v, 2, 2)
      return
    }
    const [from, to] = [R(20 * part(u, 0.75, 1)), R(20 * part(u, 0, 0.12))]
    for (let v = from; v < to; v++) {
      const sway = R(0.7 * Math.sin(v * 0.9 - t * 18))
      b.d('#5fb7c6', x - 19 + sway, y - 19 + v, 5, 1)
      b.d('#dff7f4', x - 18 + sway, y - 19 + v, 1, 1)
    }
    const wide = R(9 * out(part(u, 0.08, 1)))
    b.d('#5fb7c6', x - 17 - wide, y - 1, 2 * wide + 3, 1)
    for (const side of [-1, 1])
      b.d('#dff7f4', x - 16 + side * (4 + ((u * 40) % 7)), y - 3 - ((u * 30) % 5), 1, 1)
  },
})

// Up in the hollow lives somebody who does not expect anybody. Poked, it is a ball, and then it looks again.
export const hedgehog = toy({
  id: 'hollow-hedgehog',
  w: 22,
  h: 18,
  word: prompts.poke,
  lasts: 3.2,
  busy: 0.8,
  does: (it, w) => void w.noise('squeak', it.x, it.y - 8),
  paint(b, x, y, u, it, t) {
    const ball = u > 0 && u < 0.62
    const peeks = u >= 0.62 && u < 0.8
    const breath = R(0.5 + 0.5 * Math.sin(t * 2.2))
    // Its bed of leaves.
    for (let n = 0; n < 9; n++) b.d(n % 3 ? '#8a6a4e' : '#c9a08a', x - 14 + n * 3, y - 2 - (n % 2), 4, 2)
    const [wide, high] = ball ? [7, 7] : [9, 6 + breath]
    b.disk(ink, x, y - high, wide + 1, high + 1)
    b.disk('#6d5a62', x, y - high, wide, high)
    for (let n = 0; n < 13; n++) {
      const a = Math.PI * (1.02 + (n / 12) * (ball ? 0.96 : 0.76))
      const [c, s] = [Math.cos(a), Math.sin(a)]
      const from = 0.45 + (n % 2) * 0.25
      b.line(
        '#d9c0a8',
        x + wide * from * c,
        y - high + high * from * s,
        x + (wide + 2) * c,
        y - high + (high + 2) * s,
        1,
      )
    }
    if (ball) return
    const far = peeks ? 0 : 3
    b.disk('#e4c7a8', x + 6 + far, y - 4, 4, 3)
    b.d(ink, x + 9 + far, y - 4, 2, 2)
    if (peeks || !(R(t * 2) % 9 === 0)) b.d(ink, x + 5 + far, y - 6, 1, peeks ? 2 : 1)
  },
})

// The board on the bough of the apple tree. It is a little small for her, so she only gives it a push.
export const swinging = toy({
  id: 'swing',
  w: 24,
  h: 24,
  dx: 30,
  word: prompts.push,
  lasts: 6,
  busy: 0.3,
  does: (it, w, h) => {
    it.way = Math.sign(it.x - h.x) || 1
    w.noise('creak', it.x, it.y - 40)
  },
  paint(b, x, y, u, it, t) {
    const a =
      0.14 * Math.sin(t * 1.5) * (u ? part(u, 0.7, 1) : 1) +
      (it.way ?? 1) * 0.75 * wobble(u, 4) * (1 - u)
    const [top, long] = [y - 59, 44]
    const [u1, v1] = [x + long * Math.sin(a), top + long * Math.cos(a)]
    for (const side of [-6, 6]) b.line('#c9a08a', x + side, top, u1 + side, v1, 1)
    b.d(ink, u1 - 10, v1 - 1, 20, 5)
    b.d('#b48f86', u1 - 9, v1, 18, 3)
    b.d('#fff3d6', u1 - 9, v1, 18, 1)
  },
})

// A boat on dry land. Something has moved in and does not wish to be rowed.
export const lodger = toy({
  id: 'dinghy-lodger',
  w: 40,
  h: 20,
  word: prompts.knock,
  lasts: 2.6,
  does: (it, w) => {
    it.heard = w.call('knock', it.x, it.y - 12, it, 100)
    it.back = true
  },
  lives(it, w) {
    if (!it.back || w.time - it.at < 0.8) return
    it.back = false
    w.call('croak', it.x, it.y - 20, it, 100, { after: it.heard })
  },
  paint(b, x, y, u) {
    const up = R(9 * (part(u, 0.25, 0.32) - part(u, 0.85, 0.92)))
    if (up <= 0) return
    const [left, top] = [x - 34, y - 18 - up]
    const blink = (u > 0.5 && u < 0.54) || (u > 0.6 && u < 0.64)
    b.d(ink, left - 1, top, 14, up)
    b.d('#4f8a80', left, top + 1, 12, up - 1)
    b.d('#8fc09a', left, top + 1, 12, 1)
    for (const side of [0, 8]) {
      b.d(ink, left + side - 1, top - 4, 6, 5)
      b.d(blink ? '#4f8a80' : '#fff3bb', left + side, top - 3, 4, 4)
      if (!blink) b.d(ink, left + side + 1, top - 2, 2, 2)
    }
  },
})

// Somebody left a hat on the bench. Lifted, it turns out to be taken.
export const hatOnBench = toy({
  id: 'bench-hat',
  w: 20,
  h: 30,
  dx: -14,
  word: prompts.lift,
  lasts: 2.4,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 22),
  lives(it, w) {
    const looks = w.time - it.at > 0.4 && w.time - it.at < 0.6
    if (looks && !it.looks) w.noise('squeak', it.x, it.y - 20)
    it.looks = looks
  },
  paint(b, x, y, u) {
    const up = R(13 * (part(u, 0, 0.15) - part(u, 0.7, 0.8)))
    if (up > 6) {
      // A mouse with a very small hat of its own.
      b.disk(ink, x, y - 21, 4, 4)
      b.disk('#b98a7a', x, y - 21, 3, 3)
      for (const side of [-4, 3]) b.d('#e8b8b8', x + side, y - 25, 2, 2)
      b.d(ink, x - 2, y - 22, 1, 1)
      b.d(ink, x + 1, y - 22, 1, 1)
      b.d('#4f7fd0', x - 2, y - 28, 4, 2)
      b.d(ink, x - 3, y - 26, 6, 1)
    }
    b.d(ink, x - 8, y - 21 - up, 16, 4)
    b.d(ink, x - 6, y - 26 - up, 12, 6)
    b.d('#4f7fd0', x - 5, y - 25 - up, 10, 5)
    b.d('#7ea6e6', x - 5, y - 25 - up, 10, 1)
    b.d(ink, x - 5, y - 21 - up, 10, 1)
  },
})

// The kettle in the house without people is always just off the boil. E, and it is just on it.
export const kettle = toy({
  id: 'kettle',
  w: 22,
  h: 40,
  dx: 20,
  word: prompts.poke,
  lasts: 3.4,
  busy: 0.9,
  does: (it, w) => {
    it.sang = false
    w.noise('fire', it.x, it.y - 12)
  },
  lives(it, w) {
    if (it.sang !== false || w.time - it.at < 1.1) return
    it.sang = true
    w.call('whistle', it.x, it.y - 44, it, 200, { sound: 'kettle' })
  },
  paint(b, x, y, u, it, t) {
    if (!u) return
    const hot = out(u)
    b.d('#fff3bb', x - 8 + 2, y - 12 - R(3 * hot), 12, 2 + R(3 * hot))
    if (u < 0.32) return
    for (let n = 0; n < 9; n++) {
      const far = (n * 0.11 + t * 1.4) % 1
      const size = 2 + R(5 * far)
      b.d(
        far < 0.5 ? '#fff3d6' : '#c4c9d8',
        x + 15 + 34 * far,
        y - 41 - 26 * far * hot - size / 2,
        size,
        size,
      )
    }
  },
})

// ---- under the hill

// The armchair opposite the frame. Whoever reads there now turns a page every few seconds.
const reading = lounge({
  id: 'armchair',
  reach: 5,
  w: 30,
  seat: [0, 11],
  faces: 1,
  word: prompts.sitOn,
  rests(it, w, still) {
    const leaf = Math.floor(still / 7)
    if (leaf && leaf !== it.leaf) w.noise('paper', it.x, it.y - 16)
    it.leaf = leaf
  },
})

// Somebody goes by outside the round window when it is knocked at, on their head as everybody is out there.
const pane = toy({
  id: 'window-knock',
  w: 40,
  h: 60,
  word: prompts.knock,
  lasts: 2,
  reach: 26,
  does: (it, w) => void w.call('knock', it.x, it.y - 30, it, 160),
  paint(b, x, y, u) {
    if (!u) return
    const r = 5 + R(16 * u)
    for (const n of [0, 1, 2, 3]) b.d('#a5f3ee', x + [-r, r, 0, 0][n], y - 2 + [0, 0, -r, r][n], 2, 2)
  },
})

export const underTheHill = [at(202, 40, reading), at(235, 46, pane)]
