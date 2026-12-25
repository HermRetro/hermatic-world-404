import { ink } from '../../../../art/brush.js'
import { still } from '../../../kit/paint/decor.js'
import { bats, beetles, frog, hare, otter, owl, snail } from '../../../kit/parts/creatures/index.js'
import { toy } from '../../../kit/parts/toy.js'
import { at } from '../../../kit/place.js'
import { prompts } from '../../../words.js'
import { boards, faded, iron, reed } from '../../furniture/wood.js'

// From the yard to the road: the cave, the trunk, the hall, the cellar, and the hares' own doorstep.
const R = Math.round
const S = Math.sin

// ---- three mushrooms, three notes, and dust that goes the way of the air

const caps = [
  [-11, 13, 6],
  [0, 20, 8],
  [11, 10, 5],
]
const mushrooms = (id, notes) =>
  toy({
    id,
    w: 34,
    h: 24,
    word: prompts.tap,
    lasts: 1.2,
    busy: 0.4,
    does(it, w) {
      const n = (it.times - 1) % 3
      const [u, tall] = caps[n]
      w.play(it, notes[n], { name: 'cap', sound: 'glass-note', aside: u, up: tall + 6, range: 130 })
      w.puff({
        x: it.x + u,
        y: it.y - tall,
        count: 5,
        spread: 16,
        vy: -9,
        life: 1.5,
        colors: ['#8fc7b4', '#dff2d2'],
      })
    },
    paint(b, x, y, u, it) {
      for (const [n, [dx, tall, half]] of caps.entries()) {
        const now = u && (it.times - 1) % 3 === n
        const dip = now ? R(4 * Math.abs(S(u * 12)) * (1 - u)) : 0
        b.d(ink, x + dx - 2, y - tall, 5, tall)
        b.d('#a9cfc4', x + dx - 1, y - tall, 3, tall)
        for (let v = 0; v < 6; v++) {
          const wide = R(half * Math.sqrt(1 - ((5 - v) / 6) ** 2)) + 1
          b.d(ink, x + dx - wide - 1, y - tall - 6 + v + dip, 2 * wide + 3, 2)
          b.d(
            now ? '#dff2d2' : v < 2 ? '#8fc7b4' : '#4a9392',
            x + dx - wide,
            y - tall - 6 + v + dip,
            2 * wide + 1,
            1,
          )
        }
      }
    },
  })

// ---- the hill beside the road

const clock = toy({
  id: 'dandelion',
  w: 12,
  h: 20,
  word: prompts.blow,
  lasts: 6,
  busy: 0.3,
  does(it, w, h) {
    const way = Math.sign(it.x - h.x) || 1
    w.noise('whoosh', it.x, it.y - 16, { volume: 0.35 })
    w.puff({ x: it.x, y: it.y - 18, count: 12, vx: way * 40, vy: -14, spread: 26, gravity: 5, life: 3.6, colors: ['#fff9e0', '#dfe0cf'] }) // prettier-ignore
  },
  paint(b, x, y, u, it, t) {
    const sway = R(S(t * 0.8))
    b.line(reed[3], x, y, x + sway, y - 14, 1)
    b.d(reed[4], x - 5, y - 2, 4, 1)
    b.d(reed[4], x + 2, y - 3, 5, 1)
    b.d(faded[3], x + sway - 1, y - 16, 3, 2)
    const full = u ? Math.max(0, u - 0.5) * 2 : 1
    for (let n = 0; n < R(full * 12); n++) {
      const a = (n / 12) * 2 * Math.PI
      b.d('#fff9e0', x + sway + Math.cos(a) * 5, y - 17 + S(a) * 5, 1, 1)
      if (n % 2) b.d('#dfe0cf', x + sway + Math.cos(a) * 3, y - 17 + S(a) * 3, 1, 1)
    }
  },
})

const stones = toy({
  id: 'flat-stones',
  w: 18,
  h: 8,
  word: prompts.throw,
  lasts: 2.4,
  busy: 1,
  // One of them goes out over the water: four times it comes up again, the fifth time it does not.
  lives(it, w) {
    const u = (w.time - it.at) / it.lasts
    const hop = Math.floor(Math.min(1, u) * 5)
    if (u >= 1 || hop === (it.hop ?? 0)) return void (u >= 1 && (it.hop = 0))
    it.hop = hop
    w.call('splash', placeOf(it.x, hop / 5), it.y + 32, it, 50, { size: 0.5 })
  },
  does: (it, w) => void w.noise('whoosh', it.x, it.y - 8, { volume: 0.4 }),
  paint(b, x, y, u) {
    for (const [dx, dy, half] of [
      [-5, 0, 5],
      [4, 0, 4],
      [-1, 3, 4],
    ]) {
      // prettier-ignore
      b.d(ink, x + dx - half - 1, y - dy - 4, 2 * half + 2, 4)
      b.d('#74808a', x + dx - half, y - dy - 3, 2 * half, 2)
      b.d('#a3aaa8', x + dx - half, y - dy - 3, half, 1)
    }
    if (!u || u > 0.96) return
    const bounce = Math.abs(S(u * 5 * Math.PI)) * (22 - u * 16)
    b.d(ink, placeOf(x, u) - 3, y + 28 - bounce, 7, 4)
    b.d('#a3aaa8', placeOf(x, u) - 2, y + 29 - bounce, 5, 2)
  },
})
const placeOf = (x, u) => R(x - 14 - 150 * u ** 0.85)

