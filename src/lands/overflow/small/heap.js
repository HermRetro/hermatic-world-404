import { at } from '../../kit/place.js'
import { toy } from '../../kit/parts/toy.js'
import { prompts } from '../../words.js'
import { box, brass, ink, knob, letterTones, out, part, R, red, slate, wobble } from './paints.js'

// What sticks out of the heap, and what the tunnel to the hall has on its walls. All of it still works, only
// not always here.

// A horn without its gramophone. The record must lie farther down.
const horn = toy({
  id: 'horn',
  reach: 6,
  w: 24,
  h: 26,
  word: prompts.listen,
  lasts: 3,
  busy: 0.9,
  does: (it) => void (it.sung = 0),
  lives(it, w) {
    const age = w.time - it.at
    const tune = [0, 2, 4, 3, 1, 2, 0]
    if (age > 2.8 || it.sung >= tune.length || age < it.sung * 0.38) return
    w.play(it, tune[it.sung++], { name: 'clank', sound: 'organ', up: 30, over: 8 })
  },
  paint(b, x, y, u, it, t) {
    const swell = u && u < 0.92 ? R(1.2 + 1.2 * Math.sin(t * 8)) : 0
    b.line(ink, x - 9, y + 2, x - 2, y - 9, 6)
    b.line(brass[2], x - 8, y + 2, x - 1, y - 9, 3)
    for (let n = 0; n < 15; n++) {
      const half = 2 + R((n * n) / 19) + (n > 9 ? swell : 0)
      const [u1, v1] = [x - 2 + n, y - 10 - R(n * 0.7)]
      b.d(ink, u1, v1 - half - 1, 1, 2 * half + 3)
      b.d(n > 12 ? '#ffcc87' : brass[0], u1, v1 - half, 1, 2 * half + 1)
      b.d(brass[1], u1, v1 - half, 1, 1)
      if (n % 5 === 4) b.d(brass[2], u1, v1 - half + 1, 1, 2 * half - 1)
    }
    b.d('#694459', x + 13, y - 24, 1, 13)
  },
})

// It has been switched on for years. There is no bread in it.
const toaster = toy({
  id: 'toaster',
  w: 20,
  h: 15,
  word: prompts.press,
  lasts: 2,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 8),
  lives(it, w) {
    const waits = w.time - it.at < 0.9
    if (it.waits && !waits) w.call('pop', it.x, it.y - 14, it, 40, { sound: 'key-spring' })
    it.waits = waits
  },
  paint(b, x, y, u, it) {
    const hop = part(u, 0.45, 0.95)
    if (hop && hop < 1) {
      // Out comes a letter, brown on both sides, and goes in again.
      const v = y - 12 - R(26 * out(hop))
      const wide = 5
      const thin = R(2 * Math.abs(Math.sin(hop * 9)))
      b.d(ink, x - wide + thin, v - 10, 2 * (wide - thin) + 1, 11)
      b.d('#c9a08a', x - wide + 1 + thin, v - 9, 2 * (wide - thin) - 1, 9)
      if (thin < 2) b.d(ink, x - 1, v - 7, 3, 5)
    }
    box(b, x - 10, y - 13, 20, 12, slate)
    b.d(it.waits ? '#ff8a66' : '#7d7497', x - 7, y - 13, 14, 1)
    b.d('#a9a2c0', x - 8, y - 10, 1, 7)
    b.d(ink, x - 8, y - 1, 3, 1)
    b.d(ink, x + 5, y - 1, 3, 1)
    box(b, x + 9, y - (it.waits ? 6 : 11), 4, 3, red)
  },
})

// ---- under the ramp

// The stairs over her head have a lamp, and somebody who comes down when it is switched on. As far as the end.
const steps = 7
const stairSwitch = toy({
  id: 'stair-switch',
  touchedBy: { bobbin: true, key: true },
  w: 10,
  h: 34,
  word: prompts.press,
  lasts: 4.6,
  busy: 0.95,
  does: (it, w) => {
    it.down = 0
    w.noise('switch', it.x, it.y - 26)
  },
  lives(it, w) {
    const age = w.time - it.at
    if (it.down < steps && age > 0.7 + it.down * 0.42) {
      w.noise('footfall', it.x + 58 - it.down * 14, it.y - 118 + it.down * 7)
      it.down++
    }
    const lit = age < 4.2
    if (it.lit && !lit) w.noise('switch', it.x, it.y - 26)
    it.lit = lit
  },
  paint(b, x, y, u, it) {
    box(b, x - 4, y - 32, 8, 11, slate)
    b.d('#fff3d6', x - 1, y - 29 + (it.lit ? 3 : 0), 2, 3)
    b.d('#4d4060', x, y - 118, 1, 86)
    knob(b, x, y - 114, 3, it.lit ? ['#ffcc87', '#fff3bb'] : ['#605878', '#a9a2c0'])
    if (!it.lit) return
    // Nobody is there. Where they step the dust jumps.
    const n = it.down - 1
    const age = u * 4.6 - 0.7 - n * 0.42
    if (n < 0 || age > 0.3) return
    const [px, py] = [x + 58 - n * 14, y - 82 + Math.min(18, n * 7)]
    const wide = 2 + R(age * 16)
    b.d('#e4f0f5', px - wide, py - R(age * 8), 2, 1)
    b.d('#e4f0f5', px + wide, py - R(age * 8), 2, 1)
    b.d('#a9bfd6', px, py - R(age * 12), 1, 1)
  },
})

