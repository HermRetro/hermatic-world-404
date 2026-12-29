import { ink } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'
import { duck, frog, hedgehog } from '../../../kit/parts/creatures/index.js'
import { toy } from '../../../kit/parts/toy.js'
import { at } from '../../../kit/place.js'
import { prompts } from '../../../words.js'
import { boards, faded, lying, reed, standing } from '../../furniture/wood.js'
import { sitting } from '../../parts/onlooker.js'

// Between the hill and the carousel: what somebody has left on the boards for a moment, some years ago. All of it
// is still waiting, and answers whoever touches it.
const R = Math.round
const S = Math.sin
const arc = (u) => S(u * Math.PI)

// ---- a rod left fishing

const rod = toy({
  id: 'left-rod',
  w: 30,
  h: 40,
  word: prompts.pull,
  lasts: 2.6,
  busy: 1,
  does(it, w) {
    w.noise('ratchet', it.x, it.y - 20)
    w.call('splash', it.x + 38, it.y + 32, it, 80)
  },
  // The fish comes up on the line, looks at whoever that is, and lets go again.
  paint(b, x, y, u, it, t) {
    const pull = arc(u)
    b.d(ink, x - 9, y - 9, 13, 9)
    b.d(reed[2], x - 8, y - 8, 11, 7)
    b.d(reed[4], x - 8, y - 8, 11, 1)
    for (let n = 0; n < 3; n++) b.d(reed[1], x - 6 + n * 4, y - 7, 1, 6)
    const tip = { x: x + 38 - R(pull * 5), y: y - 34 - R(pull * 8) }
    b.line(ink, x - 2, y - 8, tip.x, tip.y, 4)
    b.line(boards.light, x - 2, y - 8, tip.x, tip.y, 2)
    const float = y + 30 - R(pull * 34) + (u ? 0 : R(S(t * 1.3)))
    b.d('#a9cfc4', tip.x, tip.y, 1, Math.max(1, float - tip.y))
    if (u > 0.08 && u < 0.92) {
      b.d(ink, tip.x - 3, float, 8, 14)
      b.d('#74808a', tip.x - 2, float + 1, 6, 11)
      b.d('#c3c6bd', tip.x - 2, float + 3, 3, 8)
      b.d(ink, tip.x - 1, float + 3, 2, 2)
      const flap = R(S(t * 14) * 2)
      b.d(ink, tip.x - 3 + flap, float + 13, 8, 3)
    } else {
      b.d(ink, tip.x - 2, float - 2, 5, 6)
      b.d(faded[2], tip.x - 1, float - 1, 3, 2)
      b.d(faded[5], tip.x - 1, float + 1, 3, 2)
    }
  },
})

// ---- a bucket with somebody in it

const bucket = toy({
  id: 'full-bucket',
  w: 18,
  h: 16,
  word: prompts.look,
  lasts: 2.4,
  does: (it, w) => void w.call('croak', it.x, it.y - 12, it, 70),
  paint(b, x, y, u, it, t) {
    if (u) {
      const w = { reduced: false }
      sitting(it, b, w, t, {
        x,
        y: y - 5 - R(9 * Math.min(1, arc(u) * 1.6)),
        dir: it.times % 2 ? 1 : -1,
      })
    }
    for (let v = 0; v < 13; v++) {
      const half = 9 - (v >> 2)
      b.d(ink, x - half, y - 13 + v, 2 * half, 1)
      if (v && v < 12) {
        b.d(v === 4 || v === 9 ? '#978677' : boards.body, x - half + 1, y - 13 + v, 2 * half - 2, 1)
        b.d(boards.face, x - half + 1, y - 13 + v, 3, 1)
      }
    }
    b.line('#978677', x - 9, y - 13, x - 11, y - 5, 1)
  },
})

// ---- a coat on a post

const coatPost = still(30, 58, (b, w, h) => {
  standing(b, 13, h - 54, 54, 5)
  b.d(ink, 11, h - 56, 9, 4)
  b.d(boards.light, 12, h - 55, 7, 1)
})
const coat = still(28, 40, (b, w) => {
  const x = w / 2
  for (let v = 0; v < 36; v++) {
    const half = 7 + R(v * 0.13)
    b.d(ink, x - half - 1, v, 2 * half + 2, 1)
    b.d(faded[1], x - half, v, 2 * half, 1)
    b.d('#8a5a6a', x - half, v, half, 1)
    b.d(ink, x, v, 1, 1)
  }
  b.d(ink, x - 9, 36, 19, 1)
  for (const v of [8, 15, 22]) b.d(faded[4], x + 2, v, 2, 2)
  b.d(faded[2], x - 6, 0, 12, 3)
})
const coatToy = toy({
  id: 'post-coat',
  w: 24,
  h: 54,
  word: prompts.touch,
  lasts: 1.6,
  does: (it, w) => void w.noise('cloth', it.x, it.y - 30),
  // One of its sleeves gives her a hand.
  paint(b, x, y, u, it, t) {
    coatPost(b.ctx, x, y)
    const hand = arc(u)
    const sway = u ? 0 : R(0.7 * S(t * 0.8))
    coat(b.ctx, x + sway, y - 11)
    const [u1, v1] = [x - 12 - hand * 9, y - 28 - hand * 9 + (u ? S(u * 25) * 2 : 0)]
    b.line(ink, x - 8, y - 45, u1, v1, 6)
    b.line('#8a5a6a', x - 8, y - 45, u1, v1, 4)
    b.d(faded[2], u1 - 1, v1 + 1, 5, 2)
  },
})

// ---- a bottle that has come a long way

