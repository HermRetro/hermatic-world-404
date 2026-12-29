import { ink } from '../../../../art/brush.js'
import { emit } from '../../../../lighting/lights.js'
import { moths, spider } from '../../../kit/parts/creatures/index.js'
import { toy } from '../../../kit/parts/toy.js'
import { at } from '../../../kit/place.js'
import { prompts } from '../../../words.js'
import { boards, faded, iron, lying, reed, standing } from '../../furniture/wood.js'
import { sitting } from '../../parts/onlooker.js'

// The Still Water, the attic, and the cloakroom below.
const R = Math.round
const S = Math.sin
const arc = (u) => S(u * Math.PI)

// ---- the frog beside the plank where nobody stands

// It has seen many people go over that plank. It looks at the water, at her, and at the water again.
const witness = {
  layer: 3,
  reach: 10,
  start: (it) => Object.assign(it, { seen: -99, poked: -99, puffed: 0 }),
  prompt: (it, w) => (w.time - it.poked < 1.5 ? null : prompts.poke),
  use(it, w) {
    it.poked = w.time
    it.puffed = 1
    w.call('croak', it.x, it.y, it, 80)
    return 'operate'
  },
  step(it, w, dt) {
    it.puffed = Math.max(0, it.puffed - dt * 1.4)
    const h = w.hero
    const on = !!h.ground && Math.abs(h.x - it.plank) < 9 && Math.abs(h.y - it.y) < 6
    if (on && !it.on && w.time - it.seen > 5) it.seen = w.time
    it.on = on
  },
  paint(it, b, w, t) {
    const age = w.time - it.seen
    const down = age < 1 || (age > 2.1 && age < 3.6)
    const dir = Math.sign(w.hero.x - it.x) || 1
    sitting(it, b, w, t, { x: it.x, y: it.y, dir, puffed: it.puffed })
    if (!down || age > 4) return
    // Its eyes: two bright marks that point where it looks.
    b.d('#fff9e0', R(it.x) + dir * 3 - 1, R(it.y) - 6, 3, 2)
    b.d(ink, R(it.x) + dir * 3, R(it.y) - 5, 1, 1)
  },
}

const boat = toy({
  id: 'paper-boat',
  w: 20,
  h: 12,
  dy: 34,
  free: true,
  reach: 40,
  word: prompts.push,
  lasts: 4,
  busy: 1,
  does: (it, w) => void w.call('splash', it.x, it.y, it, 60),
  // Out and back: there is a thread on it.
  paint(b, x, y, u, it, t) {
    const far = x + R(46 * arc(u))
    const v = y + (u ? 0 : R(S(t * 1.2)))
    b.line('#a9cfc4', x - 14, y - 6, far - 8, v - 2, 1)
    for (let n = 0; n < 5; n++) {
      b.d(ink, far - 9 + n, v - 4 + n, 18 - 2 * n, 1)
      if (n < 4) b.d(n ? '#c5b6b1' : '#fff9e0', far - 8 + n, v - 4 + n, 16 - 2 * n, 1)
    }
    for (let n = 0; n < 6; n++) b.d(n % 2 ? '#e8dcbc' : '#fff9e0', far - n, v - 10 + n, 2 * n + 1, 1)
  },
})

const trunk = toy({
  id: 'attic-trunk',
  w: 30,
  h: 18,
  page: 'house',
  word: prompts.open,
  lasts: 2.8,
  does: (it, w) => void w.noise('creak', it.x, it.y - 8),
  // In it lies an evening somebody has kept.
  paint(b, x, y, u) {
    const open = Math.min(1, arc(u) * 1.8)
    if (open > 0.4) {
      b.d('#efa855', x - 11, y - 20, 22, 6)
      b.d('#fff3bb', x - 5, y - 19, 9, 3)
      emit(b.ctx, x, y - 20, 58 * open, '#ffcc87', open)
      for (let n = 0; n < 3; n++)
        b.d('#fff3bb', x - 8 + n * 7, y - 24 - R(((u * 3 + n / 3) % 1) * 16), 1, 2)
    }
    b.d(ink, x - 15, y - 13, 30, 13)
    b.d(faded[1], x - 14, y - 12, 28, 11)
    b.d('#8a5a6a', x - 14, y - 12, 28, 2)
    for (const u0 of [-10, 7]) b.d(iron[3], x + u0, y - 12, 3, 11)
    const v = y - 13 - R(open * 9)
    b.d(ink, x - 15, v - 5, 30, 6)
    b.d(faded[1], x - 14, v - 4, 28, 4)
    b.d(faded[4], x - 1, v - 1, 3, 3)
  },
})

