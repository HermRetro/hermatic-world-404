import { emit } from '../../../../lighting/lights.js'
import { clear, squares } from '../dotted.js'

// A jay at the jetty is mad about the one peach dot in the fire. It hops up, takes it, finds that it is hot, and
// brings it back. It has done this every evening and means to go on until it is cooler.
const R = Math.round
const tones = { N: '#4a76a0', M: '#a5d8d8', w: '#f2dcc2' }
/** What it does one after the other, how long, and how far from the fire it is then. */
const turns = [
  { name: 'eyes', long: 3.4, to: 46 },
  { name: 'near', long: 0.9, to: 13 },
  { name: 'takes', long: 0.5, to: 13 },
  { name: 'off', long: 0.8, to: 52 },
  { name: 'hot', long: 1.5, to: 52 },
  { name: 'back', long: 0.9, to: 13 },
  { name: 'puts', long: 0.4, to: 13 },
  { name: 'home', long: 0.9, to: 46 },
]
const holds = new Set(['takes', 'off', 'hot', 'back'])

const kind = {
  layer: 2,
  start(it) {
    it.turn = it.spent = 0
    it.from = turns[0].to
    it.off = turns[0].to
    it.hop = 0
    it.scared = 0
  },
  step(it, w, dt) {
    const h = w.hero
    const now = turns[it.turn]
    if (Math.abs(h.x - it.x) < 40 && Math.abs(h.vx) > 110 && Math.abs(h.y - it.y) < 40 && !it.scared) {
      it.scared = 5
      w.noise('magpie', it.x, it.y - 8)
    }
    it.scared = Math.max(0, it.scared - dt)
    it.spent += dt
    // It has the time: while somebody runs about it stays on its post, and drops nothing.
    if (it.scared && now.name === 'eyes') it.spent = Math.min(it.spent, 1)
    const u = Math.min(1, it.spent / now.long)
    it.off = it.from + (now.to - it.from) * u
    const moving = now.to !== it.from
    it.hop = moving
      ? Math.abs(Math.sin(u * Math.PI * 3)) * 7
      : now.name === 'hot'
        ? Math.abs(Math.sin(u * 13)) * 4
        : 0
    it.x = it.homeX + it.off
    it.dir = moving ? Math.sign(now.to - it.from) : -1
    if (u < 1) return
    it.from = now.to
    it.turn = (it.turn + 1) % turns.length
    it.spent = 0
    const after = turns[it.turn].name
    if (after === 'takes') w.noise('spark', it.x, it.y - 6, { quiet: true })
    if (after === 'hot') w.noise('magpie', it.x, it.y - 8)
    if (after === 'puts') w.noise('fizzle', it.x, it.y - 6, { quiet: true })
  },
  paint(it, b, w) {
    const hop = w.reduced ? 0 : R(it.hop)
    const [x, y] = [R(it.x), R(it.y) - hop]
    if (clear(w, it)) bird(b, x, y, it.dir, turns[it.turn].name)
    else squares(b, ['NN.', '.Nw'], tones, x, y, it.dir)
    if (!holds.has(turns[it.turn].name)) return
    const [u, v] = [x + it.dir * 10, y - 12]
    b.d('#ed965b', u - 2, v - 2, 5, 5)
    b.d('#ffcc87', u - 1, v - 1, 3, 3)
    emit(b.ctx, u, v, 16, 0xffb070, 0.8)
  },
}
function bird({ d }, x, y, dir, does) {
  const at = (tone, u, v, wide, high) => d(tone, dir > 0 ? x + u : x - u - wide, y + v, wide, high)
  const low = does === 'takes' || does === 'puts' ? 3 : 0
  const edge = '#11172f'
  at(edge, -13, -8, 8, 4)
  at('#3a5f8f', -12, -7, 7, 2)
  at(edge, -7, -12, 13, 9)
  at('#6fa0c8', -6, -11, 10, 5)
  at('#f2dcc2', -4, -6, 9, 2)
  at('#3a5f8f', -6, -9, 7, 3)
  at('#a5d8d8', -5, -8, 2, 1)
  at('#a5d8d8', -2, -8, 2, 1)
  at(edge, 2, -17 + low, 8, 8)
  at('#6fa0c8', 3, -16 + low, 6, 6)
  at(edge, 1, -19 + low, 5, 3)
  at('#3a5f8f', 2, -18 + low, 3, 2)
  at(edge, 7, -14 + low, 1, 2)
  at(edge, 9, -13 + low, 5, 3)
  at('#4a5c86', 9, -12 + low, 4, 1)
  for (const u of [-1, 3]) at(edge, u, -3, 1, 3)
}
/** Its square is that of the fire. */
export const jay = { id: 'jay', kind, w: 14, h: 14, free: true }