const bottle = toy({
  id: 'far-bottle',
  w: 18,
  h: 12,
  dy: 34,
  free: true,
  reach: 40,
  word: prompts.tap,
  lasts: 1.8,
  does(it, w) {
    w.play(it, 1 + (it.times % 3), { name: 'clink', sound: 'glass-note', up: 6, range: 120 })
  },
  paint(b, x, y, u, it, t) {
    const v = y + (u ? R(3 * S(u * 16) * (1 - u)) : R(S(t * 1.1)))
    const lean = u ? R(2 * S(u * 11) * (1 - u)) : 0
    b.d(ink, x - 6, v - 7, 13, 8)
    b.d('#30546a', x - 5, v - 6, 11, 6)
    b.d('#66a6a2', x - 5, v - 6, 9, 1)
    b.d('#e8dcbc', x - 3, v - 4, 6, 3)
    b.d(ink, x + 6 + lean, v - 11, 4, 6)
    b.d('#4a9392', x + 7 + lean, v - 10, 2, 5)
    b.d(boards.light, x + 7 + lean, v - 12, 2, 2)
  },
})

// ---- a board that is loose at one end

const board = toy({
  id: 'loose-board',
  w: 34,
  h: 6,
  word: prompts.push,
  lasts: 2.2,
  layer: 2,
  does: (it, w) => void w.call('creak', it.x, it.y, it, 90),
  lives(it, w) {
    const on = w.hero.ground && Math.abs(w.hero.x - it.x) < 18 && Math.abs(w.hero.y - it.y) < 4
    if (on && !it.trod) w.noise('creak', it.x, it.y)
    it.trod = on
  },
  // One end goes down, the other comes up, and under it somebody has been asleep.
  paint(b, x, y, u, it, t) {
    const up = u ? R(9 * Math.min(1, arc(u) * 1.8)) : it.trod ? 2 : 0
    if (up > 6) sitting(it, b, { reduced: false }, t, { x: x + 13, y: y + 1, dir: 1, puffed: 0.6 })
    for (let n = 0; n < 34; n++) {
      const v = R((up * (n - 6)) / 28)
      b.d(ink, x - 17 + n, y - v - 1, 1, 5)
      b.d(n % 11 === 5 ? boards.dark : boards.face, x - 17 + n, y - v, 1, 2)
    }
    b.d(ink, x - 12, y, 2, 2)
  },
})

// ---- pipes of cut reed, for the wind or for whoever has breath

const pipes = toy({
  id: 'reed-pipes',
  w: 26,
  h: 40,
  word: prompts.blow,
  lasts: 0.9,
  does(it, w) {
    w.play(it, [0, 2, 3, 1, 4][it.times % 5], { name: 'pipe', sound: 'reed', up: 40, range: 200 })
  },
  paint(b, x, y, u, it) {
    const now = [0, 2, 3, 1, 4][it.times % 5]
    for (let n = 0; n < 5; n++) {
      const tall = 40 - n * 5
      const [u0, up] = [x - 11 + n * 5, u && n === now ? 2 : 0]
      b.d(ink, u0 - 1, y - tall - up, 5, tall + up)
      b.d(reed[n % 2 ? 3 : 4], u0, y - tall - up + 1, 3, tall + up - 1)
      b.d(reed[5], u0, y - tall - up + 1, 1, tall)
      b.d(ink, u0, y - tall - up, 3, 2)
      if (u && n === now) b.d('#a9cfc4', u0 + 1, y - tall - 5 - R(u * 9), 1, 3)
    }
    lying(b, x - 13, y - 13, 26, 3)
  },
})

// ---- the nest between the reeds

const nest = toy({
  id: 'coot-nest',
  w: 30,
  h: 14,
  dy: 34,
  free: true,
  reach: 40,
  word: prompts.look,
  lasts: 3,
  does: (it, w) => void w.noise('duck', it.x, it.y, { pitch: 7, volume: 0.6 }),
  // Four eggs. When somebody looks, four heads look back.
  paint(b, x, y, u, it, t) {
    const v = y + R(0.6 * S(t))
    const up = Math.min(1, arc(u) * 2)
    for (let n = 0; n < 4; n++) {
      const u0 = x - 9 + n * 6
      const high = R(up * (5 + (n % 2) * 2))
      if (up > 0.1) {
        b.d(ink, u0 - 2, v - 9 - high, 6, 6 + high)
        b.d('#4a4450', u0 - 1, v - 8 - high, 4, 5 + high)
        b.d(faded[2], u0, v - 9 - high, 2, 1)
        b.d(faded[5], u0 + (it.times % 2 ? 2 : -1), v - 6 - high, 2, 1)
      } else {
        b.d(ink, u0 - 2, v - 9, 6, 5)
        b.d('#e8dcbc', u0 - 1, v - 8, 4, 4)
      }
    }
    for (let n = 0; n < 5; n++) {
      b.d(ink, x - 15 + n, v - 5 + n, 30 - n * 2, 2)
      b.d(reed[n % 2 ? 2 : 3], x - 14 + n, v - 5 + n, 28 - n * 2, 1)
    }
    for (const n of [-13, -7, 2, 11]) b.d(reed[4], x + n, v - 7, 1, 4)
  },
})

export const westTrifles = [
  at(5, 23, hedgehog({ range: 34 })),
  at(24, 27, rod),
  at(28, 29, duck({ range: 60, free: true })),
  at(33, 27, coatToy),
  at(38, 27, bottle),
  at(42, 27, bucket),
  at(48, 27, board),
  at(52, 29, duck({ range: 40, free: true })),
  at(54, 27, nest),
  at(57, 27, { ...pipes, dx:8, reach: 7 }),
  at(63, 27, { ...frog(), range: 20 }),
]