// A tap. It has a cold.
const tap = toy({
  id: 'tap',
  w: 14,
  h: 28,
  word: prompts.turn,
  lasts: 2.4,
  does: (it, w) => {
    it.sneezed = false
    w.noise('scrape', it.x, it.y - 24)
  },
  lives(it, w) {
    if (it.sneezed !== false || w.time - it.at < 1.1) return
    it.sneezed = true
    w.noise('sneeze', it.x, it.y - 20)
    w.puff({
      x: it.x + 10,
      y: it.y - 20,
      count: 14,
      vx: 70,
      vy: 20,
      spread: 40,
      gravity: 300,
      life: 0.9,
      size: 2,
      colors: letterTones,
    })
  },
  paint(b, x, y, u, it) {
    const swells = u && u < 0.46 ? R(6 * part(u, 0, 0.46)) : 0
    const jump = u > 0.46 && u < 0.56 ? 2 : 0
    b.d(ink, x - 7, y - 31, 4, 32)
    b.d('#7d7497', x - 6, y - 30, 2, 30)
    b.d('#a9a2c0', x - 6, y - 30, 1, 30)
    b.d(ink, x - 9, y - 3, 8, 3)
    b.d(ink, x - 4, y - 28 - jump - (swells >> 1), 12, 6 + swells)
    b.d(brass[0], x - 4, y - 27 - jump - (swells >> 1), 11, 4 + swells)
    b.d(brass[1], x - 4, y - 27 - jump - (swells >> 1), 11, 1)
    b.d(ink, x + 5, y - 24 - jump, 6, 6)
    b.d(brass[0], x + 6, y - 25 - jump, 4, 6)
    const a = u ? wobble(u, 2) * 5 : 0
    b.d(ink, x - 1, y - 32 - jump - swells, 3, 4)
    b.line(ink, x - 5, y - 33 - jump - swells + R(a / 2), x + 5, y - 33 - jump - swells - R(a / 2), 3)
    b.line(red[1], x - 4, y - 33 - jump - swells + R(a / 2), x + 4, y - 33 - jump - swells - R(a / 2), 1)
  },
})

// She hangs up, and it rings. She hangs up again. Whoever it is does not say.
const telephone = toy({
  id: 'telephone',
  w: 16,
  h: 36,
  word: prompts.lift,
  lasts: 1.4,
  busy: 1,
  does: (it, w) => {
    it.rings = it.rings > 0 ? 0 : w.time + 4.5
    w.noise('phone', it.x, it.y - 28)
  },
  lives(it, w) {
    if (!it.rings) return
    const age = w.time - it.rings
    if (age > 9) return void (it.rings = 0)
    const now = age > 0 && age % 2.4 < 0.9
    if (now && !it.loud) w.call('bell', it.x, it.y - 30, it, 180, { sound: 'phone' })
    it.loud = now
  },
  paint(b, x, y, u, it, t) {
    const shake = it.loud ? R(Math.sin(t * 40)) : 0
    box(b, x - 8, y - 38, 16, 20, red)
    knob(b, x, y - 26, 4, ['#fff3d6', '#fff3d6'])
    for (const [p, q] of [[-2, -2], [2, -2], [-2, 2], [2, 2], [0, 0]]) b.d(ink, x + p, y - 26 + q, 1, 1) // prettier-ignore
    const off = u && u < 0.85
    if (!off) {
      b.d(ink, x - 9 + shake, y - 41, 18, 5)
      b.d('#ff8a66', x - 8 + shake, y - 40, 16, 1)
      for (const side of [-9, 5]) b.d(ink, x + side + shake, y - 39, 4, 5)
    } else {
      const swing = R(5 * Math.sin(u * 9))
      b.line('#694459', x - 6, y - 20, x - 8 + swing, y - 9, 1)
      box(b, x - 10 + swing, y - 12, 4, 10, red)
    }
  },
})

export const heap = [at(81, 50, { ...horn, dx: 6 }), at(110, 55, toaster)]
export const tunnel = [at(136, 57, stairSwitch), at(144, 56, tap), at(148, 54, telephone)]
