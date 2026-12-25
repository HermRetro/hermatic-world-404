import { ink } from '../../../../art/brush.js'
import { pigeon } from '../../../kit/parts/creatures/index.js'
import { toy } from '../../../kit/parts/toy.js'
import { at } from '../../../kit/place.js'
import { prompts } from '../../../words.js'
import { boards, faded, iron, lying, standing } from '../../furniture/wood.js'

// For the places a walk through the whole land found too quiet: the roof of the carousel, the boards before the
// Needle, the foot of the Needle itself, and the tunnel of the ghosts.
const R = Math.round
const S = Math.sin
const arc = (u) => S(u * Math.PI)

// ---- a tin horse on the roof that shows where the wind would like it to run

// Body, neck, head, tail and four legs in full flight: from its post, up, wide, tall.
const horse = [
  [-9, 34, 17, 7],
  [5, 41, 5, 9],
  [6, 43, 9, 5],
  [-13, 35, 5, 3],
  [-10, 28, 3, 5],
  [-5, 28, 2, 3],
  [6, 30, 7, 3],
  [3, 28, 3, 4],
]
const vane = toy({
  id: 'tin-horse',
  w: 26,
  h: 34,
  word: prompts.turn,
  lasts: 2.6,
  does: (it, w) => void w.noise('ratchet', it.x, it.y - 24),
  paint(b, x, y, u, it, t) {
    standing(b, x - 1, y - 26, 26, 3, { body: iron[2], face: iron[3], dark: ink })
    // Seen from the side it is as long as it is, and from the end no wider than a tin.
    const turn = u ? Math.cos((1 - (1 - u) ** 2) * Math.PI * 6) : 0.94 + 0.06 * S(t * 0.7)
    const dir = Math.sign(turn) || 1
    const long = Math.max(0.12, Math.abs(turn))
    const parts = horse.map(([u0, v, wide, tall]) => {
      const [from, to] = [u0 * dir * long, (u0 + wide) * dir * long].sort((a, z) => a - z)
      return [x + R(from), y - v, Math.max(1, R(to - from)), tall]
    })
    for (const [u0, v, wide, tall] of parts) b.d(ink, u0 - 1, v - 1, wide + 2, tall + 2)
    for (const [u0, v, wide, tall] of parts) {
      b.d(faded[3], u0, v, wide, tall)
      b.d(boards.light, u0, v, wide, 1)
    }
  },
})

// ---- a rope round a cleat, tied by somebody who has since gone home

const knot = toy({
  id: 'patient-knot',
  w: 24,
  h: 14,
  word: prompts.pull,
  lasts: 3.4,
  does: (it, w) => void w.noise('rope', it.x, it.y - 6),
  // One tug and it falls open. It thinks about that, and ties itself again, neater than before.
  paint(b, x, y, u, it) {
    lying(b, x - 10, y - 4, 20, 4, { body: iron[2], face: iron[3], light: iron[3], dark: iron[1] })
    standing(b, x - 2, y - 9, 6, 5, { body: iron[2], face: iron[3], dark: iron[1] })
    const loose = u ? Math.min(1, u * 5, (1 - u) * 3) : 0
    for (let n = 0; n < 34; n++) {
      const a = n * 0.55 + it.times * 0.3
      const [tied, open] = [
        [S(a) * (9 - (n % 3)), -8 - 2 * Math.cos(a) - (n > 16 ? 2 : 0)],
        [-14 + n * 0.9, -2 - Math.abs(S(n * 0.5)) * 2],
      ]
      const [u0, v] = [0, 1].map((i) => R(tied[i] + (open[i] - tied[i]) * loose))
      b.d(ink, x + u0 - 1, y + v - 1, 4, 4)
      b.d(n % 2 ? '#c9b48c' : '#978677', x + u0, y + v, 2, 2)
    }
  },
})

// ---- the foot of the Needle: whoever knocks is answered from far below

const echo = toy({
  id: 'needle-wall',
  w: 26,
  h: 34,
  word: prompts.knock,
  lasts: 4,
  layer: -1,
  does(it, w) {
    w.noise('knock', it.x, it.y - 22)
    it.back = w.time + 1.5
  },
  lives(it, w) {
    if (!it.back || w.time < it.back) return
    it.back = null
    // It has thought about it, and is polite as well.
    w.noise('knock', it.x, it.y + 160, { pitch: -5, volume: 0.6 })
  },
  paint(b, x, y, u) {
    // A place in the rock worn smooth by knuckles.
    b.disk('#16424c', x, y - 22, 7)
    b.disk('#2d6a70', x + 1, y - 21, 6)
    b.disk('#1d4f58', x + 1, y - 21, 4)
    if (!u) return
    // Dust from above at the first knock, and rings from below at the second.
    const second = (u - 0.375) / 0.5
    if (u < 0.3)
      for (const n of [-6, 1, 7]) b.d('#66a6a2', x + n, y - 34 + R(u * 90) + (n % 3) * 3, 1, 2)
    if (second <= 0 || second >= 1) return
    for (const far of [second, second - 0.25]) {
      if (far <= 0) continue
      const r = R(far * 34)
      for (let a = 0; a < 26; a++)
        b.d(far < 0.6 ? '#8fb8b4' : '#3d7680', x + R(Math.cos(a * 0.242) * r), y - 1 - R(Math.abs(S(a * 0.242)) * r * 0.5), 2, 1) // prettier-ignore
    }
  },
})

// ---- a sheet on a nail

const cloth = ['#a99fae', '#d8cfc9', '#fff5d9']
const sheet = toy({
  id: 'spare-sheet',
  w: 26,
  h: 46,
  word: prompts.lift,
  lasts: 2.8,
  layer: -1,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 24),
  // Everybody lifts it sometime. There is nobody under it, but he has left his shoes.
  paint(b, x, y, u, it, t) {
    const up = u ? R(20 * Math.min(1, arc(u) * 1.6)) : 0
    standing(b, x - 1, y - 52, 52, 4)
    lying(b, x - 9, y - 50, 18, 3)
    if (up > 6)
      for (const side of [-5, 4]) {
        b.d(ink, x + side - 3, y - 5, 7, 5)
        b.d(faded[2], x + side - 2, y - 4, 5, 3)
        b.d(boards.light, x + side - 2, y - 4, 2, 1)
      }
    for (let v = 0; v < 42 - up; v++) {
      const s = v / 42
      const half = R(5 + 9 * Math.sqrt(s)) + (u ? R(2 * S(v * 0.4 + t * 8) * arc(u)) : 0)
      b.d(ink, x - half - 1, y - 48 + v, 2 * half + 3, 1)
      b.d(cloth[1], x - half, y - 48 + v, 2 * half + 1, 1)
      b.d(cloth[2], x - half, y - 48 + v, half, 1)
      if (v > 8) for (const n of [-5, 2, 7]) b.d(cloth[0], x + n + R(S(v * 0.16 + n)), y - 48 + v)
    }
    b.d(ink, x - 14, y - 6 - up, 28, 1)
    // Two holes, a little too far apart.
    for (const n of [-6, 4]) b.d('#41234b', x + n, y - 37, 3, 4)
  },
})

export const quietTrifles = [
  at(66, 15, vane),
  at(74, 15, pigeon({ range: 12 })),
  at(171, 27, knot),
  at(175, 27, echo),
  at(121, 55, sheet),
]