const bell = toy({
  id: 'counter-bell',
  w: 20,
  reach:6,
  touchedBy:{bobbin:true, key:true},
  h: 26,
  word: prompts.ring,
  lasts: 3.2,
  does: (it, w) => void w.call('bell', it.x, it.y - 24, it, 160, { note: 4 }),
  // Somebody does come. It is only a glove, and it points to the hooks.
  paint(b, x, y, u) {
    const hand = u > 0.25 && u < 0.95 ? Math.min(1, arc((u - 0.25) / 0.7) * 2) : 0
    if (hand) {
      const top = y - 18 - R(16 * hand)
      b.d(ink, x + 5, top, 9, 18)
      b.d('#fff5d9', x + 6, top + 1, 7, 16)
      b.d(ink, x - 3, top + 1, 10, 5)
      b.d('#fff5d9', x - 2, top + 2, 9, 3)
      b.d('#c5b6b1', x + 6, top + 9, 7, 1)
    }
    lying(b, x - 17, y - 18, 34, 4)
    for (const u0 of [-14, 10]) standing(b, x + u0, y - 14, 14, 4)
    b.d(ink, x - 12, y - 24, 11, 6)
    b.d(faded[4], x - 11, y - 23, 9, 4)
    b.d(faded[5], x - 10, y - 23, 4, 1)
    b.d(ink, x - 8, y - 26 + (u && u < 0.1 ? 1 : 0), 3, 2)
  },
})

const sleeves = toy({
  id: 'left-coat',
  w: 24,
  h: 46,
  word: prompts.touch,
  lasts: 1.8,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 24),
  // It has been waiting so long that it takes her measure at once.
  paint(b, x, y, u, it, t) {
    const wide = arc(u)
    b.d(ink, x - 5, y - 52, 11, 4)
    b.d(boards.face, x - 4, y - 51, 9, 1)
    for (let v = 0; v < 32; v++) {
      const half = 7 + (v >> 3)
      b.d(ink, x - half - 1, y - 47 + v, 2 * half + 2, 1)
      b.d(reed[1], x - half, y - 47 + v, 2 * half, 1)
      b.d(reed[2], x - half, y - 47 + v, half, 1)
    }
    for (const side of [-1, 1]) {
      const sway = u ? 0 : R(S(t * 0.7 + side))
      const [u1, v1] = [x + side * (11 + 9 * wide) + sway, y - 26 - 14 * wide]
      b.line(ink, x + side * 7, y - 43, u1, v1, 6)
      b.line(reed[2], x + side * 7, y - 43, u1, v1, 4)
    }
    for (const v of [38, 31, 24]) b.d(faded[4], x + 2, y - v, 2, 2)
  },
})

const stand = toy({
  id: 'umbrella-stand',
  w: 18,
  h: 34,
  word: prompts.pull,
  lasts: 2,
  does(it, w) {
    w.noise('flap', it.x, it.y - 30)
    w.puff({
      x: it.x,
      y: it.y - 36,
      count: 7,
      spread: 40,
      vy: 20,
      gravity: 160,
      colors: ['#a9cfc4', '#3a6a70'],
    })
  },
  // One of them opens by itself, lets go of an old shower, and shuts again.
  paint(b, x, y, u) {
    const open = Math.min(1, arc(u) * 1.7)
    for (const [n, u0] of [-4, 1, 5].entries()) {
      b.line(ink, x + u0, y - 10, x + u0 + (n - 1) * 3, y - 34, 3)
      b.line([faded[2], reed[3], faded[4]][n], x + u0, y - 10, x + u0 + (n - 1) * 3, y - 33, 1)
    }
    if (open > 0.1)
      for (let v = 0; v < 9; v++) {
        const half = R(open * 17 * Math.sqrt((v + 1) / 9))
        b.d(ink, x - half - 1, y - 48 + v, 2 * half + 2, 2)
        b.d(v % 4 ? reed[3] : reed[4], x - half, y - 48 + v, 2 * half, 1)
      }
    b.d(ink, x - 8, y - 14, 17, 14)
    b.d(iron[2], x - 7, y - 13, 15, 12)
    b.d(iron[3], x - 7, y - 13, 3, 12)
  },
})

export const houseTrifles = [
  at(98, 27, { id: 'witness', kind: witness, w: 12, h: 7, dx: 6, plank: -8400 + 97 * 16 + 8 }),
  at(87, 27, boat),
  at(104, 13, trunk),
  at(100, 9, { ...spider({ drop: 20 }), page: 'house' }),
  at(87, 46, sleeves),
  at(91, 46, stand),
  at(99, 46, { ...bell, dx:9 }),
  at(94, 42, moths({ count: 6 })),
]