/** Grass that leans towards the hill although there is no wind: something in there is breathing in. */
const draught = {
  layer: 2,
  paint(it, b, w, t) {
    for (let n = 0; n < 9; n++) {
      const x = R(it.x) - 26 + n * 6
      const pull = 3 + n * 0.8 + (w.reduced ? 0 : 1.4 * S(t * 2.1 - n * 0.5))
      const tall = 6 + ((n * 5) % 4)
      b.line(n % 2 ? reed[3] : reed[4], x, R(it.y), x + R(pull), R(it.y) - tall, 1)
    }
    if (w.reduced) return
    // A seed goes in and does not come out.
    const u = (t * 0.32) % 1
    b.d('#fff9e0', R(it.x) - 22 + R(u * 58), R(it.y) - 14 + R(5 * S(u * 5)), 2, 1)
  },
}

// ---- the hares' larder

const larder = still(56, 14, (b, w, h) => {
  b.d(ink, 0, h - 5, w, 5)
  b.d('#603449', 1, h - 4, w - 2, 4)
  for (let u = 3; u < w - 4; u += 7) b.d('#98544e', u, h - 3, 4, 1)
})
const carrots = toy({
  id: 'carrots',
  w: 50,
  h: 16,
  word: prompts.pull,
  lasts: 2.4,
  does: (it, w) => void w.noise('dig', it.x, it.y),
  // Halfway out somebody below takes hold of the other end.
  paint(b, x, y, u, it) {
    larder(b.ctx, x, y + 1)
    for (let n = 0; n < 5; n++) {
      const now = u && (it.times - 1) % 5 === n
      const up = now
        ? R(u < 0.45 ? 12 * (u / 0.45) + 2 * S(u * 40) : Math.max(0, 12 - (u - 0.45) * 120))
        : 0
      const u0 = x - 20 + n * 10
      if (up > 0) {
        b.d(ink, u0 - 3, y - 3 - up, 7, up + 1)
        b.d('#e17c50', u0 - 2, y - 3 - up, 5, up)
        b.d('#ffcc87', u0 - 2, y - 3 - up, 1, up)
      }
      for (const side of [-3, 0, 3])
        b.line(reed[side ? 3 : 4], u0, y - 3 - up, u0 + side, y - 11 - up, 1)
    }
  },
})

const knocker = toy({
  id: 'hares-bell',
  w: 12,
  h: 34,
  word: prompts.pull,
  lasts: 1.8,
  // They answer it with their feet: three thumps from below.
  does: (it, w) => void w.call('bell', it.x, it.y - 30, it, 140, { note: 3 }),
  lives(it, w) {
    const age = w.time - it.at
    const n = Math.floor((age - 0.7) / 0.22)
    if (n < 0 || n > 2 || it.knocked === it.times * 3 + n) return
    it.knocked = it.times * 3 + n
    w.noise('knock', it.x, it.y + 40)
  },
  paint(b, x, y, u) {
    const swing = u ? R(4 * S(u * 18) * (1 - u)) : 0
    b.d(ink, x - 6, y - 44, 12, 3)
    b.d(iron[3], x - 5, y - 43, 10, 1)
    b.d(ink, x - 4 + swing, y - 41, 9, 8)
    b.d(faded[4], x - 3 + swing, y - 40, 7, 6)
    b.d(faded[5], x - 3 + swing, y - 40, 2, 5)
    b.line(boards.light, x + swing, y - 33, x, y - 14 + (u && u < 0.2 ? 3 : 0), 1)
    b.d(ink, x - 2, y - 14, 5, 5)
    b.d(faded[2], x - 1, y - 13, 3, 3)
  },
})

const drain = { x: 0, y: 0, until: 'marsh/drain' }
export const eastTrifles = [
  at(260, 47, mushrooms('cave-caps', [1, 3, 0])),
  at(292, 6, mushrooms('trunk-caps', [0, 2, 4])),
  at(293, 12, { ...owl(), knows: [{ ...drain, x: -8400 + 285 * 16 + 8, y: -316 + 28 * 16 }] }),
  at(294, 26, snail({ way: -1 })),
  at(317, 27, { ...frog(), range: 14 }),
  at(296, 42, bats({ count: 5, w: 30, over: [90, 0] })),
  at(305, 52, snail()),
  at(329, 27, stones),
  at(342, 27, { id: 'draught', kind: draught, w: 50, h: 14 }),
  at(351, 22, clock),
  at(327, 49, beetles({ to: [-60], count: 5 })),
  at(323, 49, carrots),
  at(329, 49, hare({ range: 26, den: 20 })),
  at(331, 48, { ...knocker, dy: 16 }),
  at(280, 29, otter({ range: 22, free: true })),
]
