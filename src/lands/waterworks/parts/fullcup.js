import { ink } from '../../../art/brush.js'
import { done } from '../../kit/parts/finds/done.js'
import { load } from '../../kit/parts/loads/load.js'
import { still } from '../../kit/paint/decor.js'
import { brass } from '../pieces/metal.js'
import { named } from './house.js'

// A footbath that is full but for a hand's breadth, with a cork in it on a string to the latch of a cupboard.
// Whoever sits down in it is worth a mark. So is a large piece of soap.
const R = Math.round
const [half, deep] = [30, 24]

const kind = {
  always: true,
  layer: -1,
  start(it) {
    it.level = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const inside = (one) => Math.abs(one.x - it.x) < half - 4 && Math.abs(one.y - it.y) < 8
    const sitting = inside(h) && h.ground
    let more = !sitting ? 0 : h.sit > 0.5 || h.low ? 1 : 0.35
    for (const one of w.awake)
      if (one.weight && one !== w.carried && one.under && inside(one)) more += one.weight >= 2 ? 1 : 0.5
    // The wet impression of somebody sitting in a bath displaces the same amount.
    const print=w.gear.tools.pocket.print
    if(print && inside(print)) more++
    more = Math.min(1, more)
    const before = it.level
    it.level += (more - it.level) * Math.min(1, dt * 3.4)
    if (more > 0.9 && before < 0.5 && it.level >= 0.5) w.noise('lap', it.x, it.y - 20)
    if (sitting && !it.wet) {
      w.noise('splash', it.x, it.y - 10, { soft: true })
      w.puff({ x: h.x, y: it.y - 20, count: 6, spread: 40, vy: -60, life: 0.4, colors: ['#d8f4ff', '#5fb7c6'] }) // prettier-ignore
    }
    it.wet = sitting
  },
  paint(it, b, w) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    // What somebody has scratched into the tiles beside it: a stick figure in a tub, and drops on the floor.
    const [u, v] = [x - 14, y - 43]
    for (const [i, j, p, q] of [[0, 8, 1, 7], [0, 14, 15, 1], [14, 8, 1, 7], [6, 1, 3, 3], [7, 4, 1, 7], [4, 6, 7, 1], [-4, 12, 1, 2], [18, 11, 1, 2], [-6, 16, 3, 1], [18, 16, 3, 1]]) d('#7fc3b4', u + i, v + j, p, q) // prettier-ignore
    d(ink, x - half, y - deep, 2 * half, deep - 2)
    d('#163a48', x - half + 1, y - deep + 1, 2 * half - 2, deep - 4)
    const top = surface(it, y)
    d('#2f7f97', x - half + 2, top, 2 * half - 4, y - 4 - top)
    d('#a5f3ee', x - half + 2, top, 2 * half - 4, 1)
    // The cork and its string, over a pulley to the latch.
    const cork = top - 1
    const cup = named(it.land, 'cupboard')
    const slack = w.kept(cup)
    const px = R(cup.x) - 22
    d(ink, x + 17, cork - 5, 9, 7)
    d('#c98a5e', x + 18, cork - 4, 7, 5)
    d('#efc49a', x + 18, cork - 4, 7, 1)
    b.line('#c3d6d2', x + 21, cork - 5, x + 21, y - 46, 1)
    b.line('#c3d6d2', x + 21, y - 46, px, y - 46, 1)
    b.line('#c3d6d2', px, y - 46, px, y - 30 + (slack ? 4 : 0), 1)
    b.disk(ink, x + 21, y - 47, 3)
    b.disk(brass.rim, x + 21, y - 47, 2)
  },
  over(it, b) {
    const { d } = b
    const [x, y] = [R(it.x), R(it.y)]
    for (let v = 0; v < deep - 8; v++) {
      const side = half - R((v / (deep - 8)) ** 2 * 5)
      d(ink, x - side - 1, y - deep + 6 + v, 2 * side + 2, 1)
      d(v < 2 ? '#cfeadb' : v < 9 ? '#8fbdb4' : '#5a9a90', x - side, y - deep + 6 + v, 2 * side, 1)
      d('#e6f4ec', x - side + 4, y - deep + 6 + v, 3, 1)
    }
    d(ink, x - half - 3, y - deep + 2, 2 * half + 6, 5)
    d('#e6f4ec', x - half - 2, y - deep + 3, 2 * half + 4, 3)
    d('#8fbdb4', x - half - 2, y - deep + 5, 2 * half + 4, 1)
    for (const u of [-half + 4, half - 9])
      (d(ink, x + u, y - 4, 6, 4), d(brass.light, x + u + 1, y - 3, 4, 3))
    if (it.level < 0.85) return
    // To the brim, and a little over it.
    d('#a5f3ee', x - half - 1, y - deep + 2, 2 * half + 2, 1)
    d('#5fb7c6', x - half + 8, y - deep + 6, 2, 9)
    d('#5fb7c6', x + half - 12, y - deep + 6, 1, 6)
  },
}
const surface = (it, y) => y - deep + 9 - R(it.level * 7)

export const footbath = (more = {}) => ({ kind, id: 'footbath', w: 2 * half, h: deep, ...more })

// A cupboard for towels. Its latch hangs on the string.
const doors = still(40, 56, ({ d }) => {
  d(ink, 0, 0, 40, 56)
  d('#2f6f70', 1, 1, 38, 54)
  d('#5fb7a2', 1, 1, 38, 2)
  d('#1f515a', 1, 50, 38, 5)
  for (const x of [3, 21]) {
    d(ink, x, 6, 17, 43)
    d('#2f6f70', x + 1, 7, 15, 41)
    d('#5fb7a2', x + 1, 7, 15, 1)
    d('#1f515a', x + 3, 11, 11, 14)
    d('#1f515a', x + 3, 29, 11, 15)
  }
})
const within = still(40, 56, ({ d }) => {
  d(ink, 0, 0, 40, 56)
  d('#2f6f70', 1, 1, 38, 54)
  d('#5fb7a2', 1, 1, 38, 2)
  d('#0b1f2c', 4, 6, 32, 44)
  d('#1f515a', 4, 22, 32, 2)
  for (const [x, y, c] of /** @type {[number, number, string][]} */ ([
    [5, 16, '#cfeadb'],
    [5, 12, '#e79a7c'],
    [5, 8, '#cfeadb'],
  ]))
    // prettier-ignore
    (d(ink, x, y - 1, 12, 5), d(c, x + 1, y, 10, 3))
  d(brass.light, 20, 44, 14, 5)
  d('#ffcc87', 20, 44, 14, 1)
})

const cupboard = {
  touchedBy:{ bobbin:true },
  always: true,
  layer: -2,
  reach: 12,
  start(it, w) {
    it.open = w.kept(it) ? 1 : 0
    it.at = -9
  },
  prompt: (it, w) => (it.open > 0.8 && !w.kept(it) ? 'Pull' : null),
  use(it, w) {
    // A lever between the towels, for the chain down the shaft under the pool.
    it.at = w.time
    done(w, it)
    w.call('ratchet', it.x, it.y - 20, it, 100)
    const grate = named(it.land, 'grate-chain')
    w.glance(grate.x, grate.y - 60, 2)
    w.noise('chain', grate.x, grate.y - 80)
    return 'operate'
  },
  step(it, w, dt) {
    const full = named(it.land, 'footbath').level > 0.93
    const goal = w.kept(it) || full ? 1 : 0
    const before = it.open
    it.open += Math.sign(goal - it.open) * Math.min(Math.abs(goal - it.open), dt * (goal ? 3 : 6))
    if (before === 0 && it.open > 0) w.noise('latch', it.x, it.y - 30)
    if (before > 0 && it.open === 0) w.noise('shut', it.x, it.y - 30)
    if (before < 1 && it.open === 1) w.noise('creak', it.x, it.y - 30, { soft: true })
  },
  paint(it, b, w) {
    const [x, y] = [R(it.x), R(it.y)]
    if (it.open < 0.1) doors(b.ctx, x, y)
    else {
      within(b.ctx, x, y)
      const wide = R(16 * (1 - (w.reduced ? 1 : it.open)))
      for (const side of [-1, 1]) {
        const u = side < 0 ? x - 19 - (wide ? 0 : 5) : x + 19 - wide
        b.d(ink, u, y - 51, Math.max(6, wide + 1), 46)
        b.d('#5fb7a2', u + 1, y - 50, Math.max(4, wide - 1), 44)
      }
      const a = (w.kept(it) ? 1 : -1) * 0.7 * Math.min(1, 0.4 + (w.time - it.at) * 3)
      const [p, q] = [x + 7 + R(13 * Math.sin(a)), y - 11 - R(13 * Math.cos(a))]
      b.line(ink, x + 7, y - 11, p, q, 5)
      b.line('#efc49a', x + 7, y - 11, p, q, 2)
      b.disk(ink, p, q, 4)
      b.disk('#c4545c', p, q, 3)
    }
    // The latch.
    const up = it.open > 0 ? 5 : 0
    b.d(ink, x - 5, y - 32 - up, 10, 5)
    b.d(brass.rim, x - 4, y - 31 - up, 8, 3)
  },
}
export const towels = (more = {}) => ({
  kind: cupboard,
  id: 'cupboard',
  sets: 'cup',
  w: 40,
  h: 56,
  ...more,
})

const bar = (b) => {
  b.d(ink, 0, 2, 20, 11)
  b.d(ink, 1, 1, 18, 13)
  b.d('#d9a0a6', 1, 2, 18, 11)
  b.d('#f0c9c4', 1, 2, 18, 3)
  b.d('#fff3e6', 2, 2, 12, 1)
  b.d('#a86a78', 1, 11, 18, 2)
  b.d('#c4848c', 5, 6, 10, 3)
}
/** A piece of soap as heavy as she is twice. Nobody has ever got to the end of it. */
export const soap = (more = {}) =>
  load({ name: 'soap', w: 20, h: 14, weight: 2, solid: true, paint: bar, ...more })
